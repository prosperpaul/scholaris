import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BookOpenCheck,
  CalendarDays,
  CalendarRange,
  CalendarClock,
  ClipboardCheck,
  Heart,
  ShieldCheck,
  Sparkles,
  UsersRound,
  Wallet,
} from "lucide-react";
import { getOptionalUser } from "@/lib/supabase/auth";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Books, Cloud, Mascot, Pencil, Rainbow, Rocket, Star, Sun, WaveEdge } from "@/components/cartoon/art";
import { cn } from "@/lib/utils";

const features = [
  { icon: ClipboardCheck, title: "Attendance", body: "Mark a whole class in one tap. Parents see absences the same day.", color: "bg-leaf text-leaf-foreground" },
  { icon: BookOpenCheck, title: "Results & grades", body: "Type scores once — grades and averages are worked out for you.", color: "bg-primary text-primary-foreground" },
  { icon: Wallet, title: "Fees & Paystack", body: "Send invoices and get paid by card or transfer. Receipts update by themselves.", color: "bg-sun text-sun-foreground" },
  { icon: CalendarClock, title: "Timetables", body: "Every class's week at a glance, always up to date.", color: "bg-grape text-grape-foreground" },
  { icon: CalendarDays, title: "School calendar", body: "Exams, holidays, sports day and PTA meetings — for exactly who needs them.", color: "bg-coral text-coral-foreground" },
  { icon: CalendarRange, title: "Sessions & terms", body: "First, second and third term, filed neatly — look back at any term anytime.", color: "bg-sky text-sky-foreground" },
  { icon: UsersRound, title: "Parent portal", body: "Parents follow progress, attendance and fees from their phone.", color: "bg-bubblegum text-bubblegum-foreground" },
  { icon: ShieldCheck, title: "Safe & private", body: "Admins, teachers, pupils and parents each see only what's theirs.", color: "bg-leaf text-leaf-foreground" },
];

const levels = [
  {
    name: "Nursery",
    emoji: "🧸",
    line: "Little steps, big smiles",
    items: ["Daily attendance for parents", "Simple, friendly progress", "Fees without the paper chase"],
    color: "bg-bubblegum text-bubblegum-foreground",
    tilt: "md:-rotate-2",
  },
  {
    name: "Primary",
    emoji: "✏️",
    line: "Learning that feels like play",
    items: ["Term results by subject", "Class timetables", "School events everyone sees"],
    color: "bg-sun text-sun-foreground",
    tilt: "md:rotate-1",
  },
  {
    name: "Secondary",
    emoji: "🚀",
    line: "Ready for the big leagues",
    items: ["Grades & averages per term", "Exam calendars", "Pupils check their own records"],
    color: "bg-primary text-primary-foreground",
    tilt: "md:-rotate-1",
  },
];

const steps = [
  { n: 1, title: "Set up your school", body: "Add classes, subjects and your first term in a few minutes.", color: "bg-coral text-coral-foreground" },
  { n: 2, title: "Invite everyone", body: "Teachers, pupils and parents sign up and get their own portal.", color: "bg-sun text-sun-foreground" },
  { n: 3, title: "Watch it come alive", body: "Attendance, results, fees and events all in one happy place.", color: "bg-leaf text-leaf-foreground" },
];

const portals = [
  { name: "Admins", line: "Run the whole school", items: ["Pupils, teachers & classes", "Fees, sessions & calendar", "User roles"], color: "bg-grape text-grape-foreground" },
  { name: "Teachers", line: "Teach, not paperwork", items: ["One-tap attendance", "Enter scores & grades", "Your own timetable"], color: "bg-primary text-primary-foreground" },
  { name: "Pupils", line: "Know where you stand", items: ["Results by subject", "Attendance history", "Upcoming events"], color: "bg-sun text-sun-foreground" },
  { name: "Parents", line: "Stay in the loop", items: ["Your child's progress", "Pay fees online", "School calendar"], color: "bg-coral text-coral-foreground" },
];

