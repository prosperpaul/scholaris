export type Role = "admin" | "teacher" | "student" | "parent" | "librarian" | "pending";

export type AttendanceStatus = "present" | "absent" | "late" | "excused";
export type FeeStatus = "paid" | "pending" | "overdue";
export type Grade = "A+" | "A" | "B+" | "B" | "C+" | "C" | "D" | "F";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string;
  /** Linked profile id depending on role: student_id, teacher_id, or child student_id for parent. */
  profileId?: string;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  classId: string;
  rollNo: string;
  guardianName: string;
  guardianPhone: string;
  enrolledAt: string;
}

export interface Teacher {
  id: string;
  name: string;
  email: string;
  subject: string;
  classIds: string[];
  phone: string;
  hiredAt: string;
}

export interface SchoolClass {
  id: string;
  name: string;
  gradeLevel: number;
  section: string;
  homeroomTeacherId: string;
  studentCount: number;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  classId: string;
  date: string;
  status: AttendanceStatus;
  markedByTeacherId: string;
}

export interface AcademicSession {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  terms: Term[];
}

export interface Term {
  id: string;
  sessionId: string;
  sessionName: string;
  name: string;
  /** 1 = first term of the session. */
  position: number;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
}

export type EventCategory = "general" | "academic" | "exam" | "holiday" | "meeting" | "sports";
export type EventAudience = "all" | Role;

export interface SchoolEvent {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  startDate: string;
  endDate: string;
  audience: EventAudience;
}

export interface ResultRecord {
  id: string;
  studentId: string;
  subjectId: string;
  classId: string;
  term: string;
  termId: string | null;
  score: number;
  maxScore: number;
  grade: Grade;
  publishedAt: string;
}

export interface FeeRecord {
  id: string;
  studentId: string;
  term: string;
  termId: string | null;
  description: string;
  amount: number;
  dueDate: string;
  status: FeeStatus;
  paidAt?: string;
}

export interface TimetableSlot {
  id: string;
  classId: string;
  subjectId: string;
  teacherId: string;
  /** 1 = Monday, 5 = Friday. */
  dayOfWeek: 1 | 2 | 3 | 4 | 5;
  startTime: string;
  endTime: string;
  room: string;
}

export type StarCategory =
  | "effort"
  | "kindness"
  | "teamwork"
  | "leadership"
  | "creativity"
  | "reading"
  | "helpful"
  | "excellence";

export interface StarAward {
  id: string;
  studentId: string;
  termId: string | null;
  category: StarCategory;
  reason: string;
  awardedBy: string | null;
  awardedByName: string;
  createdAt: string;
}

export type BookCategory =
  | "story"
  | "picture"
  | "science"
  | "maths"
  | "english"
  | "history"
  | "reference"
  | "poetry"
  | "religion"
  | "other";
export type BookLevel = "all" | "nursery" | "primary" | "secondary";
export type LoanStatus = "requested" | "on_loan" | "returned" | "cancelled" | "declined";

export interface Book {
  id: string;
  code: string;
  title: string;
  author: string;
  isbn: string;
  category: BookCategory;
  level: BookLevel;
  description: string;
  shelf: string;
  copies: number;
  available: number;
}

export interface BookLoan {
  id: string;
  bookId: string;
  studentId: string;
  status: LoanStatus;
  requestedAt: string;
  issuedAt: string | null;
  dueDate: string | null;
  returnedAt: string | null;
  renewals: number;
  book: { code: string; title: string; author: string; category: BookCategory } | null;
}
