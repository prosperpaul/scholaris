"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { TimetableGrid } from "@/components/timetable-grid";
import { cn } from "@/lib/utils";
import type { SchoolClass, Subject, Teacher, TimetableSlot } from "@/lib/types";

export function TimetableClassPicker({
  classes,
  teachers,
  subjects,
  slots,
  activeClassId,
}: {
  classes: SchoolClass[];
  teachers: Teacher[];
  subjects: Subject[];
  slots: TimetableSlot[];
  activeClassId: string;
}) {
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {classes.map((c) => (
          <Link
            key={c.id}
            href={`/admin/timetable?classId=${c.id}`}
            className={cn(
              "rounded-md border px-3 py-1.5 text-xs font-medium transition-colors",
              activeClassId === c.id ? "border-primary bg-primary/10 text-primary" : "hover:bg-accent"
            )}
          >
            {c.name}
          </Link>
        ))}
      </div>
      <Card>
        <CardContent className="p-2 md:p-4">
          <TimetableGrid
            slots={slots}
            subjects={subjects}
            teachers={teachers}
            classes={classes}
            secondary="teacher"
          />
        </CardContent>
      </Card>
    </>
  );
}
