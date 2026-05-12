import Link from "next/link";
import { BookOpen, ClipboardCheck, GraduationCap, Users } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/supabase/auth";
import {
  getTeacherByProfileId,
  listClasses,
  listStudents,
  listSubjects,
  listTimetableForTeacher,
} from "@/lib/supabase/queries";

const dayNames = ["", "Mon", "Tue", "Wed", "Thu", "Fri"];

export default async function TeacherOverviewPage() {
  const user = await requireUser("teacher");
  const teacher = await getTeacherByProfileId(user.id);
  if (!teacher) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-sm text-muted-foreground">
          Your teacher profile isn&apos;t set up yet. Ask the admin to link your account to a teacher record.
        </CardContent>
      </Card>
    );
  }

  const [classes, students, subjects, slots] = await Promise.all([
    listClasses(),
    listStudents(),
    listSubjects(),
    listTimetableForTeacher(teacher.id),
  ]);

  const myClasses = classes.filter((c) => teacher.classIds.includes(c.id));
  const totalStudents = students.filter((s) => myClasses.some((c) => c.id === s.classId)).length;
  const upcoming = slots.slice(0, 5);

  return (
    <>
      <PageHeader
        title={`Welcome back, ${teacher.name.split(" ")[0]}`}
        description={`${teacher.subject} · ${myClasses.length} classes assigned this term.`}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="My classes" value={myClasses.length} icon={<BookOpen className="h-5 w-5" />} />
        <StatCard
          label="Students"
          value={totalStudents}
          icon={<GraduationCap className="h-5 w-5" />}
          tone="success"
        />
        <StatCard
          label="Lessons this week"
          value={slots.length}
          icon={<Users className="h-5 w-5" />}
          tone="warning"
        />
        <StatCard
          label="Pending tasks"
          value={2}
          delta="Mark today's attendance + grade quiz"
          icon={<ClipboardCheck className="h-5 w-5" />}
          tone="destructive"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick actions</CardTitle>
            <CardDescription>Jump into the workflows you use most.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2">
            <Button asChild variant="outline">
              <Link href="/teacher/attendance">
                <ClipboardCheck className="h-4 w-4" /> Mark attendance
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/teacher/results">
                <BookOpen className="h-4 w-4" /> Enter results
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/teacher/timetable">
                <Users className="h-4 w-4" /> View timetable
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upcoming lessons</CardTitle>
            <CardDescription>Next periods on your timetable.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {upcoming.length === 0 && (
              <p className="text-sm text-muted-foreground">No lessons scheduled yet.</p>
            )}
            {upcoming.map((slot) => {
              const subj = subjects.find((s) => s.id === slot.subjectId);
              const cls = classes.find((c) => c.id === slot.classId);
              return (
                <div
                  key={slot.id}
                  className="flex items-center justify-between rounded-md border p-3 text-sm"
                >
                  <div>
                    <p className="font-medium">{subj?.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {cls?.name} · Room {slot.room}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant="secondary">{dayNames[slot.dayOfWeek]}</Badge>
                    <p className="mt-1 font-mono text-xs text-muted-foreground">
                      {slot.startTime}–{slot.endTime}
                    </p>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
