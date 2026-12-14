import { Card, CardContent } from "@/components/ui/card";
import { OverviewView } from "@/components/student-views/overview-view";
import { ParentChildBanner } from "@/components/parent-child-banner";
import { WelcomeBanner } from "@/components/welcome-banner";
import { todayISO } from "@/components/events/event-meta";
import { requireUser } from "@/lib/supabase/auth";
import {
  getClass,
  getStudent,
  listAttendanceForStudent,
  listEvents,
  listFeesForStudent,
  listResultsForStudent,
  listStarsForStudent,
  listSubjects,
  listTerms,
} from "@/lib/supabase/queries";
import { inTerm, termForSummary, termLabel } from "@/lib/terms";
import { computeBadges } from "@/lib/rewards";
import { RewardsSummaryCard } from "@/components/rewards/rewards-ui";

export default async function ParentOverviewPage() {
  const user = await requireUser("parent");
  if (!user.profileId) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-sm text-muted-foreground">
          No child linked to your account yet. Ask the admin to link you to a student.
        </CardContent>
      </Card>
    );
  }

  const [student, attendance, results, fees, subjects, terms, events, stars] = await Promise.all([
    getStudent(user.profileId),
    listAttendanceForStudent(user.profileId),
    listResultsForStudent(user.profileId),
    listFeesForStudent(user.profileId),
    listSubjects(),
    listTerms(),
    listEvents({ from: todayISO(), limit: 4 }),
    listStarsForStudent(user.profileId),
  ]);
  if (!student) return null;
  const cls = student.classId ? await getClass(student.classId) : null;
  const summaryTerm = termForSummary(terms, results);
  const currentTerm = terms.find((t) => t.isCurrent) ?? null;
  const badges = computeBadges({ term: summaryTerm, terms, attendance, results, stars, subjects });

  return (
    <>
      <WelcomeBanner name={user.name} subtitle="Here's how your child is doing." term={currentTerm} />
      <ParentChildBanner student={student} cls={cls} />
      <RewardsSummaryCard totalStars={stars.length} badges={badges} href="/parent/rewards" />
      <OverviewView
        className={cls}
        attendance={attendance}
        results={inTerm(results, summaryTerm)}
        resultsTermLabel={summaryTerm ? termLabel(summaryTerm) : "All terms"}
        fees={fees}
        subjects={subjects}
        events={events}
        calendarHref="/parent/calendar"
      />
    </>
  );
}
