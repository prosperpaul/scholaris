import { cache } from "react";
import { createClient } from "./server";
import type {
  AcademicSession,
  AttendanceRecord,
  AttendanceStatus,
  Book,
  BookCategory,
  BookLevel,
  BookLoan,
  LoanStatus,
  Role,
  EventAudience,
  EventCategory,
  FeeRecord,
  FeeStatus,
  Grade,
  ResultRecord,
  SchoolClass,
  SchoolEvent,
  StarAward,
  StarCategory,
  Student,
  Subject,
  Teacher,
  Term,
  TimetableSlot,
} from "@/lib/types";

// Row shapes -----------------------------------------------------------------

interface StudentRow {
  id: string;
  profile_id: string | null;
  class_id: string | null;
  roll_no: string;
  guardian_name: string | null;
  guardian_phone: string | null;
  enrolled_at: string;
  profile?: { name: string | null; email: string | null } | null;
}

interface TeacherRow {
  id: string;
  profile_id: string | null;
  subject: string;
  phone: string | null;
  hired_at: string;
  profile?: { name: string | null; email: string | null } | null;
  classes?: { class_id: string }[];
}

interface ClassRow {
  id: string;
  name: string;
  grade_level: number;
  section: string;
  homeroom_teacher_id: string | null;
  student_count?: { count: number }[];
}

interface AttendanceRow {
  id: string;
  student_id: string;
  class_id: string;
  date: string;
  status: string;
  marked_by_teacher_id: string | null;
}

interface FeeRow {
  id: string;
  student_id: string;
  term: string;
  term_id: string | null;
  description: string;
  amount: number | string;
  due_date: string;
  status: string;
  paid_at: string | null;
}

interface ResultRow {
  id: string;
  student_id: string;
  subject_id: string;
  class_id: string;
  term: string;
  term_id: string | null;
  score: number | string;
  max_score: number | string;
  grade: string;
  published_at: string;
}

interface TimetableRow {
  id: string;
  class_id: string;
  subject_id: string;
  teacher_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  room: string;
}

// Adapters -------------------------------------------------------------------

function toStudent(row: StudentRow): Student {
  return {
    id: row.id,
    name: row.profile?.name ?? `Student ${row.roll_no}`,
    email: row.profile?.email ?? "",
    classId: row.class_id ?? "",
    rollNo: row.roll_no,
    guardianName: row.guardian_name ?? "",
    guardianPhone: row.guardian_phone ?? "",
    enrolledAt: row.enrolled_at,
  };
}

function toTeacher(row: TeacherRow): Teacher {
  return {
    id: row.id,
    name: row.profile?.name ?? `Teacher (${row.subject})`,
    email: row.profile?.email ?? "",
    subject: row.subject,
    classIds: (row.classes ?? []).map((c) => c.class_id),
    phone: row.phone ?? "",
    hiredAt: row.hired_at,
  };
}

function toClass(row: ClassRow): SchoolClass {
  return {
    id: row.id,
    name: row.name,
    gradeLevel: row.grade_level,
    section: row.section,
    homeroomTeacherId: row.homeroom_teacher_id ?? "",
    studentCount: row.student_count?.[0]?.count ?? 0,
  };
}

function toAttendance(row: AttendanceRow): AttendanceRecord {
  return {
    id: row.id,
    studentId: row.student_id,
    classId: row.class_id,
    date: row.date,
    status: row.status as AttendanceStatus,
    markedByTeacherId: row.marked_by_teacher_id ?? "",
  };
}

function toFee(row: FeeRow): FeeRecord {
  return {
    id: row.id,
    studentId: row.student_id,
    term: row.term,
    termId: row.term_id,
    description: row.description,
    amount: Number(row.amount),
    dueDate: row.due_date,
    status: row.status as FeeStatus,
    paidAt: row.paid_at ?? undefined,
  };
}

function toResult(row: ResultRow): ResultRecord {
  return {
    id: row.id,
    studentId: row.student_id,
    subjectId: row.subject_id,
    classId: row.class_id,
    term: row.term,
    termId: row.term_id,
    score: Number(row.score),
    maxScore: Number(row.max_score),
    grade: row.grade as Grade,
    publishedAt: row.published_at,
  };
}

function toTimetable(row: TimetableRow): TimetableSlot {
  return {
    id: row.id,
    classId: row.class_id,
    subjectId: row.subject_id,
    teacherId: row.teacher_id,
    dayOfWeek: row.day_of_week as 1 | 2 | 3 | 4 | 5,
    startTime: row.start_time,
    endTime: row.end_time,
    room: row.room,
  };
}

// Reads ----------------------------------------------------------------------

export const listStudents = cache(async (): Promise<Student[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("students")
    .select("id, profile_id, class_id, roll_no, guardian_name, guardian_phone, enrolled_at, profile:profiles!students_profile_id_fkey(name, email)")
    .order("roll_no", { ascending: true });
  return ((data ?? []) as unknown as StudentRow[]).map(toStudent);
});

