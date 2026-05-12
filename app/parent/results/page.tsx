import { PageHeader } from "@/components/ui/page-header";
import { ResultsView } from "@/components/student-views/results-view";
import { ParentChildBanner } from "@/components/parent-child-banner";
import { requireUser } from "@/lib/supabase/auth";
import { getClass, getStudent, listResultsForStudent, listSubjects } from "@/lib/supabase/queries";

export default async function ParentResultsPage() {
  const user = await requireUser("parent");
  if (!user.profileId) return null;
  const [student, results, subjects] = await Promise.all([
    getStudent(user.profileId),
    listResultsForStudent(user.profileId),
    listSubjects(),
  ]);
  if (!student) return null;
  const cls = student.classId ? await getClass(student.classId) : null;
  return (
    <>
      <PageHeader title="Results" description="Published grades for this academic term." />
      <ParentChildBanner student={student} cls={cls} />
      <ResultsView results={results} subjects={subjects} />
    </>
  );
}
