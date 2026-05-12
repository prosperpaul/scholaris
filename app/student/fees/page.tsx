import { PageHeader } from "@/components/ui/page-header";
import { FeesView } from "@/components/student-views/fees-view";
import { requireUser } from "@/lib/supabase/auth";
import { listFeesForStudent } from "@/lib/supabase/queries";

export default async function StudentFeesPage() {
  const user = await requireUser("student");
  if (!user.profileId) return null;
  const fees = await listFeesForStudent(user.profileId);
  return (
    <>
      <PageHeader
        title="Fees"
        description="Pay outstanding invoices online. Receipts are mailed automatically."
      />
      <FeesView fees={fees} />
    </>
  );
}
