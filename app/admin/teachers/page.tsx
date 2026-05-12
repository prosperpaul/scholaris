import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AddTeacherDialog } from "@/components/admin/add-teacher-dialog";
import { TeacherRowActions } from "@/components/admin/teacher-row-actions";
import { listClasses, listTeachers } from "@/lib/supabase/queries";
import { formatDate, initials } from "@/lib/utils";

export default async function AdminTeachersPage() {
  const [teachers, classes] = await Promise.all([listTeachers(), listClasses()]);

  return (
    <>
      <PageHeader
        title="Teachers"
        description={`${teachers.length} teaching staff across ${classes.length} classes.`}
        actions={<AddTeacherDialog classes={classes} />}
      />

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Teacher</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Classes</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Hired</TableHead>
                <TableHead className="w-12 text-right"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {teachers.map((t) => (
                <TableRow key={t.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback>{initials(t.name)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{t.name}</div>
                        <div className="text-xs text-muted-foreground">{t.email || "—"}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="info">{t.subject}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {t.classIds.length === 0 ? (
                        <span className="text-xs text-muted-foreground">Unassigned</span>
                      ) : (
                        t.classIds.map((id) => {
                          const cls = classes.find((c) => c.id === id);
                          return (
                            <Badge key={id} variant="secondary">
                              {cls?.name}
                            </Badge>
                          );
                        })
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{t.phone || "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(t.hiredAt)}</TableCell>
                  <TableCell className="text-right">
                    <TeacherRowActions teacher={t} classes={classes} />
                  </TableCell>
                </TableRow>
              ))}
              {teachers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-sm text-muted-foreground">
                    No teachers yet. Click "Add teacher" to get started.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
