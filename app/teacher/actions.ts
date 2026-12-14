"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/supabase/auth";
import type { AttendanceStatus } from "@/lib/types";

export async function saveAttendance(formData: FormData) {
  await requireUser("teacher");
  const supabase = await createClient();

  const classId = String(formData.get("classId") ?? "");
  const date = String(formData.get("date") ?? "");
  if (!classId || !date) return { ok: false, error: "Class and date are required." };

  const entries = Array.from(formData.entries())
    .filter(([k]) => k.startsWith("status:"))
    .map(([k, v]) => ({ studentId: k.slice("status:".length), status: String(v) as AttendanceStatus }));

  if (entries.length === 0) return { ok: false, error: "Mark at least one student." };

  const { data: teacherRow } = await supabase
    .from("teachers")
    .select("id")
    .eq("profile_id", (await supabase.auth.getUser()).data.user?.id ?? "")
    .maybeSingle();

  const rows = entries.map((e) => ({
    student_id: e.studentId,
    class_id: classId,
    date,
    status: e.status,
    marked_by_teacher_id: teacherRow?.id ?? null,
  }));

  const { error } = await supabase
    .from("attendance")
    .upsert(rows, { onConflict: "student_id,date" });

  if (error) return { ok: false, error: error.message };
  revalidatePath("/teacher/attendance");
  return { ok: true, count: rows.length };
}

export async function publishResults(formData: FormData) {
  await requireUser("teacher");
  const supabase = await createClient();

  const classId = String(formData.get("classId") ?? "");
  const subjectId = String(formData.get("subjectId") ?? "");
  if (!classId || !subjectId) return { ok: false, error: "Class and subject are required." };

  // Results always go into the current term, which the admin sets on the Sessions page.
  const { data: current } = await supabase
    .from("terms")
    .select("id, name, session:academic_sessions(name)")
    .eq("is_current", true)
    .maybeSingle();
  if (!current) return { ok: false, error: "No current term is set. Ask the admin to set one." };
  const sessionName = (current.session as unknown as { name: string } | null)?.name ?? "";
  const term = `${current.name} · ${sessionName}`;

  const entries = Array.from(formData.entries())
    .filter(([k]) => k.startsWith("score:"))
    .map(([k, v]) => ({ studentId: k.slice("score:".length), score: Number(v) }));
  const valid = entries.filter((e) => Number.isFinite(e.score));
  if (valid.length === 0) return { ok: false, error: "Enter at least one score." };

  const grade = (s: number) =>
    s >= 95 ? "A+" : s >= 88 ? "A" : s >= 82 ? "B+" : s >= 75 ? "B" : s >= 68 ? "C+" : s >= 60 ? "C" : s >= 50 ? "D" : "F";

  const rows = valid.map((e) => ({
    student_id: e.studentId,
    subject_id: subjectId,
    class_id: classId,
    term,
    term_id: current.id,
    score: e.score,
    max_score: 100,
    grade: grade(e.score),
    published_at: new Date().toISOString().slice(0, 10),
  }));

  const { error } = await supabase
    .from("results")
    .upsert(rows, { onConflict: "student_id,subject_id,term" });

  if (error) return { ok: false, error: error.message };
  revalidatePath("/teacher/results");
  return { ok: true, count: rows.length };
}

const STAR_CATS = ["effort", "kindness", "teamwork", "leadership", "creativity", "reading", "helpful", "excellence"];

/** Gives one star to each selected pupil. RLS only allows pupils in the teacher's own classes. */
export async function awardStars(formData: FormData) {
  const user = await requireUser("teacher");
  const supabase = await createClient();

  const studentIds = formData.getAll("studentId").map(String).filter(Boolean);
  const category = String(formData.get("category") ?? "effort");
  const reason = String(formData.get("reason") ?? "").trim().slice(0, 200);
  if (studentIds.length === 0) return { ok: false, error: "Pick at least one pupil." };
  if (!STAR_CATS.includes(category)) return { ok: false, error: "Pick a reason for the star." };

  const { data: current } = await supabase.from("terms").select("id").eq("is_current", true).maybeSingle();

  const rows = studentIds.map((studentId) => ({
    student_id: studentId,
    term_id: current?.id ?? null,
    category,
    reason,
    awarded_by: user.id,
    awarded_by_name: user.name,
  }));
  const { error } = await supabase.from("stars").insert(rows);
  if (error) {
    if (error.code === "42501") return { ok: false, error: "You can only give stars to pupils in your own classes." };
    return { ok: false, error: error.message };
  }
  revalidatePath("/teacher/rewards");
  return { ok: true, count: rows.length };
}

/** Takes back a star the teacher gave (e.g. given by mistake). */
export async function removeStar(formData: FormData) {
  await requireUser("teacher");
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return { ok: false, error: "Missing star." };
  const { error, count } = await supabase.from("stars").delete({ count: "exact" }).eq("id", id);
  if (error) return { ok: false, error: error.message };
  if (!count) return { ok: false, error: "You can only remove stars you gave." };
  revalidatePath("/teacher/rewards");
  return { ok: true };
}
