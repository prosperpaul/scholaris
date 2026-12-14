"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/supabase/auth";

function revalidateAdmin() {
  revalidatePath("/admin");
  revalidatePath("/admin/students");
  revalidatePath("/admin/teachers");
  revalidatePath("/admin/classes");
  revalidatePath("/admin/fees");
  revalidatePath("/admin/timetable");
  revalidatePath("/admin/subjects");
}

export async function addClass(formData: FormData) {
  await requireUser("admin");
  const supabase = await createClient();

  const name = String(formData.get("name") ?? "").trim();
  const gradeLevel = Number(formData.get("gradeLevel"));
  const section = String(formData.get("section") ?? "").trim();
  const homeroomTeacherId = String(formData.get("homeroomTeacherId") ?? "").trim() || null;

  if (!name || !section || Number.isNaN(gradeLevel)) {
    return { ok: false, error: "Name, grade level, and section are required." };
  }

  const { error } = await supabase.from("classes").insert({
    name,
    grade_level: gradeLevel,
    section,
    homeroom_teacher_id: homeroomTeacherId,
  });

  if (error) return { ok: false, error: error.message };
  revalidateAdmin();
  return { ok: true };
}

export async function updateStudent(formData: FormData) {
  await requireUser("admin");
  const supabase = await createClient();

  const id = String(formData.get("id") ?? "");
  const classId = String(formData.get("classId") ?? "");
  const rollNo = String(formData.get("rollNo") ?? "").trim();
  const guardianName = String(formData.get("guardianName") ?? "").trim() || null;
  const guardianPhone = String(formData.get("guardianPhone") ?? "").trim() || null;

  if (!id || !classId || !rollNo) {
    return { ok: false, error: "Missing required fields." };
  }

  const { error } = await supabase
    .from("students")
    .update({
      class_id: classId,
      roll_no: rollNo,
      guardian_name: guardianName,
      guardian_phone: guardianPhone,
    })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };
  revalidateAdmin();
  return { ok: true };
}

export async function deleteStudent(formData: FormData) {
  await requireUser("admin");
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return { ok: false, error: "Missing id." };
  const { error } = await supabase.from("students").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidateAdmin();
  return { ok: true };
}

export async function updateTeacher(formData: FormData) {
  await requireUser("admin");
  const supabase = await createClient();

  const id = String(formData.get("id") ?? "");
  const subject = String(formData.get("subject") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim() || null;
  const classIds = formData.getAll("classIds").map((v) => String(v));

  if (!id || !subject) return { ok: false, error: "Subject is required." };

  const { error } = await supabase
    .from("teachers")
    .update({ subject, phone })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };

  // Replace teacher_classes mapping atomically.
  await supabase.from("teacher_classes").delete().eq("teacher_id", id);
  if (classIds.length) {
    await supabase
      .from("teacher_classes")
      .insert(classIds.map((class_id) => ({ teacher_id: id, class_id })));
  }

  revalidateAdmin();
  return { ok: true };
}

export async function deleteTeacher(formData: FormData) {
  await requireUser("admin");
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return { ok: false, error: "Missing id." };
  const { error } = await supabase.from("teachers").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidateAdmin();
  return { ok: true };
}

/** Looks up a term and returns its id plus the readable label stored alongside it. */
async function resolveTerm(supabase: Awaited<ReturnType<typeof createClient>>, termId: string) {
  if (!termId) return null;
  const { data } = await supabase
    .from("terms")
    .select("id, name, session:academic_sessions(name)")
    .eq("id", termId)
    .maybeSingle();
  if (!data) return null;
  const sessionName = (data.session as unknown as { name: string } | null)?.name ?? "";
  return { id: data.id as string, label: `${data.name} · ${sessionName}` };
}

