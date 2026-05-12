import { PageHeader } from "@/components/ui/page-header";
import { TimetableView } from "@/components/student-views/timetable-view";
import { requireUser } from "@/lib/supabase/auth";
import {
  getClass,
  getStudent,
  listClasses,
  listSubjects,
  listTeachers,
  listTimetableForClass,
} from "@/lib/supabase/queries";

export default async function StudentTimetablePage() {
  const user = await requireUser("student");
  if (!user.profileId) return null;
  const student = await getStudent(user.profileId);
  if (!student?.classId) return null;
  const [cls, slots, classes, teachers, subjects] = await Promise.all([
    getClass(student.classId),
    listTimetableForClass(student.classId),
    listClasses(),
    listTeachers(),
    listSubjects(),
  ]);
  return (
    <>
      <PageHeader
        title="My timetable"
        description={cls ? `Weekly schedule — ${cls.name}` : "Weekly schedule"}
      />
      <TimetableView slots={slots} subjects={subjects} teachers={teachers} classes={classes} />
    </>
  );
}
