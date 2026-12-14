"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/supabase/auth";

type Result = { ok: true } | { ok: false; error: string };

// The rules (3-book limit, overdue block, free copies, one renewal) live in the
// database functions from migration 0008, so they can't be skipped.

function refresh() {
  revalidatePath("/student/library");
  revalidatePath("/admin/library");
}

async function call(fn: string, args: Record<string, string>): Promise<Result> {
  await requireUser("student");
  const supabase = await createClient();
  const { error } = await supabase.rpc(fn, args);
  if (error) return { ok: false, error: error.message };
  refresh();
  return { ok: true };
}

export async function requestBook(formData: FormData) {
  return call("library_request_book", { p_book: String(formData.get("bookId") ?? "") });
}

export async function cancelRequest(formData: FormData) {
  return call("library_cancel_request", { p_loan: String(formData.get("id") ?? "") });
}

export async function renewLoan(formData: FormData) {
  return call("library_renew", { p_loan: String(formData.get("id") ?? "") });
}
