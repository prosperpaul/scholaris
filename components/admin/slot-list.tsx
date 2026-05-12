"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { deleteTimetableSlot } from "@/app/admin/actions";
import type { SchoolClass, Subject, Teacher, TimetableSlot } from "@/lib/types";

const dayNames = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export function SlotList({
  slots,
  subjects,
  teachers,
  classes,
}: {
  slots: TimetableSlot[];
  subjects: Subject[];
  teachers: Teacher[];
  classes: SchoolClass[];
}) {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const onDelete = (id: string) => {
    setPendingId(id);
    const fd = new FormData();
    fd.set("id", id);
    startTransition(async () => {
      await deleteTimetableSlot(fd);
      setPendingId(null);
    });
  };

  const sorted = [...slots].sort(
    (a, b) => a.dayOfWeek - b.dayOfWeek || a.startTime.localeCompare(b.startTime)
  );

  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Day</TableHead>
              <TableHead>Time</TableHead>
              <TableHead>Class</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Teacher</TableHead>
              <TableHead>Room</TableHead>
              <TableHead className="w-12 text-right"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((slot) => {
              const sub = subjects.find((s) => s.id === slot.subjectId);
              const t = teachers.find((x) => x.id === slot.teacherId);
              const c = classes.find((x) => x.id === slot.classId);
              return (
                <TableRow key={slot.id}>
                  <TableCell>{dayNames[slot.dayOfWeek]}</TableCell>
                  <TableCell className="font-mono text-xs">
                    {slot.startTime}–{slot.endTime}
                  </TableCell>
                  <TableCell>{c?.name ?? "—"}</TableCell>
                  <TableCell>{sub?.name ?? "—"}</TableCell>
                  <TableCell>{t?.name ?? "—"}</TableCell>
                  <TableCell className="font-mono text-xs">{slot.room}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(slot.id)}
                      disabled={pendingId === slot.id}
                      aria-label="Delete slot"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
            {sorted.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-8 text-center text-sm text-muted-foreground">
                  No slots scheduled for this class yet. Click "Add slot" to create one.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
