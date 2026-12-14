"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAnyRole } from "@/lib/supabase/auth";
import { todayISO } from "@/components/events/event-meta";
import { addDays, BOOK_CATEGORIES, BOOK_LEVELS, LOAN_DAYS, MAX_BOOKS } from "@/components/library/library-meta";

// The library desk is run by the librarian; admins can do everything too.
const STAFF = ["admin", "librarian"] as const satisfies readonly ("admin" | "librarian")[];

type Result = { ok: true; message?: string } | { ok: false; error: string };

function refresh() {
  revalidatePath("/admin/library");
  revalidatePath("/librarian");
  revalidatePath("/student/library");
  revalidatePath("/parent/library");
}

function readBook(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const author = String(formData.get("author") ?? "").trim();
  const isbn = String(formData.get("isbn") ?? "").trim() || null;
  const category = String(formData.get("category") ?? "story");
  const level = String(formData.get("level") ?? "all");
  const description = String(formData.get("description") ?? "").trim();
  const shelf = String(formData.get("shelf") ?? "").trim();
  const copies = Number(formData.get("copies") ?? 1);
  if (!title) return { error: "Give the book a title." } as const;
  if (!BOOK_CATEGORIES.some((c) => c.value === category)) return { error: "Pick a category." } as const;
  if (!BOOK_LEVELS.some((l) => l.value === level)) return { error: "Pick a level." } as const;
  if (!Number.isInteger(copies) || copies < 0 || copies > 500) return { error: "Copies must be a whole number (0–500)." } as const;
  return { row: { title, author, isbn, category, level, description, shelf, copies } } as const;
}

export async function addBook(formData: FormData): Promise<Result> {
  await requireAnyRole(STAFF);
  const parsed = readBook(formData);
  if ("error" in parsed) return { ok: false, error: parsed.error! };
  const supabase = await createClient();
  const { data, error } = await supabase.from("books").insert(parsed.row).select("code").single();
  if (error) return { ok: false, error: error.message };
  refresh();
  return { ok: true, message: `Added! Write ${data.code} on the book's spine label.` };
}

export async function updateBook(formData: FormData): Promise<Result> {
  await requireAnyRole(STAFF);
  const id = String(formData.get("id") ?? "");
  const parsed = readBook(formData);
  if ("error" in parsed) return { ok: false, error: parsed.error! };
  const supabase = await createClient();
  const { count } = await supabase
    .from("book_loans")
    .select("id", { count: "exact", head: true })
    .eq("book_id", id)
    .in("status", ["requested", "on_loan"]);
  if ((count ?? 0) > parsed.row.copies) {
    return { ok: false, error: `${count} copies are out right now — you can't set fewer copies than that.` };
  }
  const { error } = await supabase.from("books").update(parsed.row).eq("id", id);
  if (error) return { ok: false, error: error.message };
  refresh();
  return { ok: true };
}

export async function deleteBook(formData: FormData): Promise<Result> {
  await requireAnyRole(STAFF);
  const supabase = await createClient();
  const { error } = await supabase.from("books").delete().eq("id", String(formData.get("id") ?? ""));
  if (error) {
    if (error.code === "23503") {
      return { ok: false, error: "This book has borrowing history, so it can't be deleted. Set its copies to 0 instead." };
    }
    return { ok: false, error: error.message };
  }
  refresh();
  return { ok: true };
}

/** Lend a book straight from the desk: librarian picks the pupil and the book from lists. */
export async function issueBook(formData: FormData): Promise<Result> {
  const user = await requireAnyRole(STAFF);
  const studentId = String(formData.get("studentId") ?? "");
  const bookId = String(formData.get("bookId") ?? "");
  const today = todayISO();
  const due = String(formData.get("dueDate") ?? "") || addDays(today, LOAN_DAYS);
  if (!studentId || !bookId) return { ok: false, error: "Pick a pupil and a book." };
  if (due < today) return { ok: false, error: "The due date can't be in the past." };

  const supabase = await createClient();
  const [{ data: book }, { data: active }] = await Promise.all([
    supabase.from("book_availability").select("available").eq("book_id", bookId).single(),
    supabase.from("book_loans").select("book_id, status, due_date").eq("student_id", studentId).in("status", ["requested", "on_loan"]),
  ]);
  const mine = active ?? [];
  if (mine.some((l) => l.book_id === bookId)) return { ok: false, error: "This pupil already has this book (or asked for it)." };
  if (mine.length >= MAX_BOOKS) return { ok: false, error: `This pupil already has ${MAX_BOOKS} books.` };
  if (mine.some((l) => l.status === "on_loan" && l.due_date && l.due_date < today)) {
    return { ok: false, error: "This pupil has an overdue book. Collect it first." };
  }
  if (!book || book.available <= 0) return { ok: false, error: "No copies left on the shelf." };

  const { error } = await supabase.from("book_loans").insert({
    book_id: bookId,
    student_id: studentId,
    status: "on_loan",
    issued_at: new Date().toISOString(),
    due_date: due,
    handled_by: user.id,
  });
  if (error) return { ok: false, error: error.message };
  refresh();
  return { ok: true, message: `Lent until ${due}.` };
}

/** Hand over a book a pupil asked for in the catalogue. */
export async function approveRequest(formData: FormData): Promise<Result> {
  const user = await requireAnyRole(STAFF);
  const supabase = await createClient();
  const { error, count } = await supabase
    .from("book_loans")
    .update(
      {
        status: "on_loan",
        issued_at: new Date().toISOString(),
        due_date: addDays(todayISO(), LOAN_DAYS),
        handled_by: user.id,
      },
      { count: "exact" }
    )
    .eq("id", String(formData.get("id") ?? ""))
    .eq("status", "requested");
  if (error) return { ok: false, error: error.message };
  if (!count) return { ok: false, error: "That request was already handled." };
  refresh();
  return { ok: true };
}

export async function declineRequest(formData: FormData): Promise<Result> {
  const user = await requireAnyRole(STAFF);
  const supabase = await createClient();
  const { error } = await supabase
    .from("book_loans")
    .update({ status: "declined", handled_by: user.id })
    .eq("id", String(formData.get("id") ?? ""))
    .eq("status", "requested");
  if (error) return { ok: false, error: error.message };
  refresh();
  return { ok: true };
}

export async function markReturned(formData: FormData): Promise<Result> {
  const user = await requireAnyRole(STAFF);
  const supabase = await createClient();
  const { error, count } = await supabase
    .from("book_loans")
    .update({ status: "returned", returned_at: new Date().toISOString(), handled_by: user.id }, { count: "exact" })
    .eq("id", String(formData.get("id") ?? ""))
    .eq("status", "on_loan");
  if (error) return { ok: false, error: error.message };
  if (!count) return { ok: false, error: "That book is already back." };
  refresh();
  return { ok: true };
}
