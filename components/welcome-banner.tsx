import type { ReactNode } from "react";
import { CalendarRange } from "lucide-react";
import { Cloud, Mascot, Star, Sun } from "@/components/cartoon/art";
import type { Term } from "@/lib/types";

// The school runs on Lagos time (₦ / en-NG elsewhere), whatever region the server is in.
const SCHOOL_TZ = "Africa/Lagos";

function greeting() {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: SCHOOL_TZ }).format(new Date())
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

/** Dashboard hero: a cartoon sky with Ollie waving hello. */
export function WelcomeBanner({
  name,
  subtitle,
  term,
  actions,
}: {
  name: string;
  subtitle?: string;
  term: Term | null;
  actions?: ReactNode;
}) {
  const today = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: SCHOOL_TZ,
  }).format(new Date());

  return (
    <section className="relative overflow-hidden rounded-[2rem] border-[3px] border-outline bg-gradient-to-b from-sky to-secondary p-6 text-sky-foreground shadow-pop-lg md:p-8">
      {/* Sky decorations */}
      <Sun className="absolute -right-6 -top-6 h-28 w-28 md:right-56 md:top-3 md:h-24 md:w-24" />
      <Cloud className="absolute left-[38%] top-3 hidden h-12 w-24 motion-safe:animate-drift md:block" />
      <Cloud className="absolute -left-6 bottom-2 h-14 w-28 opacity-90 motion-safe:animate-drift-slow" />
      <Star className="absolute right-[44%] top-[58%] hidden h-7 w-7 motion-safe:animate-wiggle md:block" color="coral" />
      {/* grassy hill */}
      <svg aria-hidden viewBox="0 0 400 80" preserveAspectRatio="none" className="absolute -bottom-1 right-0 h-20 w-[22rem]">
        <path d="M0 80 C 80 10, 220 0, 400 30 L 400 80 Z" fill="hsl(var(--leaf))" stroke="hsl(var(--outline))" strokeWidth="4" />
      </svg>
      <Mascot wave className="absolute bottom-3 right-6 hidden h-40 w-36 motion-safe:animate-float md:block" />

      <div className="relative max-w-xl space-y-3 md:pr-48">
        <p className="inline-block rounded-full border-2 border-outline bg-card px-3 py-1 text-xs font-extrabold text-foreground shadow-pop-sm">
          📅 {today}
        </p>
        <h1 className="font-display text-[2rem] font-bold leading-[1.1] md:text-[2.6rem]">
          {greeting()}, <span className="squiggle">{name.split(" ")[0]}</span>!
        </h1>
        {subtitle && <p className="text-base font-semibold opacity-85">{subtitle}</p>}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {term && (
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-outline bg-sun px-3 py-1.5 font-display text-sm font-semibold text-sun-foreground shadow-pop-sm">
              <CalendarRange className="h-4 w-4" />
              {term.name} · {term.sessionName}
            </span>
          )}
          {actions}
        </div>
      </div>
    </section>
  );
}
