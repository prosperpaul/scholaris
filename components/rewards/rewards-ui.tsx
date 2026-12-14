import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Star } from "@/components/cartoon/art";
import { cn, formatDate } from "@/lib/utils";
import type { Badge } from "@/lib/rewards";
import type { StarAward } from "@/lib/types";
import { levelFor, starCategory } from "./reward-meta";

/** Big sticker with the star count, the current level and a progress bar to the next one. */
export function LevelCard({ totalStars, termStars, name }: { totalStars: number; termStars: number; name: string }) {
  const { level, next, progress, toNext } = levelFor(totalStars);
  return (
    <div className="sticker relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-sun via-sun to-coral/70 p-6 text-sun-foreground md:p-8">
      <Star className="absolute -right-6 -top-6 h-40 w-40 rotate-12 opacity-90 motion-safe:animate-spin-slow" />
      <Star className="absolute bottom-4 right-40 hidden h-8 w-8 motion-safe:animate-wiggle md:block" color="bubblegum" />
      <div className="relative flex flex-col gap-6 md:flex-row md:items-center">
        <div className="flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-full border-[3px] border-outline bg-card shadow-pop motion-safe:animate-pop-in">
          <span className="font-display text-4xl font-bold leading-none text-foreground">{totalStars}</span>
          <span className="mt-1 text-xs font-extrabold text-muted-foreground">stars ⭐</span>
        </div>
        <div className="flex-1">
          <p className="font-display text-sm font-semibold opacity-80">{name}&apos;s level</p>
          <p className="font-display text-3xl font-bold md:text-4xl">
            {level.emoji} {level.name}
          </p>
          <div className="mt-4 h-5 w-full max-w-md overflow-hidden rounded-full border-[2.5px] border-outline bg-card">
            <div
              className="h-full rounded-full bg-leaf transition-[width] duration-700"
              style={{ width: `${Math.max(progress * 100, 4)}%` }}
            />
          </div>
          <p className="mt-2 text-sm font-bold">
            {next
              ? `${toNext} more ${toNext === 1 ? "star" : "stars"} to reach ${next.emoji} ${next.name}!`
              : "Top level reached — you're a legend! 🎉"}
            <span className="ml-2 opacity-75">· {termStars} this term</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export function BadgeGrid({ badges }: { badges: Badge[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {badges.map((b, i) => (
        <div
          key={b.id}
          style={{ animationDelay: `${i * 40}ms` }}
          className={cn(
            "group relative flex flex-col items-center rounded-[1.75rem] border-[2.5px] p-4 text-center motion-safe:animate-pop-in",
            b.earned
              ? "border-outline bg-card shadow-pop transition-transform hover:-rotate-2 hover:scale-[1.04]"
              : "border-dashed border-outline/40 bg-muted/40"
          )}
        >
          <div
            className={cn(
              "flex h-20 w-20 items-center justify-center rounded-full border-[3px] text-4xl",
              b.earned
                ? cn("border-outline shadow-pop-sm transition-transform group-hover:rotate-12", b.color)
                : "border-outline/30 bg-card grayscale opacity-50"
            )}
          >
            {b.emoji}
          </div>
          {!b.earned && (
            <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full border-2 border-outline/40 bg-card">
              <Lock className="h-3.5 w-3.5 text-muted-foreground" />
            </span>
          )}
          <p className={cn("mt-3 font-display text-lg font-semibold leading-tight", !b.earned && "text-muted-foreground")}>
            {b.name}
          </p>
          {b.earned ? (
            <p className="mt-1 text-xs font-bold text-muted-foreground">{b.detail ?? "Earned! 🎉"}</p>
          ) : (
            <>
              <p className="mt-1 text-xs font-semibold text-muted-foreground">{b.hint}</p>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full border-2 border-outline/40 bg-card">
                <div className="h-full bg-sun" style={{ width: `${Math.min(100, (b.current / b.target) * 100)}%` }} />
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export function StarWall({ stars, emptyText }: { stars: StarAward[]; emptyText: string }) {
  if (stars.length === 0) {
    return (
      <div className="rounded-[1.75rem] border-[2.5px] border-dashed border-outline/40 p-8 text-center">
        <Star className="mx-auto h-12 w-12 opacity-60" />
        <p className="mt-3 font-bold text-muted-foreground">{emptyText}</p>
      </div>
    );
  }
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {stars.map((s) => {
        const cat = starCategory(s.category);
        return (
          <div key={s.id} className="sticker flex items-start gap-3 rounded-2xl bg-card p-3.5">
            <div
              className={cn(
                "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-[2.5px] border-outline text-2xl",
                cat.color
              )}
            >
              {cat.emoji}
            </div>
            <div className="min-w-0">
              <p className="font-display font-semibold">⭐ {cat.label}</p>
              {s.reason && <p className="text-sm font-semibold">&ldquo;{s.reason}&rdquo;</p>}
              <p className="mt-0.5 text-xs font-bold text-muted-foreground">
                {s.awardedByName ? `From ${s.awardedByName} · ` : ""}
                {formatDate(s.createdAt)}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Small dashboard card: star count, level and the latest badges, linking to the trophy room. */
export function RewardsSummaryCard({
  totalStars,
  badges,
  href,
}: {
  totalStars: number;
  badges: Badge[];
  href: string;
}) {
  const { level, next, toNext } = levelFor(totalStars);
  const earned = badges.filter((b) => b.earned);
  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
        <div>
          <CardTitle>Stars &amp; badges</CardTitle>
          <CardDescription>
            {level.emoji} {level.name}
            {next ? ` · ${toNext} to ${next.name}` : ""}
          </CardDescription>
        </div>
        <div className="flex items-center gap-1.5 rounded-full border-[2.5px] border-outline bg-sun px-3 py-1 font-display text-lg font-bold text-sun-foreground shadow-pop-sm">
          ⭐ {totalStars}
        </div>
      </CardHeader>
      <CardContent>
        {earned.length === 0 ? (
          <p className="text-sm font-semibold text-muted-foreground">
            No badges yet — come to school, work hard and be kind to start collecting!
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {earned.slice(0, 6).map((b) => (
              <span
                key={b.id}
                title={b.name}
                className={cn(
                  "flex items-center gap-1.5 rounded-full border-[2.5px] border-outline px-3 py-1 text-sm font-extrabold shadow-pop-sm",
                  b.color
                )}
              >
                {b.emoji} {b.name}
              </span>
            ))}
          </div>
        )}
        <Link
          href={href}
          className="mt-4 inline-flex items-center gap-1 font-display text-sm font-semibold text-primary hover:underline"
        >
          Open trophy room <ArrowRight className="h-4 w-4" />
        </Link>
      </CardContent>
    </Card>
  );
}
