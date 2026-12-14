import { PageHeader } from "@/components/ui/page-header";
import { ResultsView } from "@/components/student-views/results-view";
import { ParentChildBanner } from "@/components/parent-child-banner";
import { TermSwitcher } from "@/components/term-switcher";
import { requireUser } from "@/lib/supabase/auth";
import { getClass, getStudent, listResultsForStudent, listSubjects } from "@/lib/supabase/queries";
import { inTerm, resolveTermSelection, termLabel } from "@/lib/terms";

export default async function ParentResultsPage({ searchParams }: { searchParams: Promise<{ term?: string }> }) {
  const user = await requireUser("parent");
  if (!user.profileId) return null;
  const { term: termParam } = await searchParams;
  const [student, results, subjects, selection] = await Promise.all([
    getStudent(user.profileId),
    listResultsForStudent(user.profileId),
    listSubjects(),
    resolveTermSelection(termParam),
  ]);
  if (!student) return null;
  const cls = student.classId ? await getClass(student.classId) : null;
  return (
    <>
      <PageHeader
        title="Results"
        description={selection.term ? `Grades for ${termLabel(selection.term)}.` : "Grades across all terms."}
        actions={<TermSwitcher terms={selection.terms} value={selection.value} />}
      />
      <ParentChildBanner student={student} cls={cls} />
      <ResultsView results={inTerm(results, selection.term)} subjects={subjects} />
    </>
  );
}
