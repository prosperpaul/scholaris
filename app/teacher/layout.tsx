import { requireUser } from "@/lib/supabase/auth";
import { DashboardShell } from "@/components/dashboard-shell";

export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("teacher");
  return <DashboardShell user={user}>{children}</DashboardShell>;
}
