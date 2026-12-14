import {
  BookOpen,
  BookText,
  Library,
  CalendarDays,
  CalendarRange,
  CalendarClock,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  ReceiptText,
  Star,
  Trophy,
  UserCog,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/lib/types";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const navByRole: Record<Role, NavItem[]> = {
  admin: [
    { label: "Overview", href: "/admin", icon: LayoutDashboard },
    { label: "Students", href: "/admin/students", icon: GraduationCap },
    { label: "Teachers", href: "/admin/teachers", icon: Users },
    { label: "Classes", href: "/admin/classes", icon: BookOpen },
    { label: "Subjects", href: "/admin/subjects", icon: BookText },
    { label: "Fees", href: "/admin/fees", icon: Wallet },
    { label: "Timetable", href: "/admin/timetable", icon: CalendarClock },
    { label: "Library", href: "/admin/library", icon: Library },
    { label: "Calendar", href: "/admin/calendar", icon: CalendarDays },
    { label: "Sessions & terms", href: "/admin/sessions", icon: CalendarRange },
    { label: "Users", href: "/admin/users", icon: UserCog },
  ],
  teacher: [
    { label: "Overview", href: "/teacher", icon: LayoutDashboard },
    { label: "Attendance", href: "/teacher/attendance", icon: ClipboardCheck },
    { label: "Results", href: "/teacher/results", icon: BookOpen },
    { label: "Give stars", href: "/teacher/rewards", icon: Star },
    { label: "Timetable", href: "/teacher/timetable", icon: CalendarClock },
    { label: "Calendar", href: "/teacher/calendar", icon: CalendarDays },
  ],
  student: [
    { label: "Overview", href: "/student", icon: LayoutDashboard },
    { label: "Attendance", href: "/student/attendance", icon: ClipboardCheck },
    { label: "Results", href: "/student/results", icon: BookOpen },
    { label: "Trophy room", href: "/student/rewards", icon: Trophy },
    { label: "Library", href: "/student/library", icon: Library },
    { label: "Fees", href: "/student/fees", icon: ReceiptText },
    { label: "Timetable", href: "/student/timetable", icon: CalendarClock },
    { label: "Calendar", href: "/student/calendar", icon: CalendarDays },
  ],
  librarian: [
    { label: "Library desk", href: "/librarian", icon: Library },
    { label: "Calendar", href: "/librarian/calendar", icon: CalendarDays },
  ],
  // New signups see only the waiting page until an admin gives them a role.
  pending: [],
  parent: [
    { label: "Overview", href: "/parent", icon: LayoutDashboard },
    { label: "Attendance", href: "/parent/attendance", icon: ClipboardCheck },
    { label: "Results", href: "/parent/results", icon: BookOpen },
    { label: "Trophy room", href: "/parent/rewards", icon: Trophy },
    { label: "Library", href: "/parent/library", icon: Library },
    { label: "Fees", href: "/parent/fees", icon: ReceiptText },
    { label: "Timetable", href: "/parent/timetable", icon: CalendarClock },
    { label: "Calendar", href: "/parent/calendar", icon: CalendarDays },
  ],
};
