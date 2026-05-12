import { requireUser } from "@/lib/supabase/auth";
import { DashboardShell } from "@/components/dashboard-shell";

export default async function ParentLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("parent");
  return <DashboardShell user={user}>{children}</DashboardShell>;
}
