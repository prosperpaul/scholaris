import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TermSwitcher } from "@/components/term-switcher";
import {
  listAttendanceForStudent,
  listResultsForStudent,
  listStarsForStudent,
  listSubjects,
} from "@/lib/supabase/queries";
import { computeBadges } from "@/lib/rewards";
import { inTerm, resolveTermSelection, termLabel } from "@/lib/terms";
import { BadgeGrid, LevelCard, StarWall } from "./rewards-ui";

/** The pupil's "trophy room" — shared by the student and parent portals. */
export async function TrophyRoom({
  studentId,
  name,
  title,
  termParam,
}: {
  studentId: string;
  name: string;
  title: string;
  termParam?: string;
}) {
  const [attendance, results, stars, subjects, selection] = await Promise.all([
    listAttendanceForStudent(studentId),
    listResultsForStudent(studentId),
    listStarsForStudent(studentId),
    listSubjects(),
    resolveTermSelection(termParam),
  ]);
  const badges = computeBadges({
    term: selection.term,
    terms: selection.terms,
    attendance,
    results,
    stars,
    subjects,
  });
  const termStars = inTerm(stars, selection.term);
  const earned = badges.filter((b) => b.earned).length;

  return (
    <>
      <PageHeader
        title={title}
        description={selection.term ? `Badges for ${termLabel(selection.term)}.` : "Badges across all terms."}
        actions={<TermSwitcher terms={selection.terms} value={selection.value} />}
      />
      <LevelCard name={name} totalStars={stars.length} termStars={selection.term ? termStars.length : stars.length} />

      <Card>
        <CardHeader>
          <CardTitle>
            Badges · {earned} of {badges.length} 🏅
          </CardTitle>
          <CardDescription>Grey badges are still locked — the bar shows how close you are.</CardDescription>
        </CardHeader>
        <CardContent>
          <BadgeGrid badges={badges} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Star wall ⭐</CardTitle>
          <CardDescription>Every star a teacher has given, newest first.</CardDescription>
        </CardHeader>
        <CardContent>
          <StarWall
            stars={termStars}
            emptyText={selection.term ? "No stars this term yet — keep shining!" : "No stars yet — keep shining!"}
          />
        </CardContent>
      </Card>
    </>
  );
}
