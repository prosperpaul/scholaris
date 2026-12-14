import type { ReactNode } from "react";
import Link from "next/link";
import { CalendarHeart, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SchoolEvent } from "@/lib/types";
import { audienceLabel, categoryMeta, formatEventRange, parseISO } from "./event-meta";

/** A date "tile" + title + details for each event. */
export function EventList({
  events,
  emptyText = "Nothing scheduled.",
  showAudience = false,
  actions,
}: {
  events: SchoolEvent[];
  emptyText?: string;
  showAudience?: boolean;
  actions?: (event: SchoolEvent) => ReactNode;
}) {
  if (events.length === 0) {
    return <p className="py-6 text-center text-sm text-muted-foreground">{emptyText}</p>;
  }
  return (
    <ul className="space-y-2.5">
      {events.map((e) => {
        const meta = categoryMeta(e.category);
        const start = parseISO(e.startDate);
        return (
          <li key={e.id} className="flex items-start gap-3.5 rounded-2xl border-2 border-outline bg-card p-3 transition-transform hover:-rotate-[0.5deg] hover:bg-sun/10">
            <div className={cn("flex w-14 shrink-0 flex-col items-center rounded-xl border-2 border-outline py-1.5 shadow-pop-sm", meta.solid)}>
              <span className="text-[10px] font-bold uppercase tracking-wide">
                {start.toLocaleDateString("en-GB", { timeZone: "UTC", month: "short" })}
              </span>
              <span className="font-display text-xl font-bold leading-none">{start.getUTCDate()}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-[17px] font-semibold leading-snug">{e.title}</p>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                <span>{formatEventRange(e.startDate, e.endDate)}</span>
                <span className="inline-flex items-center gap-1">
                  <span className={cn("h-2.5 w-2.5 rounded-full border-[1.5px] border-outline", meta.dot)} />
                  {meta.label}
                </span>
                {showAudience && (
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3 w-3" /> {audienceLabel(e.audience)}
                  </span>
                )}
              </p>
              {e.description && <p className="mt-1 text-sm text-muted-foreground">{e.description}</p>}
            </div>
            {actions && <div className="shrink-0">{actions(e)}</div>}
          </li>
        );
      })}
    </ul>
  );
}

/** Dashboard card: the next few events, linking to the full calendar. */
export function UpcomingEventsCard({ events, calendarHref }: { events: SchoolEvent[]; calendarHref: string }) {
  return (
    <section className="rounded-[1.75rem] border-[2.5px] border-outline bg-card p-5 shadow-pop">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 font-display text-xl font-semibold">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-outline bg-coral text-coral-foreground shadow-pop-sm">
            <CalendarHeart className="h-4 w-4" />
          </span>
          Coming up
        </h2>
        <Link href={calendarHref} className="text-sm font-semibold text-primary hover:underline">
          Full calendar
        </Link>
      </div>
      <EventList events={events} emptyText="No upcoming events." />
    </section>
  );
}
