import { requireUser } from "@/lib/supabase/auth";
import { DashboardShell } from "@/components/dashboard-shell";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("student");
  return <DashboardShell user={user}>{children}</DashboardShell>;
}
