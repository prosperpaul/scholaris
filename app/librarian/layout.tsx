import { requireUser } from "@/lib/supabase/auth";
import { DashboardShell } from "@/components/dashboard-shell";

export default async function LibrarianLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("librarian");
  return <DashboardShell user={user}>{children}</DashboardShell>;
}