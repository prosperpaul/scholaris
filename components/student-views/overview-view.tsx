import { BookOpen, ClipboardCheck, ReceiptText } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { AttendanceBadge, FeeStatusBadge, GradeBadge } from "@/components/ui/status-badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import type {
  AttendanceRecord,
  FeeRecord,
  ResultRecord,
  SchoolClass,
  Subject,
} from "@/lib/types";

export function OverviewView({
  className,
  attendance,
  results,
  fees,
  subjects,
}: {
  className: SchoolClass | null;
  attendance: AttendanceRecord[];
  results: ResultRecord[];
  fees: FeeRecord[];
  subjects: Subject[];
}) {
  const presentCount = attendance.filter((a) => a.status === "present").length;
  const rate = attendance.length ? Math.round((presentCount / attendance.length) * 100) : 0;
  const avg = results.length
    ? Math.round(results.reduce((s, r) => s + (r.score / r.maxScore) * 100, 0) / results.length)
    : 0;
  const outstanding = fees.filter((f) => f.status !== "paid").reduce((s, f) => s + f.amount, 0);

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Attendance rate"
          value={`${rate}%`}
          delta={`${presentCount} / ${attendance.length} days`}
          icon={<ClipboardCheck className="h-5 w-5" />}
          tone="success"
        />
        <StatCard
          label="Average grade"
          value={`${avg}%`}
          delta={`${results.length} subjects`}
          icon={<BookOpen className="h-5 w-5" />}
          tone="warning"
        />
        <StatCard
          label="Outstanding fees"
          value={formatCurrency(outstanding)}
          delta={outstanding === 0 ? "All paid" : "Action required"}
          icon={<ReceiptText className="h-5 w-5" />}
          tone={outstanding === 0 ? "success" : "destructive"}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Latest results</CardTitle>
            <CardDescription>{className?.name ?? "—"} — current term</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {results.length === 0 && (
              <p className="text-sm text-muted-foreground">No results published yet.</p>
            )}
            {results.map((r) => {
              const sub = subjects.find((s) => s.id === r.subjectId);
              return (
                <div key={r.id} className="flex items-center justify-between rounded-md border p-3 text-sm">
                  <div>
                    <p className="font-medium">{sub?.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Published {formatDate(r.publishedAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-mono">
                      {r.score} / {r.maxScore}
                    </span>
                    <GradeBadge grade={r.grade} />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent attendance</CardTitle>
            <CardDescription>Last 7 school days.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {attendance.length === 0 && (
              <p className="text-sm text-muted-foreground">No records yet.</p>
            )}
            {attendance.slice(0, 7).map((a) => (
              <div key={a.id} className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{formatDate(a.date)}</span>
                <AttendanceBadge status={a.status} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upcoming fees</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {fees.filter((f) => f.status !== "paid").length === 0 && (
            <p className="text-sm text-muted-foreground">All fees are paid up. 🎉</p>
          )}
          {fees
            .filter((f) => f.status !== "paid")
            .map((f) => (
              <div key={f.id} className="flex items-center justify-between rounded-md border p-3 text-sm">
                <div>
                  <p className="font-medium">{f.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {f.term} · due {formatDate(f.dueDate)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold">{formatCurrency(f.amount)}</span>
                  <FeeStatusBadge status={f.status} />
                </div>
              </div>
            ))}
        </CardContent>
      </Card>
    </>
  );
}
