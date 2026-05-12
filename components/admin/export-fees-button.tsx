"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { FeeRecord, Student } from "@/lib/types";

function csvEscape(value: string | number) {
  const s = String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function ExportFeesButton({ fees, students }: { fees: FeeRecord[]; students: Student[] }) {
  const onClick = () => {
    const header = ["Student", "Roll no", "Term", "Description", "Amount", "Due date", "Status", "Paid at"];
    const rows = fees.map((f) => {
      const s = students.find((stu) => stu.id === f.studentId);
      return [
        s?.name ?? "—",
        s?.rollNo ?? "—",
        f.term,
        f.description,
        f.amount,
        f.dueDate,
        f.status,
        f.paidAt ?? "",
      ].map(csvEscape).join(",");
    });
    const csv = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fees-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Button variant="outline" onClick={onClick}>
      <Download className="h-4 w-4" /> Export CSV
    </Button>
  );
}
