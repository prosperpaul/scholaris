import { PageHeader } from "@/components/ui/page-header";
import { AttendanceView } from "@/components/student-views/attendance-view";
import { ParentChildBanner } from "@/components/parent-child-banner";
import { TermSwitcher } from "@/components/term-switcher";
import { requireUser } from "@/lib/supabase/auth";
import { getClass, getStudent, listAttendanceForStudent } from "@/lib/supabase/queries";
import { inTermDates, resolveTermSelection, termLabel } from "@/lib/terms";

export default async function ParentAttendancePage({ searchParams }: { searchParams: Promise<{ term?: string }> }) {
  const user = await requireUser("parent");
  if (!user.profileId) return null;
  const { term: termParam } = await searchParams;
  const [student, records, selection] = await Promise.all([
    getStudent(user.profileId),
    listAttendanceForStudent(user.profileId),
    resolveTermSelection(termParam),
  ]);
  if (!student) return null;
  const cls = student.classId ? await getClass(student.classId) : null;
  return (
    <>
      <PageHeader
        title="Attendance"
        description={selection.term ? `Attendance for ${termLabel(selection.term)}.` : "Attendance across all terms."}
        actions={<TermSwitcher terms={selection.terms} value={selection.value} />}
      />
      <ParentChildBanner student={student} cls={cls} />
      <AttendanceView records={inTermDates(records, selection.term)} />
    </>
  );
}
