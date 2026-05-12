import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AddClassDialog } from "@/components/admin/add-class-dialog";
import { ClassCardActions } from "@/components/admin/class-card-actions";
import { listClasses, listStudents, listSubjects, listTeachers } from "@/lib/supabase/queries";

export default async function AdminClassesPage() {
  const [classes, students, teachers, subjects] = await Promise.all([
    listClasses(),
    listStudents(),
    listTeachers(),
    listSubjects(),
  ]);

  return (
    <>
      <PageHeader
        title="Classes"
        description="Manage class sections, homeroom assignments, and rosters."
        actions={<AddClassDialog teachers={teachers} />}
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {classes.map((c) => {
          const homeroom = teachers.find((t) => t.id === c.homeroomTeacherId);
          const roster = students.filter((s) => s.classId === c.id);
          return (
            <Card key={c.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle>{c.name}</CardTitle>
                    <CardDescription>
                      Grade {c.gradeLevel} · Section {c.section}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-1">
                    <Badge variant="secondary">{roster.length} students</Badge>
                    <ClassCardActions cls={c} teachers={teachers} />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Homeroom teacher
                  </p>
                  <p className="text-sm font-medium">{homeroom?.name ?? "—"}</p>
                  <p className="text-xs text-muted-foreground">{homeroom?.subject}</p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Subjects taught
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {subjects.map((s) => (
                      <Badge key={s.id} variant="outline">
                        {s.code}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Roster preview
                  </p>
                  <ul className="mt-1 space-y-1 text-sm">
                    {roster.slice(0, 4).map((s) => (
                      <li key={s.id} className="flex justify-between text-xs">
                        <span>{s.name}</span>
                        <span className="font-mono text-muted-foreground">{s.rollNo}</span>
                      </li>
                    ))}
                    {roster.length === 0 && (
                      <li className="text-xs text-muted-foreground">No students yet.</li>
                    )}
                    {roster.length > 4 && (
                      <li className="text-xs text-muted-foreground">+ {roster.length - 4} more</li>
                    )}
                  </ul>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {classes.length === 0 && (
          <p className="col-span-full text-sm text-muted-foreground">
            No classes yet. Run the seed migration or create classes from the SQL editor.
          </p>
        )}
      </div>
    </>
  );
}
