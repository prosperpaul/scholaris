import { PageHeader } from "@/components/ui/page-header";
import {
  listAccountsWithLinks,
  listStudents,
  listUnlinkedStudents,
  listUnlinkedTeachers,
} from "@/lib/supabase/queries";
import { UsersManager } from "./users-manager";

export default async function AdminUsersPage() {
  const [accounts, unlinkedTeachers, unlinkedStudents, allStudents] = await Promise.all([
    listAccountsWithLinks(),
    listUnlinkedTeachers(),
    listUnlinkedStudents(),
    listStudents(),
  ]);
  const unlinkedCount = accounts.filter(
    (a) =>
      (a.role === "teacher" && !a.linkedTeacherId) ||
      (a.role === "student" && !a.linkedStudentId) ||
      (a.role === "parent" && a.linkedChildrenStudentIds.length === 0)
  ).length;

  return (
    <>
      <PageHeader
        title="Users"
        description={
          unlinkedCount > 0
            ? `${unlinkedCount} unlinked ${unlinkedCount === 1 ? "account" : "accounts"} need attention. Link teachers/students/parents to records so they can see their data.`
            : "All accounts are linked to school records."
        }
      />
      <UsersManager
        accounts={accounts}
        unlinkedTeachers={unlinkedTeachers}
        unlinkedStudents={unlinkedStudents}
        allStudents={allStudents}
      />
    </>
  );
}
