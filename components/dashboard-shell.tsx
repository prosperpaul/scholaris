import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { getCurrentTerm } from "@/lib/supabase/queries";
import type { SessionUser } from "@/lib/supabase/auth";

export async function DashboardShell({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const currentTerm = await getCurrentTerm();
  return (
    <div className="flex min-h-screen w-full">
      <Sidebar role={user.role} currentTerm={currentTerm} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar user={user} currentTerm={currentTerm} />
        <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 p-4 py-8 md:p-10">{children}</main>
      </div>
    </div>
  );
}
