import { PageHeader } from "@/components/ui/page-header";
import { AddEventDialog, EventActions } from "@/components/admin/event-dialogs";
import { listEvents } from "@/lib/supabase/queries";
import { EventList } from "./event-list";
import { MonthCalendar, monthGridRange, parseMonth } from "./month-calendar";

/** Month grid + the month's events. Admins also get add/edit/delete. */
export async function CalendarPage({
  month,
  basePath,
  manage = false,
}: {
  month?: string;
  basePath: string;
  manage?: boolean;
}) {
  const { year, monthIndex } = parseMonth(month);
  const { from, to } = monthGridRange(year, monthIndex);
  const events = await listEvents({ from, to });

  const monthStart = `${year}-${String(monthIndex + 1).padStart(2, "0")}-01`;
  const monthEnd = new Date(Date.UTC(year, monthIndex + 1, 0)).toISOString().slice(0, 10);
  const thisMonth = events.filter((e) => e.endDate >= monthStart && e.startDate <= monthEnd);

  return (
    <>
      <PageHeader
        title="School calendar"
        description={
          manage
            ? "Plan exams, holidays, meetings and activities. Each event shows to the people you choose."
            : "Exams, holidays, meetings and activities for the school."
        }
        actions={manage ? <AddEventDialog /> : undefined}
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <MonthCalendar events={events} year={year} monthIndex={monthIndex} basePath={basePath} />
        <section className="rounded-[1.75rem] border-[2.5px] border-outline bg-card p-5 shadow-pop">
          <h2 className="mb-4 font-display text-xl font-semibold">This month</h2>
          <EventList
            events={thisMonth}
            emptyText="No events this month."
            showAudience={manage}
            actions={manage ? (e) => <EventActions event={e} /> : undefined}
          />
        </section>
      </div>
    </>
  );
}
