import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AwardStarsForm, RemoveStarButton } from "@/components/rewards/award-stars";
import { starCategory } from "@/components/rewards/reward-meta";
import { requireUser } from "@/lib/supabase/auth";
import {
  getCurrentTerm,
  getTeacherByProfileId,
  listClasses,
  listStarsForStudents,
  listStudents,
} from "@/lib/supabase/queries";
import { inTerm } from "@/lib/terms";
import { cn, formatDate } from "@/lib/utils";

const medals = ["🥇", "🥈", "🥉"];

export default async function TeacherRewardsPage({ searchParams }: { searchParams: Promise<{ classId?: string }> }) {
  const [{ classId }, user] = await Promise.all([searchParams, requireUser("teacher")]);
  const teacher = await getTeacherByProfileId(user.id);
  if (!teacher) return null;

  const [classes, students, term] = await Promise.all([listClasses(), listStudents(), getCurrentTerm()]);
  const myClasses = classes.filter((c) => teacher.classIds.includes(c.id));
  const active = myClasses.find((c) => c.id === classId) ?? myClasses[0];

  if (!active) {
    return (
      <>
        <PageHeader title="Give stars" description="Reward great work, kindness and effort." />
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            You aren&apos;t assigned to any classes yet.
          </CardContent>
        </Card>
      </>
    );
  }

  const roster = students.filter((s) => s.classId === active.id).sort((a, b) => a.name.localeCompare(b.name));
  const stars = inTerm(await listStarsForStudents(roster.map((s) => s.id)), term);
  const countFor = (id: string) => stars.filter((s) => s.studentId === id).length;
  const leaderboard = roster
    .map((s) => ({ ...s, stars: countFor(s.id) }))
    .filter((s) => s.stars > 0)
    .sort((a, b) => b.stars - a.stars)
    .slice(0, 5);
  const mine = stars.filter((s) => s.awardedBy === user.id).slice(0, 8);
  const nameOf = (id: string) => roster.find((s) => s.id === id)?.name ?? "Pupil";

  return (
    <>
      <PageHeader
        title="Give stars ⭐"
        description="Reward great work, kindness and effort. Pupils and parents see every star in their trophy room."
      />

      {myClasses.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {myClasses.map((c) => (
            <Link
              key={c.id}
              href={`/teacher/rewards?classId=${c.id}`}
              className={cn(
                "rounded-full border-[2.5px] border-outline px-4 py-1.5 font-display text-sm font-semibold transition-all",
                c.id === active.id ? "-translate-y-0.5 bg-primary text-primary-foreground shadow-pop" : "bg-card hover:bg-muted"
              )}
            >
              {c.name}
            </Link>
          ))}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{active.name}</CardTitle>
            <CardDescription>Numbers show each pupil&apos;s stars this term.</CardDescription>
          </CardHeader>
          <CardContent>
            <AwardStarsForm
              key={active.id}
              roster={roster.map((s) => ({ id: s.id, name: s.name, rollNo: s.rollNo, termStars: countFor(s.id) }))}
            />
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Star board 🏆</CardTitle>
              <CardDescription>Top of {active.name} this term.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {leaderboard.length === 0 && (
                <p className="text-sm font-semibold text-muted-foreground">No stars yet this term. Be the first to give one!</p>
              )}
              {leaderboard.map((s, i) => (
                <div key={s.id} className="flex items-center gap-3 rounded-2xl border-[2.5px] border-outline bg-card p-2.5 shadow-pop-sm">
                  <span className="w-7 text-center text-xl">{medals[i] ?? `${i + 1}.`}</span>
                  <span className="flex-1 truncate font-bold">{s.name}</span>
                  <span className="rounded-full border-2 border-outline bg-sun px-2.5 py-0.5 text-sm font-extrabold text-sun-foreground">
                    ⭐ {s.stars}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recently given</CardTitle>
              <CardDescription>Gave one by mistake? Undo it here.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {mine.length === 0 && <p className="text-sm font-semibold text-muted-foreground">Nothing yet.</p>}
              {mine.map((s) => {
                const cat = starCategory(s.category);
                return (
                  <div key={s.id} className="flex items-center justify-between gap-2 border-b-2 border-dashed pb-2 last:border-0">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">
                        {cat.emoji} {nameOf(s.studentId)}
                      </p>
                      <p className="truncate text-xs font-semibold text-muted-foreground">
                        {cat.label} · {formatDate(s.createdAt)}
                      </p>
                    </div>
                    <RemoveStarButton id={s.id} />
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
