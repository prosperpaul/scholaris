import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SchoolEvent } from "@/lib/types";
import { categoryMeta, EVENT_CATEGORIES, parseISO, todayISO, toISO } from "./event-meta";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** "2026-12" → { year, monthIndex }; falls back to the current month. */
export function parseMonth(param?: string) {
  const match = param?.match(/^(\d{4})-(\d{2})$/);
  const today = todayISO();
  const year = match ? Number(match[1]) : Number(today.slice(0, 4));
  const monthIndex = match ? Number(match[2]) - 1 : Number(today.slice(5, 7)) - 1;
  return { year, monthIndex: Math.min(11, Math.max(0, monthIndex)) };
}

/** First and last day shown in the grid (whole weeks, Monday first). */
export function monthGridRange(year: number, monthIndex: number) {
  const first = new Date(Date.UTC(year, monthIndex, 1));
  const last = new Date(Date.UTC(year, monthIndex + 1, 0));
  const start = new Date(first);
  start.setUTCDate(first.getUTCDate() - ((first.getUTCDay() + 6) % 7));
  const end = new Date(last);
  end.setUTCDate(last.getUTCDate() + (6 - ((last.getUTCDay() + 6) % 7)));
  return { from: toISO(start), to: toISO(end) };
}

function monthParam(year: number, monthIndex: number) {
  const d = new Date(Date.UTC(year, monthIndex, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function MonthCalendar({
  events,
  year,
  monthIndex,
  basePath,
}: {
  events: SchoolEvent[];
  year: number;
  monthIndex: number;
  /** Page path; month navigation links append ?month=YYYY-MM. */
  basePath: string;
}) {
  const { from, to } = monthGridRange(year, monthIndex);
  const today = todayISO();
  const days: string[] = [];
  for (let d = parseISO(from); toISO(d) <= to; d.setUTCDate(d.getUTCDate() + 1)) days.push(toISO(d));

  const eventsOn = (day: string) => events.filter((e) => e.startDate <= day && e.endDate >= day);
  const title = new Date(Date.UTC(year, monthIndex, 1)).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="rounded-[1.75rem] border-[2.5px] border-outline bg-card p-4 shadow-pop md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold">{title}</h2>
        <div className="flex items-center gap-1.5">
          <Link
            href={`${basePath}?month=${monthParam(year, monthIndex - 1)}`}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border-[2.5px] border-outline bg-card shadow-pop-sm transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </Link>
          <Link
            href={basePath}
            className="inline-flex h-10 items-center rounded-full border-[2.5px] border-outline bg-sun px-4 font-display text-sm font-semibold text-sun-foreground shadow-pop-sm transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
          >
            Today
          </Link>
          <Link
            href={`${basePath}?month=${monthParam(year, monthIndex + 1)}`}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border-[2.5px] border-outline bg-card shadow-pop-sm transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-1.5">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const inMonth = Number(day.slice(5, 7)) - 1 === monthIndex;
          const dayEvents = eventsOn(day);
          const isToday = day === today;
          return (
            <div
              key={day}
              className={cn(
                "min-h-[3.25rem] rounded-xl border-2 border-transparent p-1 text-left md:min-h-[6.5rem] md:p-1.5",
                inMonth ? "bg-muted/60" : "bg-transparent opacity-40",
                isToday && "border-outline bg-sun/25"
              )}
            >
              <div
                className={cn(
                  "mb-1 inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-xs font-bold",
                  isToday && "border-2 border-outline bg-coral text-coral-foreground"
                )}
              >
                {Number(day.slice(8, 10))}
              </div>
              {/* Phones: coloured dots. Larger screens: event titles. */}
              <div className="flex flex-wrap gap-0.5 md:hidden">
                {dayEvents.slice(0, 3).map((e) => (
                  <span key={e.id} className={cn("h-2 w-2 rounded-full border border-outline", categoryMeta(e.category).dot)} />
                ))}
              </div>
              <div className="hidden space-y-1 md:block">
                {dayEvents.slice(0, 2).map((e) => (
                  <div
                    key={e.id}
                    title={e.title}
                    className={cn("truncate rounded-md border-[1.5px] border-outline px-1.5 py-0.5 text-[11px] font-bold", categoryMeta(e.category).solid)}
                  >
                    {e.title}
                  </div>
                ))}
                {dayEvents.length > 2 && (
                  <div className="px-1.5 text-[11px] font-semibold text-muted-foreground">+{dayEvents.length - 2} more</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5">
        {EVENT_CATEGORIES.map((c) => (
          <span key={c.value} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className={cn("h-3 w-3 rounded-full border-[1.5px] border-outline", c.dot)} />
            {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}