export const listTeachers = cache(async (): Promise<Teacher[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("teachers")
    .select("id, profile_id, subject, phone, hired_at, profile:profiles!teachers_profile_id_fkey(name, email), classes:teacher_classes(class_id)")
    .order("hired_at", { ascending: true });
  return ((data ?? []) as unknown as TeacherRow[]).map(toTeacher);
});

export const listClasses = cache(async (): Promise<SchoolClass[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("classes")
    .select("id, name, grade_level, section, homeroom_teacher_id, student_count:students(count)")
    .order("grade_level", { ascending: true })
    .order("section", { ascending: true });
  return ((data ?? []) as unknown as ClassRow[]).map(toClass);
});

export const listSubjects = cache(async (): Promise<Subject[]> => {
  const supabase = await createClient();
  const { data } = await supabase.from("subjects").select("id, name, code").order("code");
  return ((data ?? []) as unknown as Subject[]);
});

export async function listAttendance(): Promise<AttendanceRecord[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("attendance")
    .select("id, student_id, class_id, date, status, marked_by_teacher_id");
  return ((data ?? []) as unknown as AttendanceRow[]).map(toAttendance);
}

export interface AttendanceSummary {
  total: number;
  present: number;
}

/** Fast aggregate count — avoids pulling every attendance row to the app server. */
export async function getAttendanceSummary(): Promise<AttendanceSummary> {
  const supabase = await createClient();
  const [{ count: total }, { count: present }] = await Promise.all([
    supabase.from("attendance").select("*", { count: "exact", head: true }),
    supabase.from("attendance").select("*", { count: "exact", head: true }).eq("status", "present"),
  ]);
  return { total: total ?? 0, present: present ?? 0 };
}

/** Batched results lookup for a roster — one round trip instead of one per student. */
export async function listResultsForStudents(
  studentIds: string[],
  subjectId?: string
): Promise<ResultRecord[]> {
  if (studentIds.length === 0) return [];
  const supabase = await createClient();
  let query = supabase
    .from("results")
    .select("id, student_id, subject_id, class_id, term, term_id, score, max_score, grade, published_at")
    .in("student_id", studentIds);
  if (subjectId) query = query.eq("subject_id", subjectId);
  const { data } = await query;
  return ((data ?? []) as unknown as ResultRow[]).map(toResult);
}

export async function listAttendanceForStudent(studentId: string): Promise<AttendanceRecord[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("attendance")
    .select("id, student_id, class_id, date, status, marked_by_teacher_id")
    .eq("student_id", studentId)
    .order("date", { ascending: false });
  return ((data ?? []) as unknown as AttendanceRow[]).map(toAttendance);
}

export async function listAllFees(): Promise<FeeRecord[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("fees")
    .select("id, student_id, term, term_id, description, amount, due_date, status, paid_at")
    .order("due_date", { ascending: false });
  return ((data ?? []) as unknown as FeeRow[]).map(toFee);
}

export async function listFeesForStudent(studentId: string): Promise<FeeRecord[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("fees")
    .select("id, student_id, term, term_id, description, amount, due_date, status, paid_at")
    .eq("student_id", studentId)
    .order("due_date", { ascending: true });
  return ((data ?? []) as unknown as FeeRow[]).map(toFee);
}

export async function listResultsForStudent(studentId: string): Promise<ResultRecord[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("results")
    .select("id, student_id, subject_id, class_id, term, term_id, score, max_score, grade, published_at")
    .eq("student_id", studentId)
    .order("published_at", { ascending: false });
  return ((data ?? []) as unknown as ResultRow[]).map(toResult);
}

export async function listTimetableForClass(classId: string): Promise<TimetableSlot[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("timetable_slots")
    .select("id, class_id, subject_id, teacher_id, day_of_week, start_time, end_time, room")
    .eq("class_id", classId)
    .order("day_of_week")
    .order("start_time");
  return ((data ?? []) as unknown as TimetableRow[]).map(toTimetable);
}

export async function listTimetableForTeacher(teacherId: string): Promise<TimetableSlot[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("timetable_slots")
    .select("id, class_id, subject_id, teacher_id, day_of_week, start_time, end_time, room")
    .eq("teacher_id", teacherId)
    .order("day_of_week")
    .order("start_time");
  return ((data ?? []) as unknown as TimetableRow[]).map(toTimetable);
}

export async function getStudent(id: string): Promise<Student | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("students")
    .select("id, profile_id, class_id, roll_no, guardian_name, guardian_phone, enrolled_at, profile:profiles!students_profile_id_fkey(name, email)")
    .eq("id", id)
    .maybeSingle();
  return data ? toStudent(data as unknown as StudentRow) : null;
}

