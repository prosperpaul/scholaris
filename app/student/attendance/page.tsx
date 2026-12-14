import { PageHeader } from "@/components/ui/page-header";
import { AttendanceView } from "@/components/student-views/attendance-view";
import { TermSwitcher } from "@/components/term-switcher";
import { requireUser } from "@/lib/supabase/auth";
import { listAttendanceForStudent } from "@/lib/supabase/queries";
import { inTermDates, resolveTermSelection, termLabel } from "@/lib/terms";

export default async function StudentAttendancePage({ searchParams }: { searchParams: Promise<{ term?: string }> }) {
  const user = await requireUser("student");
  if (!user.profileId) return null;
  const { term: termParam } = await searchParams;
  const [records, selection] = await Promise.all([
    listAttendanceForStudent(user.profileId),
    resolveTermSelection(termParam),
  ]);
  return (
    <>
      <PageHeader
        title="My attendance"
        description={selection.term ? `Attendance for ${termLabel(selection.term)}.` : "Attendance across all terms."}
        actions={<TermSwitcher terms={selection.terms} value={selection.value} />}
      />
      <AttendanceView records={inTermDates(records, selection.term)} />
    </>
  );
}
