import { PageHeader } from "@/components/ui/page-header";
import { FeesView } from "@/components/student-views/fees-view";
import { TermSwitcher } from "@/components/term-switcher";
import { requireUser } from "@/lib/supabase/auth";
import { listFeesForStudent } from "@/lib/supabase/queries";
import { inTerm, resolveTermSelection } from "@/lib/terms";

export default async function StudentFeesPage({ searchParams }: { searchParams: Promise<{ term?: string }> }) {
  const user = await requireUser("student");
  if (!user.profileId) return null;
  const { term: termParam } = await searchParams;
  const [fees, selection] = await Promise.all([listFeesForStudent(user.profileId), resolveTermSelection(termParam)]);
  return (
    <>
      <PageHeader
        title="Fees"
        description="Pay outstanding invoices online with Paystack."
        actions={<TermSwitcher terms={selection.terms} value={selection.value} />}
      />
      <FeesView fees={inTerm(fees, selection.term)} />
    </>
  );
}
