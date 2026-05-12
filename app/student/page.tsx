import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { OverviewView } from "@/components/student-views/overview-view";
import { requireUser } from "@/lib/supabase/auth";
import {
  getClass,
  getStudent,
  listAttendanceForStudent,
  listFeesForStudent,
  listResultsForStudent,
  listSubjects,
} from "@/lib/supabase/queries";

export default async function StudentOverviewPage() {
  const user = await requireUser("student");
  if (!user.profileId) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-sm text-muted-foreground">
          Your student profile isn&apos;t linked yet. Ask the admin to link your account to a student record.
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
  const cls = student?.classId ? await getClass(student.classId) : null;

  return (
    <>
      <PageHeader
        title={`Welcome, ${student?.name.split(" ")[0] ?? user.name.split(" ")[0]}`}
        description={cls ? `${cls.name} · Roll ${student?.rollNo}` : "Roll number unassigned"}
      />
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