export default async function HomePage() {
  const user = await getOptionalUser();
  if (user) redirect(`/${user.role}`);

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b-[2.5px] border-outline bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-[4.75rem] max-w-6xl items-center gap-6 px-5">
          <Logo />
          <nav className="ml-4 hidden items-center gap-1 font-display text-[15px] font-medium md:flex">
            {[
              ["#levels", "Who it's for"],
              ["#features", "Features"],
              ["#how", "How it works"],
            ].map(([href, label]) => (
              <a key={href} href={href} className="rounded-full px-3.5 py-2 transition-colors hover:bg-sun/40">
                {label}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <Link href="/login" className="hidden rounded-full px-3.5 py-2 font-display text-[15px] font-medium hover:bg-accent sm:block">
              Sign in
            </Link>
            <Button asChild size="sm" variant="coral">
              <Link href="/signup">Join free</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative bg-gradient-to-b from-sky via-secondary to-background">
        <Cloud className="absolute left-[4%] top-10 h-14 w-28 motion-safe:animate-drift" />
        <Cloud className="absolute right-[30%] top-6 hidden h-12 w-24 opacity-90 motion-safe:animate-drift-slow md:block" />
        <Cloud className="absolute bottom-28 left-[42%] hidden h-10 w-20 opacity-80 motion-safe:animate-drift lg:block" />
        <Sun className="absolute right-4 top-6 h-24 w-24 md:right-10 md:h-32 md:w-32" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-14 md:grid-cols-[1.1fr_1fr] md:pb-24 md:pt-20">
          <div className="motion-safe:animate-pop-in">
            <span className="inline-flex items-center gap-2 rounded-full border-[2.5px] border-outline bg-card px-3.5 py-1.5 text-sm font-extrabold shadow-pop-sm">
              <Sparkles className="h-4 w-4 text-coral" /> Nursery · Primary · Secondary
            </span>
            <h1 className="mt-6 font-display text-[2.9rem] font-bold leading-[1.02] sm:text-6xl md:text-[4.4rem]">
              Where school feels like <span className="squiggle text-coral">play!</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg font-semibold leading-relaxed text-foreground/75">
              Attendance, results, fees, timetables and the school calendar — wrapped in one bright,
              friendly place that teachers, pupils and parents actually enjoy using.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/signup">
                  Start your school <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/login">I have an account</Link>
              </Button>
            </div>
            <p className="mt-5 flex items-center gap-1.5 text-sm font-bold text-foreground/60">
              <Heart className="h-4 w-4 fill-coral text-coral" /> Free to start · Works on any phone
            </p>
          </div>

          <HeroScene />
        </div>
        <WaveEdge fill="hsl(var(--sun))" className="relative" />
      </section>

      {/* School levels */}
      <section id="levels" className="scroll-mt-24 bg-sun">
        <div className="mx-auto max-w-6xl px-5 pb-20 pt-10">
          <SectionTitle kicker="Made for every classroom" title="From first crayons to final exams" />
          <div className="mt-12 grid gap-7 md:grid-cols-3">
            {levels.map((l) => (
              <div
                key={l.name}
                className={cn(
                  "sticker rounded-[2rem] bg-card p-6 transition-transform duration-200 hover:rotate-0 hover:scale-[1.03]",
                  l.tilt
                )}
              >
                <div className={cn("flex h-16 w-16 items-center justify-center rounded-2xl border-[2.5px] border-outline text-3xl shadow-pop-sm", l.color)}>
                  {l.emoji}
                </div>
                <h3 className="mt-5 font-display text-3xl font-bold">{l.name}</h3>
                <p className="mt-1 font-bold text-muted-foreground">{l.line}</p>
                <ul className="mt-5 space-y-2.5">
                  {l.items.map((it) => (
                    <li key={it} className="flex items-start gap-2.5 font-semibold">
                      <Star className="mt-0.5 h-5 w-5 shrink-0" />
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative scroll-mt-24 border-t-[3px] border-outline bg-dots">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <SectionTitle kicker="Everything in one backpack" title="Eight tools, one happy school" />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  style={{ animationDelay: `${i * 60}ms` }}
                  className="group sticker sticker-hover rounded-[1.75rem] bg-card p-5 motion-safe:animate-pop-in"
                >
                  <div className={cn("flex h-14 w-14 items-center justify-center rounded-2xl border-[2.5px] border-outline shadow-pop-sm transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110", f.color)}>
                    <Icon className="h-7 w-7" strokeWidth={2.4} />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-semibold">{f.title}</h3>
                  <p className="mt-1.5 text-[15px] font-semibold leading-relaxed text-muted-foreground">{f.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-24 border-t-[3px] border-outline bg-secondary">
        <div className="relative mx-auto max-w-6xl px-5 py-20">
          <Pencil className="absolute right-6 top-10 hidden h-10 w-40 rotate-[-18deg] lg:block" />
          <SectionTitle kicker="Easy as 1, 2, 3" title="Up and running before break time" />
          <div className="relative mt-14 grid gap-10 md:grid-cols-3">
            <div aria-hidden className="absolute left-[16%] right-[16%] top-9 hidden border-t-[3px] border-dashed border-outline md:block" />
            {steps.map((s) => (
              <div key={s.n} className="relative text-center">
                <div className={cn("mx-auto flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full border-[3px] border-outline font-display text-3xl font-bold shadow-pop motion-safe:animate-float", s.color)} style={{ animationDelay: `${s.n * 400}ms` }}>
                  {s.n}
                </div>
                <h3 className="mt-5 font-display text-2xl font-semibold">{s.title}</h3>
                <p className="mx-auto mt-2 max-w-xs font-semibold text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Portals */}
      <section className="border-t-[3px] border-outline">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <SectionTitle kicker="One login, four portals" title="Everyone gets their own corner" />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {portals.map((p) => (
              <div key={p.name} className="sticker sticker-hover overflow-hidden rounded-[1.75rem] bg-card">
                <div className={cn("border-b-[2.5px] border-outline px-5 py-4", p.color)}>
                  <h3 className="font-display text-2xl font-bold">{p.name}</h3>
                  <p className="text-sm font-bold opacity-85">{p.line}</p>
                </div>
                <ul className="space-y-2 p-5">
                  {p.items.map((it) => (
                    <li key={it} className="flex items-center gap-2 font-semibold">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-outline bg-leaf text-[10px] font-black text-leaf-foreground">✓</span>
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-6">
        <div className="sticker relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-grape px-6 pb-14 pt-16 text-center text-grape-foreground">
          <Rainbow className="absolute -left-10 -top-4 h-32 w-60 opacity-90 md:h-40 md:w-72" />
          <Star className="absolute right-[12%] top-8 h-10 w-10 motion-safe:animate-wiggle" />
          <Star className="absolute bottom-10 left-[10%] h-8 w-8 motion-safe:animate-wiggle" color="coral" />
          <Rocket className="absolute -right-2 bottom-4 hidden h-36 w-28 rotate-12 motion-safe:animate-float md:block" />
          <div className="relative">
            <Mascot wave className="mx-auto h-28 w-28 motion-safe:animate-float" />
            <h2 className="mx-auto mt-4 max-w-3xl font-display text-4xl font-bold leading-[1.05] md:text-6xl">
              Let&apos;s make school <span className="text-sun">brighter</span> together!
            </h2>
            <p className="mx-auto mt-4 max-w-md text-lg font-semibold opacity-90">
              Set up takes minutes. Add your classes, invite your teachers, and you&apos;re off.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" variant="sun">
                <Link href="/signup">
                  Get started free <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/login">Sign in</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-10 text-sm font-bold text-muted-foreground sm:flex-row">
        <Logo />
        <p>© {new Date().getFullYear()} Scholaris · Made with 💛 for schools</p>
      </footer>
    </div>
  );
}

function SectionTitle({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="text-center">
      <span className="inline-block rotate-[-2deg] rounded-full border-[2.5px] border-outline bg-card px-4 py-1.5 font-display text-sm font-semibold shadow-pop-sm">
        {kicker}
      </span>
      <h2 className="mx-auto mt-5 max-w-3xl font-display text-4xl font-bold leading-[1.08] md:text-5xl">{title}</h2>
    </div>
  );
}

/** Ollie on a hill, surrounded by floating school stickers and a mini report card. */
function HeroScene() {
  return (
    <div className="relative mx-auto h-[23rem] w-full max-w-md md:h-[27rem]" aria-hidden="true">
      {/* hill */}
      <div className="absolute inset-x-4 bottom-0 h-28 rounded-t-[50%] border-[3px] border-outline bg-leaf" />
      <Mascot wave className="absolute bottom-10 left-1/2 h-60 w-56 -translate-x-1/2 motion-safe:animate-float md:h-72 md:w-64" />

      {/* floating stickers */}
      <Books className="absolute left-0 top-16 h-24 w-24 -rotate-6 motion-safe:animate-float-slow" />
      <Rocket className="absolute right-2 top-4 h-28 w-20 rotate-12 motion-safe:animate-float" />
      <Star className="absolute left-16 top-0 h-10 w-10 motion-safe:animate-wiggle" />
      <Star className="absolute bottom-36 right-0 h-8 w-8 motion-safe:animate-wiggle" color="bubblegum" />

      {/* mini report card */}
      <div className="sticker absolute -left-2 bottom-24 w-44 rotate-[-6deg] rounded-2xl bg-card p-3 motion-safe:animate-float-slow md:-left-8">
        <p className="font-display text-sm font-semibold">⭐ Report card</p>
        {[
          ["Maths", "A", "bg-leaf"],
          ["English", "A+", "bg-sun"],
          ["Science", "B+", "bg-sky"],
        ].map(([s, g, color]) => (
          <div key={s} className="mt-1.5 flex items-center justify-between text-xs font-bold">
            <span>{s}</span>
            <span className={cn("rounded-full border-2 border-outline px-2 text-[11px] font-black", color)}>{g}</span>
          </div>
        ))}
      </div>

      {/* attendance bubble */}
      <div className="sticker absolute -right-1 bottom-32 rotate-[5deg] rounded-2xl bg-coral px-3 py-2 text-coral-foreground motion-safe:animate-float md:-right-6">
        <p className="font-display text-2xl font-bold leading-none">98%</p>
        <p className="text-[11px] font-extrabold">present this week!</p>
      </div>
    </div>
  );
}
