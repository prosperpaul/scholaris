import { PageHeader } from "@/components/ui/page-header";
import { TimetableView } from "@/components/student-views/timetable-view";
import { ParentChildBanner } from "@/components/parent-child-banner";
import { requireUser } from "@/lib/supabase/auth";
import {
  getClass,
  getStudent,
  listClasses,
  listSubjects,
  listTeachers,
  listTimetableForClass,
} from "@/lib/supabase/queries";

export default async function ParentTimetablePage() {
  const user = await requireUser("parent");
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
      <PageHeader title="Timetable" description="Your child's weekly schedule." />
      <ParentChildBanner student={student} cls={cls} />
      <TimetableView slots={slots} subjects={subjects} teachers={teachers} classes={classes} />
    </>
  );
}
