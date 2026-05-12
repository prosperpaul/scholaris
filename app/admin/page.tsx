import { BookOpen, GraduationCap, Users, Wallet } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FeeStatusBadge } from "@/components/ui/status-badge";
import { BarChart } from "@/components/ui/bar-chart";
import {
  listStudents,
  listTeachers,
  listClasses,
  listAllFees,
  getAttendanceSummary,
  listAttendance,
} from "@/lib/supabase/queries";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function AdminOverviewPage() {
  const [students, teachers, classes, fees, attendance, attendanceRows] = await Promise.all([
    listStudents(),
    listTeachers(),
    listClasses(),
    listAllFees(),
    getAttendanceSummary(),
    listAttendance(),
  ]);

  const totalRevenue = fees.filter((f) => f.status === "paid").reduce((sum, f) => sum + f.amount, 0);
  const outstanding = fees.filter((f) => f.status !== "paid").reduce((sum, f) => sum + f.amount, 0);
  const presentCount = attendance.present;
  const todayRate = attendance.total ? Math.round((presentCount / attendance.total) * 100) : 0;

  // Attendance rate per class — % present out of total marked.
  const attendanceByClass = classes.map((c) => {
    const rows = attendanceRows.filter((r) => r.classId === c.id);
    const present = rows.filter((r) => r.status === "present").length;
    const pct = rows.length ? Math.round((present / rows.length) * 100) : 0;
    return {
      label: c.name,
      value: pct,
      tone: pct >= 85 ? "success" : pct >= 70 ? "primary" : "warning",
    } as const;
  });

  // Fee status breakdown.
  const paidTotal = fees.filter((f) => f.status === "paid").reduce((s, f) => s + f.amount, 0);
  const pendingTotal = fees.filter((f) => f.status === "pending").reduce((s, f) => s + f.amount, 0);
  const overdueTotal = fees.filter((f) => f.status === "overdue").reduce((s, f) => s + f.amount, 0);
  const feeBreakdown = [
    { label: "Collected", value: paidTotal, tone: "success" as const },
    { label: "Pending", value: pendingTotal, tone: "warning" as const },
    { label: "Overdue", value: overdueTotal, tone: "destructive" as const },
  ];

  const recentFees = [...fees]
    .sort((a, b) => (b.paidAt ?? b.dueDate).localeCompare(a.paidAt ?? a.dueDate))
    .slice(0, 6);

  return (
    <>
      <PageHeader
        title="School overview"
        description="A quick health-check of your school's day-to-day operations."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Students"
          value={students.length}
          delta={`Across ${classes.length} classes`}
          icon={<GraduationCap className="h-5 w-5" />}
        />
        <StatCard
          label="Teachers"
          value={teachers.length}
          delta="All active"
          icon={<Users className="h-5 w-5" />}
          tone="success"
        />
        <StatCard
          label="Avg attendance"
          value={`${todayRate}%`}
          delta={`${presentCount} of ${attendance.total} marked present`}
          icon={<BookOpen className="h-5 w-5" />}
          tone="warning"
        />
        <StatCard
          label="Term revenue"
          value={formatCurrency(totalRevenue)}
          delta={`${formatCurrency(outstanding)} outstanding`}
          icon={<Wallet className="h-5 w-5" />}
          tone="success"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Attendance rate by class</CardTitle>
            <CardDescription>% of marked days where students were present.</CardDescription>
          </CardHeader>
          <CardContent>
            <BarChart
              data={attendanceByClass}
              max={100}
              formatValue={(v) => `${v}%`}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Fee collection status</CardTitle>
            <CardDescription>Term invoice totals broken down by status.</CardDescription>
          </CardHeader>
          <CardContent>
            <BarChart data={feeBreakdown} formatValue={formatCurrency} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Class roster</CardTitle>
            <CardDescription>Sections, homeroom teachers, and headcount.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Class</TableHead>
                  <TableHead>Homeroom teacher</TableHead>
                  <TableHead>Students</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {classes.map((c) => {
                  const teacher = teachers.find((t) => t.id === c.homeroomTeacherId);
                  return (
                    <TableRow key={c.id}>
                      <TableCell className="font-medium">{c.name}</TableCell>
                      <TableCell>{teacher?.name ?? "—"}</TableCell>
                      <TableCell>{students.filter((s) => s.classId === c.id).length}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent fee activity</CardTitle>
            <CardDescription>Latest invoices across all classes.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentFees.map((f) => {
              const student = students.find((s) => s.id === f.studentId);
              return (
                <div key={f.id} className="flex items-center justify-between gap-3 border-b pb-3 last:border-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{student?.name ?? "—"}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {f.description} · due {formatDate(f.dueDate)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{formatCurrency(f.amount)}</span>
                    <FeeStatusBadge status={f.status} />
                  </div>
                </div>
              );
            })}
            {recentFees.length === 0 && (
              <p className="text-sm text-muted-foreground">No fee activity yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
