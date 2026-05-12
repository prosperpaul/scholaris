import { requireUser } from "@/lib/supabase/auth";
import { DashboardShell } from "@/components/dashboard-shell";
import { PageHeader } from "@/components/ui/page-header";
import { ProfileForms } from "./profile-forms";

export default async function ProfilePage() {
  const user = await requireUser();
  return (
    <DashboardShell user={user}>
      <PageHeader title="Profile" description="Manage your account settings and password." />
      <ProfileForms name={user.name} email={user.email} role={user.role} />
    </DashboardShell>
  );
}
