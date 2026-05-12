"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Save } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GradeBadge } from "@/components/ui/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { publishResults } from "../actions";
import type { Grade, SchoolClass, Student } from "@/lib/types";
import { cn } from "@/lib/utils";

const gradeFromScore = (score: number): Grade => {
  if (score >= 95) return "A+";
  if (score >= 88) return "A";
  if (score >= 82) return "B+";
  if (score >= 75) return "B";
  if (score >= 68) return "C+";
  if (score >= 60) return "C";
  if (score >= 50) return "D";
  return "F";
};

export function ResultsForm({
  classes,
  activeClassId,
  subjectId,
  roster,
  previousByStudent,
}: {
  classes: SchoolClass[];
  activeClassId: string;
  subjectId: string;
  roster: Student[];
  previousByStudent: Record<string, { score: number; maxScore: number } | null>;
}) {
  const [scores, setScores] = useState<Record<string, number>>({});
  const [savedCount, setSavedCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const onChange = (studentId: string, value: string) => {
    setSavedCount(0);
    const n = Math.max(0, Math.min(100, Number(value)));
    setScores((s) => ({ ...s, [studentId]: Number.isNaN(n) ? 0 : n }));
  };

  const onSubmit = (formData: FormData) => {
    setError(null);
    formData.set("classId", activeClassId);
    formData.set("subjectId", subjectId);
    Object.entries(scores).forEach(([studentId, score]) => {
      formData.append(`score:${studentId}`, String(score));
    });
    startTransition(async () => {
      const res = await publishResults(formData);
      if (!res.ok) {
        setError(res.error ?? "Failed to publish");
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
                    href={`/teacher/results?classId=${c.id}`}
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
            <Button type="submit" disabled={pending || Object.keys(scores).length === 0}>
              <Save className="h-4 w-4" /> {pending ? "Publishing…" : "Publish results"}
            </Button>
            {savedCount > 0 && (
              <span className="text-xs text-emerald-600">Published {savedCount} scores.</span>
            )}
            {error && <span className="text-xs text-destructive">{error}</span>}
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Previous score</TableHead>
                <TableHead>New score (out of 100)</TableHead>
                <TableHead>Grade</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roster.map((s) => {
                const previous = previousByStudent[s.id];
                const current = scores[s.id];
                return (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {previous ? `${previous.score} / ${previous.maxScore}` : "—"}
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        className="w-24"
                        value={current ?? ""}
                        onChange={(e) => onChange(s.id, e.target.value)}
                        placeholder="0"
                      />
                    </TableCell>
                    <TableCell>
                      {current !== undefined ? (
                        <GradeBadge grade={gradeFromScore(current)} />
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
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