export async function addFee(formData: FormData) {
  await requireUser("admin");
  const supabase = await createClient();

  const termId = String(formData.get("termId") ?? "");
  const description = String(formData.get("description") ?? "").trim();
  const amount = Number(formData.get("amount"));
  const dueDate = String(formData.get("dueDate") ?? "");
  const target = String(formData.get("target") ?? "");
  const studentId = String(formData.get("studentId") ?? "");
  const classId = String(formData.get("classId") ?? "");

  if (!termId || !description || !Number.isFinite(amount) || amount <= 0 || !dueDate) {
    return { ok: false, error: "Term, description, amount, and due date are required." };
  }
  const term = await resolveTerm(supabase, termId);
  if (!term) return { ok: false, error: "That term no longer exists." };

  let studentIds: string[] = [];
  if (target === "student") {
    if (!studentId) return { ok: false, error: "Pick a student." };
    studentIds = [studentId];
  } else if (target === "class") {
    if (!classId) return { ok: false, error: "Pick a class." };
    const { data: rows } = await supabase.from("students").select("id").eq("class_id", classId);
    studentIds = (rows ?? []).map((r) => (r as { id: string }).id);
  } else if (target === "all") {
    const { data: rows } = await supabase.from("students").select("id");
    studentIds = (rows ?? []).map((r) => (r as { id: string }).id);
  } else {
    return { ok: false, error: "Pick a target." };
  }

  if (studentIds.length === 0) {
    return { ok: false, error: "No students match that selection." };
  }

  const { error } = await supabase.from("fees").insert(
    studentIds.map((id) => ({
      student_id: id,
      term: term.label,
      term_id: term.id,
      description,
      amount,
      due_date: dueDate,
      status: "pending",
    }))
  );

  if (error) return { ok: false, error: error.message };
  revalidateAdmin();
  return { ok: true, count: studentIds.length };
}

export async function addSubject(formData: FormData) {
  await requireUser("admin");
  const supabase = await createClient();
  const name = String(formData.get("name") ?? "").trim();
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  if (!name || !code) return { ok: false, error: "Name and code are required." };
  const { error } = await supabase.from("subjects").insert({ name, code });
  if (error) return { ok: false, error: error.message };
  revalidateAdmin();
  return { ok: true };
}

export async function deleteSubject(formData: FormData) {
  await requireUser("admin");
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return { ok: false, error: "Missing id." };
  const { error } = await supabase.from("subjects").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidateAdmin();
  return { ok: true };
}

export async function linkProfileToTeacher(formData: FormData) {
  await requireUser("admin");
  const supabase = await createClient();
  const profileId = String(formData.get("profileId") ?? "");
  const teacherId = String(formData.get("teacherId") ?? "");
  if (!profileId || !teacherId) return { ok: false, error: "Missing fields." };

  const { error } = await supabase
    .from("teachers")
    .update({ profile_id: profileId })
    .eq("id", teacherId);

  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/users");
  revalidatePath("/admin/teachers");
  return { ok: true };
}

export async function linkProfileToStudent(formData: FormData) {
  await requireUser("admin");
  const supabase = await createClient();
  const profileId = String(formData.get("profileId") ?? "");
  const studentId = String(formData.get("studentId") ?? "");
  if (!profileId || !studentId) return { ok: false, error: "Missing fields." };

  const { error } = await supabase
    .from("students")
    .update({ profile_id: profileId })
    .eq("id", studentId);

  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/users");
  revalidatePath("/admin/students");
  return { ok: true };
}

export async function linkParentToStudent(formData: FormData) {
  await requireUser("admin");
  const supabase = await createClient();
  const parentProfileId = String(formData.get("profileId") ?? "");
  const studentId = String(formData.get("studentId") ?? "");
  if (!parentProfileId || !studentId) return { ok: false, error: "Missing fields." };

  const { error } = await supabase
    .from("parent_students")
    .insert({ parent_profile_id: parentProfileId, student_id: studentId });

  if (error && !error.message.includes("duplicate")) {
    return { ok: false, error: error.message };
  }
  revalidatePath("/admin/users");
  return { ok: true };
}

