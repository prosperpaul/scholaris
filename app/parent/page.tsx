import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { OverviewView } from "@/components/student-views/overview-view";
import { ParentChildBanner } from "@/components/parent-child-banner";
import { requireUser } from "@/lib/supabase/auth";
import {
  getClass,
  getStudent,
  listAttendanceForStudent,
  listFeesForStudent,
  listResultsForStudent,
  listSubjects,
} from "@/lib/supabase/queries";

export default async function ParentOverviewPage() {
  const user = await requireUser("parent");
  if (!user.profileId) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-sm text-muted-foreground">
          No child linked to your account yet. Ask the admin to link you to a student.
        </CardContent>
      </Card>
    );
  }

  const [student, attendance, results, fees, subjects] = await Promise.all([
    getStudent(user.profileId),
    listAttendanceForStudent(user.profileId),
    listResultsForStudent(user.profileId),
    listFeesForStudent(user.profileId),
    listSubjects(),
  ]);
  if (!student) return null;
  const cls = student.classId ? await getClass(student.classId) : null;

  return (
    <>
      <PageHeader title="Family overview" description="Track your child's progress at a glance." />
      <ParentChildBanner student={student} cls={cls} />
      <OverviewView
        className={cls}
        attendance={attendance}
        results={results}
        fees={fees}
        subjects={subjects}
      />
    </>
  );
}
