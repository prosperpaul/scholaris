import { Card, CardContent } from "@/components/ui/card";
import { OverviewView } from "@/components/student-views/overview-view";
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

export default async function StudentOverviewPage() {
  const user = await requireUser("student");
  if (!user.profileId) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-sm text-muted-foreground">
          Your student profile isn&apos;t linked yet. Ask the admin to link your account to a student record.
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
  const cls = student?.classId ? await getClass(student.classId) : null;
  const summaryTerm = termForSummary(terms, results);
  const currentTerm = terms.find((t) => t.isCurrent) ?? null;
  const badges = computeBadges({ term: summaryTerm, terms, attendance, results, stars, subjects });

  return (
    <>
      <WelcomeBanner
        name={student?.name ?? user.name}
        subtitle={cls ? `${cls.name} · Roll ${student?.rollNo}` : "Class not assigned yet"}
        term={currentTerm}
      />
      <RewardsSummaryCard totalStars={stars.length} badges={badges} href="/student/rewards" />
      <OverviewView
        className={cls}
        attendance={attendance}
        results={inTerm(results, summaryTerm)}
        resultsTermLabel={summaryTerm ? termLabel(summaryTerm) : "All terms"}
        fees={fees}
        subjects={subjects}
        events={events}
        calendarHref="/student/calendar"
      />
    </>
  );
}
