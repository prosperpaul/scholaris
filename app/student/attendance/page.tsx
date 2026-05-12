import { PageHeader } from "@/components/ui/page-header";
import { AttendanceView } from "@/components/student-views/attendance-view";
import { requireUser } from "@/lib/supabase/auth";
import { listAttendanceForStudent } from "@/lib/supabase/queries";

export default async function StudentAttendancePage() {
  const user = await requireUser("student");
  if (!user.profileId) return null;
  const records = await listAttendanceForStudent(user.profileId);
  return (
    <>
      <PageHeader title="My attendance" description="Your full attendance log this term." />
      <AttendanceView records={records} />
    </>
  );
}
