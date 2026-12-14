import type { StarCategory } from "@/lib/types";

/** Why a star was given. Shared by the teacher's award dialog and the pupil's star wall. */
export const STAR_CATEGORIES: { value: StarCategory; label: string; emoji: string; color: string }[] = [
  { value: "effort", label: "Great effort", emoji: "💪", color: "bg-coral text-coral-foreground" },
  { value: "kindness", label: "Kindness", emoji: "💖", color: "bg-bubblegum text-bubblegum-foreground" },
  { value: "helpful", label: "Super helper", emoji: "🤝", color: "bg-sky text-sky-foreground" },
  { value: "teamwork", label: "Teamwork", emoji: "🧩", color: "bg-leaf text-leaf-foreground" },
  { value: "leadership", label: "Leadership", emoji: "🦁", color: "bg-sun text-sun-foreground" },
  { value: "creativity", label: "Creativity", emoji: "🎨", color: "bg-grape text-grape-foreground" },
  { value: "reading", label: "Reading", emoji: "📚", color: "bg-primary text-primary-foreground" },
  { value: "excellence", label: "Excellent work", emoji: "🏅", color: "bg-sun text-sun-foreground" },
];

export function starCategory(value: StarCategory) {
  return STAR_CATEGORIES.find((c) => c.value === value) ?? STAR_CATEGORIES[0];
}

/** Levels climb with every star a pupil has ever earned. */
export const LEVELS = [
  { min: 0, name: "Seedling", emoji: "🌱" },
  { min: 3, name: "Sprout", emoji: "🌿" },
  { min: 7, name: "Blossom", emoji: "🌸" },
  { min: 12, name: "Sunflower", emoji: "🌻" },
  { min: 20, name: "Shooting star", emoji: "🌠" },
  { min: 30, name: "Superstar", emoji: "🏆" },
];

export function levelFor(totalStars: number) {
  let index = 0;
  LEVELS.forEach((l, i) => {
    if (totalStars >= l.min) index = i;
  });
  const level = LEVELS[index];
  const next = LEVELS[index + 1] ?? null;
  const progress = next ? (totalStars - level.min) / (next.min - level.min) : 1;
  return { level, next, progress, toNext: next ? next.min - totalStars : 0 };
}
