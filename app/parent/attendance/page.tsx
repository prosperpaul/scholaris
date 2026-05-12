import { PageHeader } from "@/components/ui/page-header";
import { AttendanceView } from "@/components/student-views/attendance-view";
import { ParentChildBanner } from "@/components/parent-child-banner";
import { requireUser } from "@/lib/supabase/auth";
import { getClass, getStudent, listAttendanceForStudent } from "@/lib/supabase/queries";

export default async function ParentAttendancePage() {
  const user = await requireUser("parent");
  if (!user.profileId) return null;
  const [student, records] = await Promise.all([
    getStudent(user.profileId),
    listAttendanceForStudent(user.profileId),
  ]);
  if (!student) return null;
  const cls = student.classId ? await getClass(student.classId) : null;
  return (
    <>
      <PageHeader title="Attendance" description="Your child's attendance log this term." />
      <ParentChildBanner student={student} cls={cls} />
      <AttendanceView records={records} />
    </>
  );
}