export async function updateClass(formData: FormData) {
  await requireUser("admin");
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const gradeLevel = Number(formData.get("gradeLevel"));
  const section = String(formData.get("section") ?? "").trim();
  const homeroomTeacherId = String(formData.get("homeroomTeacherId") ?? "").trim() || null;

  if (!id || !name || !section || Number.isNaN(gradeLevel)) {
    return { ok: false, error: "Missing required fields." };
  }

  const { error } = await supabase
    .from("classes")
    .update({
      name,
      grade_level: gradeLevel,
      section,
      homeroom_teacher_id: homeroomTeacherId,
    })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };
  revalidateAdmin();
  return { ok: true };
}

export async function deleteClass(formData: FormData) {
  await requireUser("admin");
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return { ok: false, error: "Missing id." };
  const { error } = await supabase.from("classes").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidateAdmin();
  return { ok: true };
}

export async function updateFee(formData: FormData) {
  await requireUser("admin");
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  const description = String(formData.get("description") ?? "").trim();
  const termId = String(formData.get("termId") ?? "");
  const amount = Number(formData.get("amount"));
  const dueDate = String(formData.get("dueDate") ?? "");
  const status = String(formData.get("status") ?? "");

  if (!id || !description || !termId || !Number.isFinite(amount) || !dueDate) {
    return { ok: false, error: "Missing required fields." };
  }
  if (!["paid", "pending", "overdue"].includes(status)) {
    return { ok: false, error: "Invalid status." };
  }
  const term = await resolveTerm(supabase, termId);
  if (!term) return { ok: false, error: "That term no longer exists." };

  const update: Record<string, unknown> = {
    description,
    term: term.label,
    term_id: term.id,
    amount,
    due_date: dueDate,
    status,
  };
  if (status === "paid") {
    update.paid_at = new Date().toISOString().slice(0, 10);
  } else {
    update.paid_at = null;
  }

  const { error } = await supabase.from("fees").update(update).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidateAdmin();
  return { ok: true };
}

export async function deleteFee(formData: FormData) {
  await requireUser("admin");
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return { ok: false, error: "Missing id." };
  const { error } = await supabase.from("fees").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidateAdmin();
  return { ok: true };
}

export async function addTimetableSlot(formData: FormData) {
  await requireUser("admin");
  const supabase = await createClient();

  const classId = String(formData.get("classId") ?? "");
  const subjectId = String(formData.get("subjectId") ?? "");
  const teacherId = String(formData.get("teacherId") ?? "");
  const dayOfWeek = Number(formData.get("dayOfWeek"));
  const startTime = String(formData.get("startTime") ?? "");
  const endTime = String(formData.get("endTime") ?? "");
  const room = String(formData.get("room") ?? "").trim();

  if (!classId || !subjectId || !teacherId || !startTime || !endTime || !room) {
    return { ok: false, error: "All fields are required." };
  }
  if (Number.isNaN(dayOfWeek) || dayOfWeek < 1 || dayOfWeek > 5) {
    return { ok: false, error: "Day of week must be Monday–Friday." };
  }
  if (startTime >= endTime) {
    return { ok: false, error: "End time must be after start time." };
  }

  const { error } = await supabase.from("timetable_slots").insert({
    class_id: classId,
    subject_id: subjectId,
    teacher_id: teacherId,
    day_of_week: dayOfWeek,
    start_time: startTime,
    end_time: endTime,
    room,
  });

  if (error) return { ok: false, error: error.message };
  revalidateAdmin();
  return { ok: true };
}

export async function deleteTimetableSlot(formData: FormData) {
  await requireUser("admin");
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return { ok: false, error: "Missing id." };
  const { error } = await supabase.from("timetable_slots").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidateAdmin();
  return { ok: true };
}

export async function changeUserRole(formData: FormData) {
  await requireUser("admin");
  const supabase = await createClient();
  const profileId = String(formData.get("profileId") ?? "");
  const role = String(formData.get("role") ?? "");
  if (!profileId || !["admin", "teacher", "student", "parent", "librarian", "pending"].includes(role)) {
    return { ok: false, error: "Invalid role." };
  }
  const { error } = await supabase.from("profiles").update({ role }).eq("id", profileId);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/users");
  return { ok: true };
}

