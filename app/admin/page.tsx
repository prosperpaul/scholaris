import Link from "next/link";
import { BookOpen, CalendarPlus, GraduationCap, Plus, Users, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FeeStatusBadge } from "@/components/ui/status-badge";
import { BarChart } from "@/components/ui/bar-chart";
import { WelcomeBanner } from "@/components/welcome-banner";
import { UpcomingEventsCard } from "@/components/events/event-list";
import { todayISO } from "@/components/events/event-meta";
import { requireUser } from "@/lib/supabase/auth";
import {
  getAttendanceSummary,
  getCurrentTerm,
  listAllFees,
  listAttendance,
  listClasses,
  listEvents,
  listStudents,
  listTeachers,
} from "@/lib/supabase/queries";
import { inTerm } from "@/lib/terms";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function AdminOverviewPage() {
  const user = await requireUser("admin");
  const [students, teachers, classes, allFees, attendance, attendanceRows, currentTerm, events] = await Promise.all([
    listStudents(),
    listTeachers(),
    listClasses(),
    listAllFees(),
    getAttendanceSummary(),
    listAttendance(),
    getCurrentTerm(),
    listEvents({ from: todayISO(), limit: 4 }),
  ]);

  // Money figures are for the current term; everything else is school-wide.
  const fees = inTerm(allFees, currentTerm);
  const sum = (status: string) => fees.filter((f) => f.status === status).reduce((s, f) => s + f.amount, 0);
  const paidTotal = sum("paid");
  const pendingTotal = sum("pending");
  const overdueTotal = sum("overdue");
  const attendanceRate = attendance.total ? Math.round((attendance.present / attendance.total) * 100) : 0;

  const attendanceByClass = classes.map((c) => {
    const rows = attendanceRows.filter((r) => r.classId === c.id);
    const present = rows.filter((r) => r.status === "present").length;
    const pct = rows.length ? Math.round((present / rows.length) * 100) : 0;
    return { label: c.name, value: pct, tone: pct >= 85 ? "success" : pct >= 70 ? "primary" : "warning" } as const;
  });

  const feeBreakdown = [
    { label: "Collected", value: paidTotal, tone: "success" as const },
    { label: "Pending", value: pendingTotal, tone: "warning" as const },
    { label: "Overdue", value: overdueTotal, tone: "destructive" as const },
  ];

  const studentsById = new Map(students.map((s) => [s.id, s]));
  const recentFees = [...allFees]
    .sort((a, b) => (b.paidAt ?? b.dueDate).localeCompare(a.paidAt ?? a.dueDate))
    .slice(0, 6);

  return (
    <>
      <WelcomeBanner
        name={user.name}
        subtitle={`${students.length} students, ${teachers.length} teachers and ${classes.length} classes at a glance.`}
        term={currentTerm}
        actions={
          <>
            <Button asChild variant="coral">
              <Link href="/admin/students">
                <Plus /> Add student
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/admin/calendar">
                <CalendarPlus /> Plan an event
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Students"
          value={students.length}
          delta={`Across ${classes.length} classes`}
          icon={<GraduationCap />}
        />
        <StatCard label="Teachers" value={teachers.length} delta="On staff" icon={<Users />} tone="grape" />
        <StatCard
          label="Attendance"
          value={`${attendanceRate}%`}
          delta={`${attendance.present} of ${attendance.total} marked present`}
          icon={<BookOpen />}
          tone="coral"
        />
        <StatCard
          label="Collected this term"
          value={formatCurrency(paidTotal)}
          delta={`${formatCurrency(pendingTotal + overdueTotal)} still owed`}
          icon={<Wallet />}
          tone="warning"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Attendance by class</CardTitle>
            <CardDescription>% of marked days where students were present.</CardDescription>
          </CardHeader>
          <CardContent>
            <BarChart data={attendanceByClass} max={100} formatValue={(v) => `${v}%`} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Fee collection</CardTitle>
            <CardDescription>
              {currentTerm ? `${currentTerm.name} · ${currentTerm.sessionName}` : "All terms"} invoices by status.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <BarChart data={feeBreakdown} formatValue={formatCurrency} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Classes</CardTitle>
            <CardDescription>Sections, class teachers, and headcount.</CardDescription>
          </CardHeader>
          <CardContent className="p-0 pb-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Class</TableHead>
                  <TableHead>Class teacher</TableHead>
                  <TableHead>Students</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {classes.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-semibold">{c.name}</TableCell>
                    <TableCell>{teachers.find((t) => t.id === c.homeroomTeacherId)?.name ?? "—"}</TableCell>
                    <TableCell>{students.filter((s) => s.classId === c.id).length}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <UpcomingEventsCard events={events} calendarHref="/admin/calendar" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent fee activity</CardTitle>
          <CardDescription>Latest invoices across all classes.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          {recentFees.map((f) => (
            <div key={f.id} className="flex items-center justify-between gap-3 rounded-2xl border p-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{studentsById.get(f.studentId)?.name ?? "—"}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {f.description} · due {formatDate(f.dueDate)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold">{formatCurrency(f.amount)}</span>
                <FeeStatusBadge status={f.status} />
              </div>
            </div>
          ))}
          {recentFees.length === 0 && <p className="text-sm text-muted-foreground">No fee activity yet.</p>}
        </CardContent>
      </Card>
    </>
  );
}
