import { PageHeader } from "@/components/ui/page-header";
import { listClasses, listStudents } from "@/lib/supabase/queries";
import { StudentsTable } from "./students-table";
import { AddStudentDialog } from "@/components/admin/add-student-dialog";

export default async function AdminStudentsPage() {
  const [students, classes] = await Promise.all([listStudents(), listClasses()]);

  return (
    <>
      <PageHeader
        title="Students"
        description={`${students.length} enrolled across ${classes.length} classes.`}
        actions={<AddStudentDialog classes={classes} />}
      />
      <StudentsTable students={students} classes={classes} />
    </>
  );
}
