import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { BookLoan } from "@/lib/types";
import { BookCover, CancelRequestButton, RenewButton } from "./library-client";
import { loanState } from "./library-meta";

/** The pupil's current books and requests, with renew / cancel buttons when `interactive`. */
export function MyBooks({ loans, today, interactive }: { loans: BookLoan[]; today: string; interactive: boolean }) {
  const current = loans
    .filter((l) => l.status === "requested" || l.status === "on_loan")
    .sort((a, b) => (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"));

  if (current.length === 0) {
    return (
      <p className="rounded-2xl border-[2.5px] border-dashed border-outline/40 p-6 text-center font-bold text-muted-foreground">
        No books right now. Find one you like below and press <span className="text-coral">Borrow</span>! 📚
      </p>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {current.map((l) => {
        const state = loanState(l, today);
        const canRenew = l.status === "on_loan" && l.renewals < 1 && !!l.dueDate && l.dueDate >= today;
        return (
          <div key={l.id} className="sticker flex gap-4 rounded-[1.5rem] bg-card p-3.5">
            {l.book && <BookCover book={l.book} className="w-20 shrink-0" />}
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="font-display text-lg font-semibold leading-tight">{l.book?.title ?? "Book"}</p>
              <p className="text-sm font-semibold text-muted-foreground">{l.book?.author}</p>
              <span className={cn("mt-2 w-fit rounded-full border-2 border-outline px-2.5 py-0.5 text-xs font-extrabold", state.tone)}>
                {state.label}
              </span>
              <p className="mt-1 text-xs font-semibold text-muted-foreground">
                {l.status === "requested"
                  ? "Collect it from the library desk."
                  : `Bring back by ${l.dueDate ? formatDate(l.dueDate) : "—"}`}
              </p>
              {interactive && (
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  {l.status === "requested" && <CancelRequestButton id={l.id} />}
                  {canRenew && <RenewButton id={l.id} />}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Past loans as a simple reading log. */
export function ReadingHistory({ loans }: { loans: BookLoan[] }) {
  const past = loans.filter((l) => l.status === "returned");
  if (past.length === 0) return <p className="text-sm font-semibold text-muted-foreground">Books you return will show up here.</p>;
  return (
    <ul className="divide-y-2 divide-dashed">
      {past.map((l) => (
        <li key={l.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
          <span className="min-w-0 truncate font-bold">📗 {l.book?.title}</span>
          <span className="shrink-0 font-semibold text-muted-foreground">
            Returned {l.returnedAt ? formatDate(l.returnedAt) : ""}
          </span>
        </li>
      ))}
    </ul>
  );
}
