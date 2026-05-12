import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { requireUser } from "@/lib/supabase/auth";
import { getTeacherByProfileId, listClasses, listStudents } from "@/lib/supabase/queries";
import { AttendanceForm } from "./attendance-form";

interface SearchParams {
  classId?: string;
}

export default async function TeacherAttendancePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const user = await requireUser("teacher");
  const teacher = await getTeacherByProfileId(user.id);
  if (!teacher) return null;

  const [classes, students] = await Promise.all([listClasses(), listStudents()]);
  const myClasses = classes.filter((c) => teacher.classIds.includes(c.id));
  const activeClassId = params.classId ?? myClasses[0]?.id ?? "";
  const roster = students.filter((s) => s.classId === activeClassId);

  return (
    <>
      <PageHeader
        title="Mark attendance"
        description="Record today's attendance for your assigned classes."
      />
      {myClasses.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            You aren&apos;t assigned to any classes yet.
          </CardContent>
        </Card>
      ) : (
        <AttendanceForm
          classes={myClasses}
          activeClassId={activeClassId}
          roster={roster}
        />
      )}
    </>
  );
}
