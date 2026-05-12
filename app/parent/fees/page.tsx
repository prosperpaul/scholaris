import { PageHeader } from "@/components/ui/page-header";
import { FeesView } from "@/components/student-views/fees-view";
import { ParentChildBanner } from "@/components/parent-child-banner";
import { requireUser } from "@/lib/supabase/auth";
import { getClass, getStudent, listFeesForStudent } from "@/lib/supabase/queries";

export default async function ParentFeesPage() {
  const user = await requireUser("parent");
  if (!user.profileId) return null;
  const [student, fees] = await Promise.all([
    getStudent(user.profileId),
    listFeesForStudent(user.profileId),
  ]);
  if (!student) return null;
  const cls = student.classId ? await getClass(student.classId) : null;
  return (
    <>
      <PageHeader
        title="Fees"
        description="Outstanding invoices for your child. Pay through your parent portal."
      />
      <ParentChildBanner student={student} cls={cls} />
      <FeesView fees={fees} />
    </>
  );
}
