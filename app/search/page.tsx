import Link from "next/link";
import { GraduationCap, Users, BookOpen } from "lucide-react";
import { requireUser } from "@/lib/supabase/auth";
import { DashboardShell } from "@/components/dashboard-shell";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TopbarSearch } from "@/components/topbar-search";
import { listClasses, listStudents, listTeachers } from "@/lib/supabase/queries";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const user = await requireUser();
  const q = (params.q ?? "").trim().toLowerCase();

  const [students, teachers, classes] = q
    ? await Promise.all([listStudents(), listTeachers(), listClasses()])
    : [[], [], []];

  const studentMatches = students.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.rollNo.toLowerCase().includes(q) ||
      s.guardianName.toLowerCase().includes(q)
  );
  const teacherMatches = teachers.filter(
    (t) =>
      t.name.toLowerCase().includes(q) ||
      t.email.toLowerCase().includes(q) ||
      t.subject.toLowerCase().includes(q)
  );
  const classMatches = classes.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.section.toLowerCase().includes(q) ||
      String(c.gradeLevel).includes(q)
  );

  const total = studentMatches.length + teacherMatches.length + classMatches.length;

  return (
    <DashboardShell user={user}>
      <PageHeader
        title={q ? `Search: "${q}"` : "Search"}
        description={q ? `${total} ${total === 1 ? "match" : "matches"} found.` : "Type a query below."}
      />
      <div className="md:hidden">
        <TopbarSearch />
      </div>

      {q && total === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No matches. Try a different name, roll number, or subject.
          </CardContent>
        </Card>
      )}

      {studentMatches.length > 0 && (
        <Card>
          <CardContent className="p-4 md:p-6">
            <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <GraduationCap className="h-3.5 w-3.5" />
              Students · {studentMatches.length}
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {studentMatches.map((s) => {
                const cls = classes.find((c) => c.id === s.classId);
                return (
                  <Link
                    key={s.id}
                    href={user.role === "admin" ? "/admin/students" : `/${user.role}`}
                    className="rounded-md border p-3 transition-colors hover:bg-accent"
                  >
                    <p className="font-medium">{s.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {cls?.name ?? "—"} · Roll {s.rollNo}
                    </p>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {teacherMatches.length > 0 && (
        <Card>
          <CardContent className="p-4 md:p-6">
            <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <Users className="h-3.5 w-3.5" />
              Teachers · {teacherMatches.length}
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {teacherMatches.map((t) => (
                <Link
                  key={t.id}
                  href={user.role === "admin" ? "/admin/teachers" : `/${user.role}`}
                  className="rounded-md border p-3 transition-colors hover:bg-accent"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-medium">{t.name}</p>
                    <Badge variant="info">{t.subject}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{t.email || "—"}</p>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {classMatches.length > 0 && (
        <Card>
          <CardContent className="p-4 md:p-6">
            <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <BookOpen className="h-3.5 w-3.5" />
              Classes · {classMatches.length}
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {classMatches.map((c) => (
                <Link
                  key={c.id}
                  href={user.role === "admin" ? "/admin/classes" : `/${user.role}`}
                  className="rounded-md border p-3 transition-colors hover:bg-accent"
                >
                  <p className="font-medium">{c.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Grade {c.gradeLevel} · Section {c.section}
                  </p>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </DashboardShell>
  );
}
