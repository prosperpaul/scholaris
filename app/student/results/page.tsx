import { PageHeader } from "@/components/ui/page-header";
import { ResultsView } from "@/components/student-views/results-view";
import { requireUser } from "@/lib/supabase/auth";
import { listResultsForStudent, listSubjects } from "@/lib/supabase/queries";

export default async function StudentResultsPage() {
  const user = await requireUser("student");
  if (!user.profileId) return null;
  const [results, subjects] = await Promise.all([
    listResultsForStudent(user.profileId),
    listSubjects(),
  ]);
  return (
    <>
      <PageHeader title="My results" description="Your published grades for this academic term." />
      <ResultsView results={results} subjects={subjects} />
    </>
  );
}
