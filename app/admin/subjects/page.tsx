import { PageHeader } from "@/components/ui/page-header";
import { SubjectsManager } from "@/components/admin/subjects-manager";
import { listSubjects } from "@/lib/supabase/queries";

export default async function AdminSubjectsPage() {
  const subjects = await listSubjects();
  return (
    <>
      <PageHeader
        title="Subjects"
        description="Add or remove the subjects taught at your school."
      />
      <SubjectsManager subjects={subjects} />
    </>
  );
}
