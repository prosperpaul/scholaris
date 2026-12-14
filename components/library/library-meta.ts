import type { BookCategory, BookLevel, BookLoan } from "@/lib/types";

export const LOAN_DAYS = 14;
export const MAX_BOOKS = 3;

export const BOOK_CATEGORIES: { value: BookCategory; label: string; emoji: string; cover: string }[] = [
  { value: "story", label: "Stories", emoji: "📖", cover: "bg-coral text-coral-foreground" },
  { value: "picture", label: "Picture books", emoji: "🖍️", cover: "bg-bubblegum text-bubblegum-foreground" },
  { value: "science", label: "Science", emoji: "🔬", cover: "bg-leaf text-leaf-foreground" },
  { value: "maths", label: "Maths", emoji: "➗", cover: "bg-primary text-primary-foreground" },
  { value: "english", label: "English", emoji: "🔤", cover: "bg-sky text-sky-foreground" },
  { value: "history", label: "History", emoji: "🏛️", cover: "bg-sun text-sun-foreground" },
  { value: "reference", label: "Reference", emoji: "📚", cover: "bg-grape text-grape-foreground" },
  { value: "poetry", label: "Poetry", emoji: "🪶", cover: "bg-bubblegum text-bubblegum-foreground" },
  { value: "religion", label: "Religion", emoji: "🕊️", cover: "bg-sky text-sky-foreground" },
  { value: "other", label: "Other", emoji: "📘", cover: "bg-muted text-foreground" },
];

export const BOOK_LEVELS: { value: BookLevel; label: string }[] = [
  { value: "all", label: "Everyone" },
  { value: "nursery", label: "Nursery" },
  { value: "primary", label: "Primary" },
  { value: "secondary", label: "Secondary" },
];

export function bookCategory(value: BookCategory) {
  return BOOK_CATEGORIES.find((c) => c.value === value) ?? BOOK_CATEGORIES[BOOK_CATEGORIES.length - 1];
}

/** Whole days from today (YYYY-MM-DD) to the due date; negative when overdue. */
export function daysUntil(due: string, today: string) {
  return Math.round((Date.parse(due) - Date.parse(today)) / 86_400_000);
}

export function addDays(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function isOverdue(loan: BookLoan, today: string) {
  return loan.status === "on_loan" && !!loan.dueDate && loan.dueDate < today;
}

/** Friendly status line + colour for a loan. */
export function loanState(loan: BookLoan, today: string): { label: string; tone: string } {
  if (loan.status === "requested") return { label: "Waiting at the desk", tone: "bg-sky" };
  if (loan.status === "returned") return { label: "Returned", tone: "bg-muted" };
  if (loan.status === "cancelled") return { label: "Cancelled", tone: "bg-muted" };
  if (loan.status === "declined") return { label: "Not approved", tone: "bg-muted" };
  const days = loan.dueDate ? daysUntil(loan.dueDate, today) : 0;
  if (days < 0) return { label: `Overdue by ${-days} ${days === -1 ? "day" : "days"}`, tone: "bg-coral text-coral-foreground" };
  if (days === 0) return { label: "Due today", tone: "bg-sun" };
  if (days <= 3) return { label: `Due in ${days} ${days === 1 ? "day" : "days"}`, tone: "bg-sun" };
  return { label: `Due in ${days} days`, tone: "bg-leaf text-leaf-foreground" };
}
