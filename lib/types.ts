export type Role = "admin" | "teacher" | "student" | "parent";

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

export interface ResultRecord {
  id: string;
  studentId: string;
  subjectId: string;
  classId: string;
  term: string;
  score: number;
  maxScore: number;
  grade: Grade;
  publishedAt: string;
}

export interface FeeRecord {
  id: string;
  studentId: string;
  term: string;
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
