"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StudentRowActions } from "@/components/admin/student-row-actions";
import { formatDate } from "@/lib/utils";
import type { SchoolClass, Student } from "@/lib/types";

export function StudentsTable({ students, classes }: { students: Student[]; classes: SchoolClass[] }) {
  const [query, setQuery] = useState("");
  const [classFilter, setClassFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.rollNo.toLowerCase().includes(q) ||
        s.guardianName.toLowerCase().includes(q);
      const matchesClass = classFilter === "all" || s.classId === classFilter;
      return matchesQuery && matchesClass;
    });
  }, [students, query, classFilter]);

  return (
    <Card>
      <CardContent className="space-y-4 p-4 md:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, roll no, email, guardian"
              className="pl-8"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setClassFilter("all")}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
                classFilter === "all" ? "border-primary bg-primary/10 text-primary" : "hover:bg-accent"
              }`}
            >
              All classes
            </button>
            {classes.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setClassFilter(c.id)}
                className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
                  classFilter === c.id ? "border-primary bg-primary/10 text-primary" : "hover:bg-accent"
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Roll no</TableHead>
              <TableHead>Class</TableHead>
              <TableHead>Guardian</TableHead>
              <TableHead>Enrolled</TableHead>
              <TableHead className="w-12 text-right"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((s) => {
              const cls = classes.find((c) => c.id === s.classId);
              return (
                <TableRow key={s.id}>
                  <TableCell>
                    <div className="font-medium">{s.name}</div>
                    <div className="text-xs text-muted-foreground">{s.email || "—"}</div>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{s.rollNo}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{cls?.name ?? "Unassigned"}</Badge>
                  </TableCell>
                  <TableCell>
                    <div>{s.guardianName || "—"}</div>
                    <div className="text-xs text-muted-foreground">{s.guardianPhone}</div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(s.enrolledAt)}</TableCell>
                  <TableCell className="text-right">
                    <StudentRowActions student={s} classes={classes} />
                  </TableCell>
                </TableRow>
              );
            })}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-sm text-muted-foreground">
                  No students match your filters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
