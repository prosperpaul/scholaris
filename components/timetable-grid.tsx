import { cn } from "@/lib/utils";
import type { SchoolClass, Subject, Teacher, TimetableSlot } from "@/lib/types";

const dayNames = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

interface TimetableGridProps {
  slots: TimetableSlot[];
  subjects: Subject[];
  teachers: Teacher[];
  classes: SchoolClass[];
  /** What to render in each slot's secondary line. */
  secondary?: "teacher" | "class";
}

export function TimetableGrid({ slots, subjects, teachers, classes, secondary = "teacher" }: TimetableGridProps) {
  const periods = Array.from(new Set(slots.map((s) => `${s.startTime}–${s.endTime}`))).sort();
  const days = [1, 2, 3, 4, 5] as const;

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50">
          <tr>
            <th className="w-32 border-b border-r p-3 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Time
            </th>
            {days.map((d) => (
              <th
                key={d}
                className="border-b p-3 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground"
              >
                {dayNames[d]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {periods.length === 0 && (
            <tr>
              <td colSpan={6} className="p-6 text-center text-sm text-muted-foreground">
                No timetable slots scheduled.
              </td>
            </tr>
          )}
          {periods.map((p) => {
            const [start, end] = p.split("–");
            return (
              <tr key={p} className="border-b last:border-0">
                <td className="border-r p-3 align-top">
                  <div className="font-mono text-xs">{start}</div>
                  <div className="font-mono text-xs text-muted-foreground">{end}</div>
                </td>
                {days.map((d) => {
                  const slot = slots.find(
                    (s) => s.dayOfWeek === d && s.startTime === start && s.endTime === end
                  );
                  if (!slot)
                    return (
                      <td key={d} className="p-3 align-top text-xs text-muted-foreground">
                        —
                      </td>
                    );
                  const subj = subjects.find((s) => s.id === slot.subjectId);
                  const teacher = teachers.find((t) => t.id === slot.teacherId);
                  const cls = classes.find((c) => c.id === slot.classId);
                  return (
                    <td key={d} className="p-2 align-top">
                      <div
                        className={cn(
                          "rounded-md border p-2 text-xs",
                          "bg-primary/5 border-primary/20"
                        )}
                      >
                        <p className="font-semibold text-foreground">{subj?.name}</p>
                        <p className="text-muted-foreground">
                          {secondary === "teacher" ? teacher?.name : cls?.name}
                        </p>
                        <p className="font-mono text-[10px] text-muted-foreground">Room {slot.room}</p>
                      </div>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
