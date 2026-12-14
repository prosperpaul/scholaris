import { CalendarPage } from "@/components/events/calendar-page";

export default async function AdminCalendarPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const { month } = await searchParams;
  return <CalendarPage month={month} basePath="/admin/calendar" manage />;
}
