"use client";

import { useState, useTransition } from "react";
import { Link2, Link2Off } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { initials } from "@/lib/utils";
import {
  changeUserRole,
  linkParentToStudent,
  linkProfileToStudent,
  linkProfileToTeacher,
} from "@/app/admin/actions";
import type { AccountWithLink } from "@/lib/supabase/queries";
import type { Role, Student, Teacher } from "@/lib/types";

const roleBadge: Record<Role, React.ComponentProps<typeof Badge>["variant"]> = {
  admin: "default",
  teacher: "info",
  student: "success",
  parent: "warning",
  librarian: "secondary",
  pending: "warning",
};

export function UsersManager({
  accounts,
  unlinkedTeachers,
  unlinkedStudents,
  allStudents,
}: {
  accounts: AccountWithLink[];
  unlinkedTeachers: Teacher[];
  unlinkedStudents: Student[];
  allStudents: Student[];
}) {
  const [linking, setLinking] = useState<AccountWithLink | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const onLink = (formData: FormData) => {
    if (!linking) return;
    setError(null);
    formData.set("profileId", linking.profileId);
    startTransition(async () => {
      let res: { ok: boolean; error?: string };
      if (linking.role === "teacher") res = await linkProfileToTeacher(formData);
      else if (linking.role === "student") res = await linkProfileToStudent(formData);
      else if (linking.role === "parent") res = await linkParentToStudent(formData);
      else {
        setError("Admins don't need linking.");
        return;
      }
      if (!res.ok) {
        setError(res.error ?? "Linking failed.");
        return;
      }
      setLinking(null);
    });
  };

  const onChangeRole = (profileId: string, role: Role) => {
    const fd = new FormData();
    fd.set("profileId", profileId);
    fd.set("role", role);
    startTransition(async () => {
      await changeUserRole(fd);
    });
  };

  return (
    <>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Link status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {accounts.map((a) => {
                const needsLink =
                  (a.role === "teacher" && !a.linkedTeacherId) ||
                  (a.role === "student" && !a.linkedStudentId) ||
                  (a.role === "parent" && a.linkedChildrenStudentIds.length === 0);
                return (
                  <TableRow key={a.profileId}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback>{initials(a.name)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{a.name}</div>
                          <div className="text-xs text-muted-foreground">{a.email}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <select
                        value={a.role}
                        onChange={(e) => onChangeRole(a.profileId, e.target.value as Role)}
                        disabled={pending}
                        className="rounded-md border bg-transparent px-2 py-1 text-xs"
                      >
                        <option value="admin">admin</option>
                        <option value="teacher">teacher</option>
                        <option value="student">student</option>
                        <option value="parent">parent</option>
                        <option value="librarian">librarian</option>
                        {a.role === "pending" && <option value="pending">waiting — choose a role</option>}
                      </select>
                    </TableCell>
                    <TableCell>
                      {a.role === "pending" ? (
                        <Badge variant="warning">New · needs a role</Badge>
                      ) : a.role === "admin" || a.role === "librarian" ? (
                        <span className="text-xs text-muted-foreground">Not required</span>
                      ) : needsLink ? (
                        <Badge variant="warning">
                          <Link2Off className="mr-1 h-3 w-3" /> Unlinked
                        </Badge>
                      ) : (
                        <Badge variant={roleBadge[a.role]}>
                          <Link2 className="mr-1 h-3 w-3" /> Linked
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {(a.role === "teacher" || a.role === "student" || a.role === "parent") && (
                        <Button
                          variant={needsLink ? "default" : "outline"}
                          size="sm"
                          onClick={() => setLinking(a)}
                        >
                          {needsLink ? "Link…" : a.role === "parent" ? "Add child" : "Re-link"}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
              {accounts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="py-8 text-center text-sm text-muted-foreground">
                    No user accounts yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!linking} onOpenChange={(open) => !open && setLinking(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {linking?.role === "teacher" && "Link to teacher record"}
              {linking?.role === "student" && "Link to student record"}
              {linking?.role === "parent" && "Add child for parent"}
            </DialogTitle>
            <DialogDescription>
              {linking?.role === "teacher" &&
                "Pick the teacher row this account should manage. They'll see their classes, attendance, and timetable."}
              {linking?.role === "student" &&
                "Pick the student row this account belongs to. They'll see their own attendance, results, fees, and timetable."}
              {linking?.role === "parent" &&
                "Pick a student to add as a child. Parents can be linked to multiple children — repeat to add more."}
            </DialogDescription>
          </DialogHeader>
          <form action={onLink} className="space-y-4">
            {error && (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
                {error}
              </div>
            )}
            {linking?.role === "teacher" && (
              <div className="space-y-1.5">
                <Label htmlFor="teacherId">Teacher record</Label>
                <select
                  id="teacherId"
                  name="teacherId"
                  required
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option value="">— Pick one —</option>
                  {unlinkedTeachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} · {t.subject}
                    </option>
                  ))}
                </select>
                {unlinkedTeachers.length === 0 && (
                  <p className="text-xs text-muted-foreground">
                    No unlinked teacher records. Create one in <strong>Teachers</strong> first.
                  </p>
                )}
              </div>
            )}
            {linking?.role === "student" && (
              <div className="space-y-1.5">
                <Label htmlFor="studentId">Student record</Label>
                <select
                  id="studentId"
                  name="studentId"
                  required
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option value="">— Pick one —</option>
                  {unlinkedStudents.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} · Roll {s.rollNo}
                    </option>
                  ))}
                </select>
                {unlinkedStudents.length === 0 && (
                  <p className="text-xs text-muted-foreground">
                    No unlinked student records. Create one in <strong>Students</strong> first.
                  </p>
                )}
              </div>
            )}
            {linking?.role === "parent" && (
              <div className="space-y-1.5">
                <Label htmlFor="studentId">Child (student)</Label>
                <select
                  id="studentId"
                  name="studentId"
                  required
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option value="">— Pick one —</option>
                  {allStudents.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} · Roll {s.rollNo}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline" disabled={pending}>
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" disabled={pending}>
                {pending ? "Linking…" : "Link"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
