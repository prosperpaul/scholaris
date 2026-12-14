import type { AttendanceRecord, ResultRecord, StarAward, Subject, Term } from "@/lib/types";
import { inTerm, inTermDates } from "@/lib/terms";

export interface Badge {
  id: string;
  name: string;
  emoji: string;
  /** Sticker colour classes when earned. */
  color: string;
  /** How to earn it, written for a child. */
  hint: string;
  earned: boolean;
  /** Progress towards the badge, for the little bar on locked badges. */
  current: number;
  target: number;
  /** Extra line shown on an earned badge, e.g. which subjects. */
  detail?: string;
}

const average = (results: ResultRecord[]) =>
  results.length ? results.reduce((s, r) => s + (r.score / r.maxScore) * 100, 0) / results.length : 0;

const countCats = (stars: StarAward[], cats: string[]) => stars.filter((s) => cats.includes(s.category)).length;

function badge(b: Omit<Badge, "earned"> & { earned?: boolean }): Badge {
  return { ...b, earned: b.earned ?? b.current >= b.target };
}

/**
 * Works out which badges a pupil has, from data the school already records.
 * Term badges look at `term` (all time when null); star-skill badges count every star ever.
 */
export function computeBadges({
  term,
  terms,
  attendance,
  results,
  stars,
  subjects,
}: {
  term: Term | null;
  terms: Term[];
  attendance: AttendanceRecord[];
  results: ResultRecord[];
  stars: StarAward[];
  subjects: Subject[];
}): Badge[] {
  const termAttendance = inTermDates(attendance, term);
  const termResults = inTerm(results, term);
  const termStars = inTerm(stars, term);

  const days = termAttendance.length;
  const present = termAttendance.filter((a) => a.status === "present" || a.status === "excused").length;
  const late = termAttendance.filter((a) => a.status === "late").length;
  const avg = average(termResults);
  const topGrades = termResults.filter((r) => r.grade === "A" || r.grade === "A+").length;
  const aPlusSubjects = termResults
    .filter((r) => r.grade === "A+")
    .map((r) => subjects.find((s) => s.id === r.subjectId)?.name)
    .filter(Boolean) as string[];

  // Rising star: beat last term's average by 5+ points.
  const previous = term
    ? [...terms]
        .filter((t) => t.startDate < term.startDate)
        .sort((a, b) => b.startDate.localeCompare(a.startDate))[0]
    : undefined;
  const prevResults = previous ? inTerm(results, previous) : [];
  const gain = termResults.length && prevResults.length ? avg - average(prevResults) : 0;

  return [
    badge({
      id: "first-star",
      name: "First star",
      emoji: "⭐",
      color: "bg-sun text-sun-foreground",
      hint: "Earn your very first star from a teacher.",
      current: Math.min(stars.length, 1),
      target: 1,
    }),
    badge({
      id: "star-collector",
      name: "Star collector",
      emoji: "🌟",
      color: "bg-grape text-grape-foreground",
      hint: "Collect 5 stars in one term.",
      current: Math.min(termStars.length, 5),
      target: 5,
    }),
    badge({
      id: "perfect-attendance",
      name: "Perfect attendance",
      emoji: "🎯",
      color: "bg-leaf text-leaf-foreground",
      hint: "Come to school every single day this term (at least 5 days).",
      current: present,
      target: Math.max(days, 5),
      earned: days >= 5 && present === days,
    }),
    badge({
      id: "early-bird",
      name: "Early bird",
      emoji: "🐦",
      color: "bg-sky text-sky-foreground",
      hint: "Never be late for 10 school days in a term.",
      current: late === 0 ? Math.min(days, 10) : 0,
      target: 10,
      earned: days >= 10 && late === 0,
    }),
    badge({
      id: "high-flyer",
      name: "High flyer",
      emoji: "🚀",
      color: "bg-primary text-primary-foreground",
      hint: "Get an average of 75% or more this term.",
      current: Math.min(Math.round(avg), 75),
      target: 75,
      earned: termResults.length > 0 && avg >= 75,
    }),
    badge({
      id: "straight-a",
      name: "Straight A's",
      emoji: "🅰️",
      color: "bg-coral text-coral-foreground",
      hint: "Get an A or A+ in every subject (3 or more subjects).",
      current: topGrades,
      target: Math.max(termResults.length, 3),
      earned: termResults.length >= 3 && topGrades === termResults.length,
    }),
    badge({
      id: "subject-champ",
      name: "Subject champion",
      emoji: "🏆",
      color: "bg-sun text-sun-foreground",
      hint: "Score an A+ in any subject.",
      current: Math.min(aPlusSubjects.length, 1),
      target: 1,
      detail: aPlusSubjects.length ? aPlusSubjects.join(", ") : undefined,
    }),
    badge({
      id: "rising-star",
      name: "Rising star",
      emoji: "📈",
      color: "bg-leaf text-leaf-foreground",
      hint: "Beat last term's average by 5 points or more.",
      current: Math.max(0, Math.min(Math.round(gain), 5)),
      target: 5,
      detail: gain >= 5 ? `+${Math.round(gain)} points` : undefined,
    }),
    badge({
      id: "kind-heart",
      name: "Kind heart",
      emoji: "💖",
      color: "bg-bubblegum text-bubblegum-foreground",
      hint: "Earn 3 stars for kindness or helping others.",
      current: Math.min(countCats(stars, ["kindness", "helpful"]), 3),
      target: 3,
    }),
    badge({
      id: "bookworm",
      name: "Bookworm",
      emoji: "🐛",
      color: "bg-primary text-primary-foreground",
      hint: "Earn 3 stars for reading.",
      current: Math.min(countCats(stars, ["reading"]), 3),
      target: 3,
    }),
    badge({
      id: "team-captain",
      name: "Team captain",
      emoji: "🦁",
      color: "bg-sun text-sun-foreground",
      hint: "Earn 3 stars for teamwork or leadership.",
      current: Math.min(countCats(stars, ["teamwork", "leadership"]), 3),
      target: 3,
    }),
    badge({
      id: "little-artist",
      name: "Little artist",
      emoji: "🎨",
      color: "bg-grape text-grape-foreground",
      hint: "Earn 3 stars for creativity.",
      current: Math.min(countCats(stars, ["creativity"]), 3),
      target: 3,
    }),
  ];
}
