import type { EventAudience, EventCategory } from "@/lib/types";

export const EVENT_CATEGORIES: { value: EventCategory; label: string; dot: string; chip: string; solid: string }[] = [
  { value: "academic", label: "Academic", solid: "bg-primary text-primary-foreground", dot: "bg-primary", chip: "bg-teal-50 text-teal-800 ring-teal-200 dark:bg-teal-500/15 dark:text-teal-200 dark:ring-teal-500/30" },
  { value: "exam", label: "Exams", solid: "bg-coral text-coral-foreground", dot: "bg-coral", chip: "bg-rose-50 text-rose-800 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-200 dark:ring-rose-500/30" },
  { value: "holiday", label: "Holiday", solid: "bg-sun text-sun-foreground", dot: "bg-sun", chip: "bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:ring-amber-500/30" },
  { value: "meeting", label: "Meeting", solid: "bg-grape text-grape-foreground", dot: "bg-grape", chip: "bg-violet-50 text-violet-800 ring-violet-200 dark:bg-violet-500/15 dark:text-violet-200 dark:ring-violet-500/30" },
  { value: "sports", label: "Sports", solid: "bg-leaf text-leaf-foreground", dot: "bg-leaf", chip: "bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:ring-emerald-500/30" },
  { value: "general", label: "General", solid: "bg-sky text-sky-foreground", dot: "bg-sky", chip: "bg-sky-50 text-sky-800 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-200 dark:ring-sky-500/30" },
];

export function categoryMeta(category: EventCategory) {
  return EVENT_CATEGORIES.find((c) => c.value === category) ?? EVENT_CATEGORIES[EVENT_CATEGORIES.length - 1];
}

export const EVENT_AUDIENCES: { value: EventAudience; label: string }[] = [
  { value: "all", label: "Everyone" },
  { value: "teacher", label: "Teachers" },
  { value: "student", label: "Students" },
  { value: "parent", label: "Parents" },
  { value: "admin", label: "Admins only" },
];

export function audienceLabel(audience: EventAudience) {
  return EVENT_AUDIENCES.find((a) => a.value === audience)?.label ?? "Everyone";
}

// Dates are plain "YYYY-MM-DD" strings; do the maths in UTC so time zones can't shift days.
export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function parseISO(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function toISO(date: Date) {
  return date.toISOString().slice(0, 10);
}

/** "Dec 17" or "Dec 7 – 11" or "Dec 30 – Jan 2". */
export function formatEventRange(start: string, end: string) {
  const fmt = (d: string, opts: Intl.DateTimeFormatOptions) =>
    parseISO(d).toLocaleDateString("en-GB", { timeZone: "UTC", ...opts });
  if (start === end) return fmt(start, { weekday: "short", day: "numeric", month: "short" });
  const sameMonth = start.slice(0, 7) === end.slice(0, 7);
  return sameMonth
    ? `${fmt(start, { day: "numeric" })} – ${fmt(end, { day: "numeric", month: "short" })}`
    : `${fmt(start, { day: "numeric", month: "short" })} – ${fmt(end, { day: "numeric", month: "short" })}`;
}
