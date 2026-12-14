import { listTerms } from "@/lib/supabase/queries";
import type { Term } from "@/lib/types";

/** Search-param value meaning "don't filter by term". */
export const ALL_TERMS = "all";

/** "First Term · 2026/2027" — also stored in results.term / fees.term as a readable label. */
export function termLabel(term: Pick<Term, "name" | "sessionName">) {
  return `${term.name} · ${term.sessionName}`;
}

export interface TermSelection {
  terms: Term[];
  /** The term being viewed, or null when viewing all terms / no terms exist. */
  term: Term | null;
  /** Value for the switcher: a term id or ALL_TERMS. */
  value: string;
}

/**
 * Resolves `?term=` into the term a page should show. Defaults to the current
 * term, falling back to the most recent one, then to "all".
 */
export async function resolveTermSelection(param?: string): Promise<TermSelection> {
  const terms = await listTerms();
  if (param === ALL_TERMS) return { terms, term: null, value: ALL_TERMS };
  const term =
    (param && terms.find((t) => t.id === param)) || terms.find((t) => t.isCurrent) || terms[0] || null;
  return { terms, term, value: term?.id ?? ALL_TERMS };
}

/** Keeps records (fees, results) that belong to the term; everything when term is null. */
export function inTerm<T extends { termId: string | null }>(rows: T[], term: Term | null): T[] {
  return term ? rows.filter((r) => r.termId === term.id) : rows;
}

/**
 * The term a dashboard should summarise: the current term if it has records,
 * otherwise the most recent term that does (so a new term doesn't look empty).
 */
export function termForSummary<T extends { termId: string | null }>(terms: Term[], rows: T[]): Term | null {
  const withRecords = new Set(rows.map((r) => r.termId));
  const current = terms.find((t) => t.isCurrent) ?? null;
  if (current && withRecords.has(current.id)) return current;
  return terms.find((t) => withRecords.has(t.id)) ?? current;
}

/** Keeps dated records (attendance) that fall inside the term's dates. */
export function inTermDates<T extends { date: string }>(rows: T[], term: Term | null): T[] {
  return term ? rows.filter((r) => r.date >= term.startDate && r.date <= term.endDate) : rows;
}