export async function getClass(id: string): Promise<SchoolClass | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("classes")
    .select("id, name, grade_level, section, homeroom_teacher_id, student_count:students(count)")
    .eq("id", id)
    .maybeSingle();
  return data ? toClass(data as unknown as ClassRow) : null;
}

export interface AccountWithLink {
  profileId: string;
  name: string;
  email: string;
  role: Role;
  linkedTeacherId: string | null;
  linkedStudentId: string | null;
  linkedChildrenStudentIds: string[];
}

export async function listAccountsWithLinks(): Promise<AccountWithLink[]> {
  const supabase = await createClient();
  // Independent reads — run them in parallel instead of four sequential round-trips.
  const [{ data: profiles }, { data: teacherRows }, { data: studentRows }, { data: parentLinks }] =
    await Promise.all([
      supabase.from("profiles").select("id, name, email, role"),
      supabase.from("teachers").select("id, profile_id"),
      supabase.from("students").select("id, profile_id"),
      supabase.from("parent_students").select("parent_profile_id, student_id"),
    ]);

  const teachersByProfile = new Map<string, string>();
  for (const t of (teacherRows ?? []) as { id: string; profile_id: string | null }[]) {
    if (t.profile_id) teachersByProfile.set(t.profile_id, t.id);
  }
  const studentsByProfile = new Map<string, string>();
  for (const s of (studentRows ?? []) as { id: string; profile_id: string | null }[]) {
    if (s.profile_id) studentsByProfile.set(s.profile_id, s.id);
  }
  const childrenByParent = new Map<string, string[]>();
  for (const p of (parentLinks ?? []) as { parent_profile_id: string; student_id: string }[]) {
    const existing = childrenByParent.get(p.parent_profile_id) ?? [];
    existing.push(p.student_id);
    childrenByParent.set(p.parent_profile_id, existing);
  }

  return ((profiles ?? []) as {
    id: string;
    name: string;
    email: string;
    role: AccountWithLink["role"];
  }[]).map((p) => ({
    profileId: p.id,
    name: p.name,
    email: p.email,
    role: p.role,
    linkedTeacherId: teachersByProfile.get(p.id) ?? null,
    linkedStudentId: studentsByProfile.get(p.id) ?? null,
    linkedChildrenStudentIds: childrenByParent.get(p.id) ?? [],
  }));
}

export async function listUnlinkedTeachers(): Promise<Teacher[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("teachers")
    .select("id, profile_id, subject, phone, hired_at, profile:profiles!teachers_profile_id_fkey(name, email), classes:teacher_classes(class_id)")
    .is("profile_id", null);
  return ((data ?? []) as unknown as TeacherRow[]).map(toTeacher);
}

export async function listUnlinkedStudents(): Promise<Student[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("students")
    .select("id, profile_id, class_id, roll_no, guardian_name, guardian_phone, enrolled_at, profile:profiles!students_profile_id_fkey(name, email)")
    .is("profile_id", null)
    .order("roll_no");
  return ((data ?? []) as unknown as StudentRow[]).map(toStudent);
}

export async function getTeacherByProfileId(profileId: string): Promise<Teacher | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("teachers")
    .select("id, profile_id, subject, phone, hired_at, profile:profiles!teachers_profile_id_fkey(name, email), classes:teacher_classes(class_id)")
    .eq("profile_id", profileId)
    .maybeSingle();
  return data ? toTeacher(data as unknown as TeacherRow) : null;
}

// Sessions, terms & events ----------------------------------------------------

interface SessionRow {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  terms: {
    id: string;
    session_id: string;
    name: string;
    position: number;
    start_date: string;
    end_date: string;
    is_current: boolean;
  }[];
}

interface EventRow {
  id: string;
  title: string;
  description: string | null;
  category: string;
  start_date: string;
  end_date: string;
  audience: string;
}

function toEvent(row: EventRow): SchoolEvent {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? "",
    category: row.category as EventCategory,
    startDate: row.start_date,
    endDate: row.end_date,
    audience: row.audience as EventAudience,
  };
}

/** Every session (newest first) with its terms in order. */
export const listSessions = cache(async (): Promise<AcademicSession[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("academic_sessions")
    .select("id, name, start_date, end_date, terms(id, session_id, name, position, start_date, end_date, is_current)")
    .order("start_date", { ascending: false });
  return ((data ?? []) as unknown as SessionRow[]).map((s) => ({
    id: s.id,
    name: s.name,
    startDate: s.start_date,
    endDate: s.end_date,
    terms: [...s.terms]
      .sort((a, b) => a.position - b.position)
      .map((t) => ({
        id: t.id,
        sessionId: t.session_id,
        sessionName: s.name,
        name: t.name,
        position: t.position,
        startDate: t.start_date,
        endDate: t.end_date,
        isCurrent: t.is_current,
      })),
  }));
});

