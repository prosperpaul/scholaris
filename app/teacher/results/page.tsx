import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { requireUser } from "@/lib/supabase/auth";
import { termLabel } from "@/lib/terms";
import {
  getCurrentTerm,
  getTeacherByProfileId,
  listClasses,
  listResultsForStudents,
  listStudents,
  listSubjects,
} from "@/lib/supabase/queries";
import { ResultsForm } from "./results-form";

interface SearchParams {
  classId?: string;
}

export default async function TeacherResultsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const user = await requireUser("teacher");
  const teacher = await getTeacherByProfileId(user.id);
  if (!teacher) return null;

  const [classes, students, subjects, currentTerm] = await Promise.all([
    listClasses(),
    listStudents(),
    listSubjects(),
    getCurrentTerm(),
  ]);
  const myClasses = classes.filter((c) => teacher.classIds.includes(c.id));
  const activeClassId = params.classId ?? myClasses[0]?.id ?? "";
  const subject = subjects.find((s) => s.name === teacher.subject) ?? subjects[0];
  const roster = students.filter((s) => s.classId === activeClassId);

  const previousByStudent = new Map<string, { score: number; maxScore: number } | null>();
  if (subject) {
    const priorResults = await listResultsForStudents(
      roster.map((s) => s.id),
      subject.id
    );
    for (const s of roster) {
      // "Previous score" = what's already saved for this term, so re-publishing is an edit.
      const prior = priorResults.find((r) => r.studentId === s.id && r.termId === currentTerm?.id);
      previousByStudent.set(s.id, prior ? { score: prior.score, maxScore: prior.maxScore } : null);
    }
  }

  return (
    <>
      <PageHeader
        title="Enter results"
        description={`Subject: ${teacher.subject} · Term: ${currentTerm ? termLabel(currentTerm) : "not set"}`}
      />
      {!currentTerm ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            The admin hasn&apos;t set a current term yet, so results can&apos;t be entered.
          </CardContent>
        </Card>
      ) : !subject ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No matching subject found for {teacher.subject}.
          </CardContent>
        </Card>
      ) : (
        <ResultsForm
          classes={myClasses}
          activeClassId={activeClassId}
          subjectId={subject.id}
          roster={roster}
          previousByStudent={Object.fromEntries(previousByStudent)}
        />
      )}
    </>
  );
}
