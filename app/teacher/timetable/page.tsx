import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { TimetableGrid } from "@/components/timetable-grid";
import { requireUser } from "@/lib/supabase/auth";
import {
  getTeacherByProfileId,
  listClasses,
  listSubjects,
  listTeachers,
  listTimetableForTeacher,
} from "@/lib/supabase/queries";

export default async function TeacherTimetablePage() {
  const user = await requireUser("teacher");
  const teacher = await getTeacherByProfileId(user.id);
  if (!teacher) return null;

  const [slots, classes, teachers, subjects] = await Promise.all([
    listTimetableForTeacher(teacher.id),
    listClasses(),
    listTeachers(),
    listSubjects(),
  ]);

  return (
    <>
      <PageHeader
        title="My timetable"
        description={`Weekly schedule for ${teacher.name}.`}
      />
      <Card>
        <CardContent className="p-2 md:p-4">
          <TimetableGrid
            slots={slots}
            subjects={subjects}
            teachers={teachers}
            classes={classes}
            secondary="class"
          />
        </CardContent>
      </Card>
    </>
  );
}