export async function addStudent(formData: FormData) {
  await requireUser("admin");
  const supabase = await createClient();

  const classId = String(formData.get("classId") ?? "").trim();
  const rollNo = String(formData.get("rollNo") ?? "").trim();
  const guardianName = String(formData.get("guardianName") ?? "").trim() || null;
  const guardianPhone = String(formData.get("guardianPhone") ?? "").trim() || null;

  if (!classId || !rollNo) {
    return { ok: false, error: "Class and roll number are required." };
  }

  const { error } = await supabase.from("students").insert({
    class_id: classId,
    roll_no: rollNo,
    guardian_name: guardianName,
    guardian_phone: guardianPhone,
    enrolled_at: new Date().toISOString().slice(0, 10),
  });

  if (error) return { ok: false, error: error.message };
  revalidateAdmin();
  return { ok: true };
}

export async function addTeacher(formData: FormData) {
  await requireUser("admin");
  const supabase = await createClient();

  const subject = String(formData.get("subject") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim() || null;
  const classIds = formData.getAll("classIds").map((v) => String(v));

  if (!subject) return { ok: false, error: "Subject is required." };

  const { data: inserted, error } = await supabase
    .from("teachers")
    .insert({
      subject,
      phone,
      hired_at: new Date().toISOString().slice(0, 10),
    })
    .select("id")
    .single();

  if (error || !inserted) return { ok: false, error: error?.message ?? "Insert failed" };

  if (classIds.length) {
    await supabase
      .from("teacher_classes")
      .insert(classIds.map((class_id) => ({ teacher_id: inserted.id, class_id })));
  }

  revalidateAdmin();
  return { ok: true };
}

// Sessions & terms ------------------------------------------------------------

function revalidateTerms() {
  // Terms show up in switchers on most pages, so refresh the whole app.
  revalidatePath("/", "layout");
}

export async function createSession(formData: FormData) {
  await requireUser("admin");
  const supabase = await createClient();

  const name = String(formData.get("name") ?? "").trim();
  const makeCurrent = formData.get("makeCurrent") === "on";
  if (!name) return { ok: false, error: "Session name is required." };

  const terms: { name: string; position: number; start_date: string; end_date: string }[] = [];
  for (let n = 1; n <= 3; n++) {
    const termName = String(formData.get(`termName_${n}`) ?? "").trim();
    const start = String(formData.get(`termStart_${n}`) ?? "");
    const end = String(formData.get(`termEnd_${n}`) ?? "");
    if (!termName && !start && !end) continue;
    if (!termName || !start || !end) {
      return { ok: false, error: `Term ${n} needs a name, start date and end date (or leave all three blank).` };
    }
    if (end < start) return { ok: false, error: `${termName} ends before it starts.` };
    terms.push({ name: termName, position: terms.length + 1, start_date: start, end_date: end });
  }
  if (terms.length === 0) return { ok: false, error: "Add at least one term." };

  const { data: session, error } = await supabase
    .from("academic_sessions")
    .insert({ name, start_date: terms[0].start_date, end_date: terms[terms.length - 1].end_date })
    .select("id")
    .single();
  if (error || !session) {
    return {
      ok: false,
      error: error?.code === "23505" ? `A session called ${name} already exists.` : error?.message ?? "Could not create session.",
    };
  }

  const { data: inserted, error: termError } = await supabase
    .from("terms")
    .insert(terms.map((t) => ({ ...t, session_id: session.id })))
    .select("id, position");
  if (termError) {
    await supabase.from("academic_sessions").delete().eq("id", session.id);
    return { ok: false, error: termError.message };
  }

  if (makeCurrent) {
    const first = (inserted ?? []).find((t) => t.position === 1);
    if (first) {
      const res = await switchCurrentTerm(first.id);
      if (!res.ok) return res;
    }
  }

  revalidateTerms();
  return { ok: true };
}

/** Only one term may be current (enforced by a unique index), so clear the old one first. */
async function switchCurrentTerm(termId: string) {
  const supabase = await createClient();
  const { error: clearError } = await supabase.from("terms").update({ is_current: false }).eq("is_current", true);
  if (clearError) return { ok: false, error: clearError.message };
  const { error } = await supabase.from("terms").update({ is_current: true }).eq("id", termId);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function setCurrentTerm(formData: FormData) {
  await requireUser("admin");
  const id = String(formData.get("id") ?? "");
  if (!id) return { ok: false, error: "Missing term." };
  const res = await switchCurrentTerm(id);
  if (res.ok) revalidateTerms();
  return res;
}

export async function updateTerm(formData: FormData) {
  await requireUser("admin");
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const startDate = String(formData.get("startDate") ?? "");
  const endDate = String(formData.get("endDate") ?? "");
  if (!id || !name || !startDate || !endDate) return { ok: false, error: "All fields are required." };
  if (endDate < startDate) return { ok: false, error: "The term ends before it starts." };

  const { data: term, error } = await supabase
    .from("terms")
    .update({ name, start_date: startDate, end_date: endDate })
    .eq("id", id)
    .select("session_id, session:academic_sessions(name)")
    .single();
  if (error || !term) return { ok: false, error: error?.message ?? "Term not found." };

  // Keep the readable labels on results and fees in step with the new name.
  const sessionName = (term.session as unknown as { name: string } | null)?.name ?? "";
  const label = `${name} · ${sessionName}`;
  await Promise.all([
    supabase.from("results").update({ term: label }).eq("term_id", id),
    supabase.from("fees").update({ term: label }).eq("term_id", id),
  ]);

  revalidateTerms();
  return { ok: true };
}

export async function deleteSession(formData: FormData) {
  await requireUser("admin");
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return { ok: false, error: "Missing session." };
  const { error } = await supabase.from("academic_sessions").delete().eq("id", id);
  if (error) {
    return {
      ok: false,
      error:
        error.code === "23503"
          ? "This session already has results or fees, so it can't be deleted."
          : error.message,
    };
  }
  revalidateTerms();
  return { ok: true };
}

// Events ------------------------------------------------------------------------

const EVENT_CATEGORIES = ["general", "academic", "exam", "holiday", "meeting", "sports"];
const EVENT_AUDIENCES = ["all", "admin", "teacher", "student", "parent"];

function readEvent(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const category = String(formData.get("category") ?? "general");
  const audience = String(formData.get("audience") ?? "all");
  const startDate = String(formData.get("startDate") ?? "");
  const endDate = String(formData.get("endDate") ?? "") || startDate;

  if (!title || !startDate) return { error: "Title and start date are required." } as const;
  if (endDate < startDate) return { error: "The event ends before it starts." } as const;
  if (!EVENT_CATEGORIES.includes(category)) return { error: "Pick a category." } as const;
  if (!EVENT_AUDIENCES.includes(audience)) return { error: "Pick who can see it." } as const;

  return {
    row: { title, description, category, audience, start_date: startDate, end_date: endDate },
  } as const;
}

function revalidateEvents() {
  revalidatePath("/", "layout");
}

export async function addEvent(formData: FormData) {
  const user = await requireUser("admin");
  const parsed = readEvent(formData);
  if ("error" in parsed) return { ok: false, error: parsed.error };
  const supabase = await createClient();
  const { error } = await supabase.from("events").insert({ ...parsed.row, created_by: user.id });
  if (error) return { ok: false, error: error.message };
  revalidateEvents();
  return { ok: true };
}

export async function updateEvent(formData: FormData) {
  await requireUser("admin");
  const id = String(formData.get("id") ?? "");
  if (!id) return { ok: false, error: "Missing event." };
  const parsed = readEvent(formData);
  if ("error" in parsed) return { ok: false, error: parsed.error };
  const supabase = await createClient();
  const { error } = await supabase.from("events").update(parsed.row).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidateEvents();
  return { ok: true };
}

export async function deleteEvent(formData: FormData) {
  await requireUser("admin");
  const id = String(formData.get("id") ?? "");
  if (!id) return { ok: false, error: "Missing event." };
  const supabase = await createClient();
  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidateEvents();
  return { ok: true };
}