/** All terms, newest session first, then term order within the session. */
export const listTerms = cache(async (): Promise<Term[]> => {
  const sessions = await listSessions();
  return sessions.flatMap((s) => s.terms);
});

export const getCurrentTerm = cache(async (): Promise<Term | null> => {
  const terms = await listTerms();
  return terms.find((t) => t.isCurrent) ?? null;
});

/** Events visible to the signed-in user (RLS filters by audience), soonest first. */
export async function listEvents(opts: { from?: string; to?: string; limit?: number } = {}): Promise<SchoolEvent[]> {
  const supabase = await createClient();
  let query = supabase
    .from("events")
    .select("id, title, description, category, start_date, end_date, audience")
    .order("start_date", { ascending: true });
  // An event overlaps [from, to] when it ends on/after `from` and starts on/before `to`.
  if (opts.from) query = query.gte("end_date", opts.from);
  if (opts.to) query = query.lte("start_date", opts.to);
  if (opts.limit) query = query.limit(opts.limit);
  const { data } = await query;
  return ((data ?? []) as unknown as EventRow[]).map(toEvent);
}

// Stars ----------------------------------------------------------------------

interface StarRow {
  id: string;
  student_id: string;
  term_id: string | null;
  category: string;
  reason: string;
  awarded_by: string | null;
  awarded_by_name: string;
  created_at: string;
}

function toStar(row: StarRow): StarAward {
  return {
    id: row.id,
    studentId: row.student_id,
    termId: row.term_id,
    category: row.category as StarCategory,
    reason: row.reason,
    awardedBy: row.awarded_by,
    awardedByName: row.awarded_by_name,
    createdAt: row.created_at,
  };
}

const STAR_COLUMNS = "id, student_id, term_id, category, reason, awarded_by, awarded_by_name, created_at";

export async function listStarsForStudent(studentId: string): Promise<StarAward[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stars")
    .select(STAR_COLUMNS)
    .eq("student_id", studentId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as StarRow[]).map(toStar);
}

export async function listStarsForStudents(studentIds: string[]): Promise<StarAward[]> {
  if (studentIds.length === 0) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stars")
    .select(STAR_COLUMNS)
    .in("student_id", studentIds)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as StarRow[]).map(toStar);
}

// Library --------------------------------------------------------------------

interface BookRow {
  id: string;
  code: string;
  title: string;
  author: string;
  isbn: string | null;
  category: string;
  level: string;
  description: string;
  shelf: string;
  copies: number;
}

interface LoanRow {
  id: string;
  book_id: string;
  student_id: string;
  status: string;
  requested_at: string;
  issued_at: string | null;
  due_date: string | null;
  returned_at: string | null;
  renewals: number;
  book: { code: string; title: string; author: string; category: string } | null;
}

export async function listBooks(): Promise<Book[]> {
  const supabase = await createClient();
  const [books, avail] = await Promise.all([
    supabase
      .from("books")
      .select("id, code, title, author, isbn, category, level, description, shelf, copies")
      .order("title"),
    supabase.from("book_availability").select("book_id, available"),
  ]);
  if (books.error) throw books.error;
  if (avail.error) throw avail.error;
  const free = new Map((avail.data as { book_id: string; available: number }[]).map((a) => [a.book_id, a.available]));
  return (books.data as BookRow[]).map((b) => ({
    id: b.id,
    code: b.code,
    title: b.title,
    author: b.author,
    isbn: b.isbn ?? "",
    category: b.category as BookCategory,
    level: b.level as BookLevel,
    description: b.description,
    shelf: b.shelf,
    copies: b.copies,
    available: Math.max(0, Number(free.get(b.id) ?? b.copies)),
  }));
}

const LOAN_COLUMNS =
  "id, book_id, student_id, status, requested_at, issued_at, due_date, returned_at, renewals, book:books(code, title, author, category)";

function toLoan(row: LoanRow): BookLoan {
  return {
    id: row.id,
    bookId: row.book_id,
    studentId: row.student_id,
    status: row.status as LoanStatus,
    requestedAt: row.requested_at,
    issuedAt: row.issued_at,
    dueDate: row.due_date,
    returnedAt: row.returned_at,
    renewals: row.renewals,
    book: row.book ? { ...row.book, category: row.book.category as BookCategory } : null,
  };
}

/** Loans for one pupil, or every loan (admin) when studentId is omitted. */
export async function listLoans(studentId?: string): Promise<BookLoan[]> {
  const supabase = await createClient();
  let query = supabase.from("book_loans").select(LOAN_COLUMNS).order("requested_at", { ascending: false });
  if (studentId) query = query.eq("student_id", studentId);
  const { data, error } = await query;
  if (error) throw error;
  return (data as unknown as LoanRow[]).map(toLoan);
}
