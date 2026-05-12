import { GraduationCap } from "lucide-react";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { initials } from "@/lib/utils";
import type { SchoolClass, Student } from "@/lib/types";

export function ParentChildBanner({ student, cls }: { student: Student; cls: SchoolClass | null }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border bg-primary/5 p-4">
      <Avatar className="h-12 w-12">
        <AvatarFallback className="bg-primary text-primary-foreground">
          {initials(student.name)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{student.name}</p>
        <p className="text-xs text-muted-foreground">
          {cls?.name ?? "Unassigned"} · Roll {student.rollNo} · Guardian: {student.guardianName || "—"}
        </p>
      </div>
      <div className="hidden items-center gap-1.5 rounded-md bg-background px-2 py-1 text-xs text-muted-foreground sm:flex">
        <GraduationCap className="h-3.5 w-3.5" />
        Read-only view
      </div>
    </div>
  );
}
