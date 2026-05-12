"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Check, Save } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AttendanceBadge } from "@/components/ui/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { saveAttendance } from "../actions";
import type { AttendanceStatus, SchoolClass, Student } from "@/lib/types";
import { cn } from "@/lib/utils";

const statuses: AttendanceStatus[] = ["present", "absent", "late", "excused"];

export function AttendanceForm({
  classes,
  activeClassId,
  roster,
}: {
  classes: SchoolClass[];
  activeClassId: string;
  roster: Student[];
}) {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [marks, setMarks] = useState<Record<string, AttendanceStatus>>({});
  const [savedCount, setSavedCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const setStatus = (studentId: string, status: AttendanceStatus) => {
    setSavedCount(0);
    setMarks((m) => ({ ...m, [studentId]: status }));
  };

  const markAllPresent = () => {
    setSavedCount(0);
    setMarks(Object.fromEntries(roster.map((s) => [s.id, "present" as AttendanceStatus])));
  };

  const onSubmit = (formData: FormData) => {
    setError(null);
    formData.set("classId", activeClassId);
    formData.set("date", date);
    Object.entries(marks).forEach(([studentId, status]) => {
      formData.append(`status:${studentId}`, status);
    });
    startTransition(async () => {
      const res = await saveAttendance(formData);
      if (!res.ok) {
        setError(res.error ?? "Failed to save");
        return;
      }
      setSavedCount(res.count ?? 0);
    });
  };

  return (
    <Card>
      <CardContent className="space-y-4 p-4 md:p-6">
        <form action={onSubmit} className="space-y-4">
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-1">
              <Label>Class</Label>
              <div className="flex flex-wrap gap-1.5">
                {classes.map((c) => (
                  <Link
                    key={c.id}
                    href={`/teacher/attendance?classId=${c.id}`}
                    className={cn(
                      "rounded-md border px-3 py-1.5 text-xs font-medium",
                      activeClassId === c.id
                        ? "border-primary bg-primary/10 text-primary"
                        : "hover:bg-accent"
                    )}
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="date">Date</Label>
              <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <Button type="button" variant="outline" onClick={markAllPresent}>
              <Check className="h-4 w-4" /> Mark all present
            </Button>
            <Button type="submit" disabled={pending || Object.keys(marks).length === 0}>
              <Save className="h-4 w-4" /> {pending ? "Saving…" : "Save attendance"}
            </Button>
            {savedCount > 0 && (
              <span className="text-xs text-emerald-600">Saved {savedCount} records.</span>
            )}
            {error && <span className="text-xs text-destructive">{error}</span>}
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Roll no</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Mark</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roster.map((s) => {
                const current = marks[s.id];
                return (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell className="font-mono text-xs">{s.rollNo}</TableCell>
                    <TableCell>
                      {current ? (
                        <AttendanceBadge status={current} />
                      ) : (
                        <span className="text-xs text-muted-foreground">Not marked</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {statuses.map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setStatus(s.id, st)}
                            className={cn(
                              "rounded-md border px-2.5 py-1 text-xs font-medium capitalize",
                              current === st
                                ? "border-primary bg-primary/10 text-primary"
                                : "hover:bg-accent"
                            )}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
              {roster.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="py-8 text-center text-sm text-muted-foreground">
                    No students in this class yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </form>
      </CardContent>
    </Card>
  );
}
