import { Badge } from "./badge";
import type { AttendanceStatus, FeeStatus, Grade } from "@/lib/types";

export function AttendanceBadge({ status }: { status: AttendanceStatus }) {
  const map: Record<AttendanceStatus, { label: string; variant: React.ComponentProps<typeof Badge>["variant"] }> = {
    present: { label: "Present", variant: "success" },
    absent: { label: "Absent", variant: "destructive" },
    late: { label: "Late", variant: "warning" },
    excused: { label: "Excused", variant: "info" },
  };
  const { label, variant } = map[status];
  return <Badge variant={variant}>{label}</Badge>;
}

export function FeeStatusBadge({ status }: { status: FeeStatus }) {
  const map: Record<FeeStatus, { label: string; variant: React.ComponentProps<typeof Badge>["variant"] }> = {
    paid: { label: "Paid", variant: "success" },
    pending: { label: "Pending", variant: "warning" },
    overdue: { label: "Overdue", variant: "destructive" },
  };
  const { label, variant } = map[status];
  return <Badge variant={variant}>{label}</Badge>;
}

export function GradeBadge({ grade }: { grade: Grade }) {
  const variant: React.ComponentProps<typeof Badge>["variant"] =
    grade === "F" ? "destructive" : grade.startsWith("A") ? "success" : grade.startsWith("D") ? "warning" : "info";
  return <Badge variant={variant}>{grade}</Badge>;
}
