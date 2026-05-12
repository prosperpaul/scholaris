import {
  BookOpen,
  BookText,
  CalendarClock,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  ReceiptText,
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
    { label: "Users", href: "/admin/users", icon: UserCog },
  ],
  teacher: [
    { label: "Overview", href: "/teacher", icon: LayoutDashboard },
    { label: "Attendance", href: "/teacher/attendance", icon: ClipboardCheck },
    { label: "Results", href: "/teacher/results", icon: BookOpen },
    { label: "Timetable", href: "/teacher/timetable", icon: CalendarClock },
  ],
  student: [
    { label: "Overview", href: "/student", icon: LayoutDashboard },
    { label: "Attendance", href: "/student/attendance", icon: ClipboardCheck },
    { label: "Results", href: "/student/results", icon: BookOpen },
    { label: "Fees", href: "/student/fees", icon: ReceiptText },
    { label: "Timetable", href: "/student/timetable", icon: CalendarClock },
  ],
  parent: [
    { label: "Overview", href: "/parent", icon: LayoutDashboard },
    { label: "Attendance", href: "/parent/attendance", icon: ClipboardCheck },
    { label: "Results", href: "/parent/results", icon: BookOpen },
    { label: "Fees", href: "/parent/fees", icon: ReceiptText },
    { label: "Timetable", href: "/parent/timetable", icon: CalendarClock },
  ],
};
