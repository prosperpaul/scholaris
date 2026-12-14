import { PageHeader } from "@/components/ui/page-header";
import { ResultsView } from "@/components/student-views/results-view";
import { TermSwitcher } from "@/components/term-switcher";
import { requireUser } from "@/lib/supabase/auth";
import { listResultsForStudent, listSubjects } from "@/lib/supabase/queries";
import { inTerm, resolveTermSelection, termLabel } from "@/lib/terms";

export default async function StudentResultsPage({ searchParams }: { searchParams: Promise<{ term?: string }> }) {
  const user = await requireUser("student");
  if (!user.profileId) return null;
  const { term: termParam } = await searchParams;
  const [results, subjects, selection] = await Promise.all([
    listResultsForStudent(user.profileId),
    listSubjects(),
    resolveTermSelection(termParam),
  ]);
  return (
    <>
      <PageHeader
        title="My results"
        description={selection.term ? `Grades for ${termLabel(selection.term)}.` : "Grades across all terms."}
        actions={<TermSwitcher terms={selection.terms} value={selection.value} />}
      />
      <ResultsView results={inTerm(results, selection.term)} subjects={subjects} />
    </>
  );
}
