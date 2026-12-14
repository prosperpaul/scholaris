import { PageHeader } from "@/components/ui/page-header";
import { FeesView } from "@/components/student-views/fees-view";
import { ParentChildBanner } from "@/components/parent-child-banner";
import { TermSwitcher } from "@/components/term-switcher";
import { requireUser } from "@/lib/supabase/auth";
import { getClass, getStudent, listFeesForStudent } from "@/lib/supabase/queries";
import { inTerm, resolveTermSelection } from "@/lib/terms";

export default async function ParentFeesPage({ searchParams }: { searchParams: Promise<{ term?: string }> }) {
  const user = await requireUser("parent");
  if (!user.profileId) return null;
  const { term: termParam } = await searchParams;
  const [student, fees, selection] = await Promise.all([
    getStudent(user.profileId),
    listFeesForStudent(user.profileId),
    resolveTermSelection(termParam),
  ]);
  if (!student) return null;
  const cls = student.classId ? await getClass(student.classId) : null;
  return (
    <>
      <PageHeader
        title="Fees"
        description="Your child's invoices. Pay online with Paystack."
        actions={<TermSwitcher terms={selection.terms} value={selection.value} />}
      />
      <ParentChildBanner student={student} cls={cls} />
      <FeesView fees={inTerm(fees, selection.term)} />
    </>
  );
}
