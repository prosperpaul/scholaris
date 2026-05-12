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
  const term = String(formData.get("term") ?? "Term 2 — 2026");
  if (!classId || !subjectId) return { ok: false, error: "Class and subject are required." };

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
