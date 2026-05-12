import { Card, CardContent } from "@/components/ui/card";
import { TimetableGrid } from "@/components/timetable-grid";
import type { SchoolClass, Subject, Teacher, TimetableSlot } from "@/lib/types";

export function TimetableView({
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
  return (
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
  );
}
