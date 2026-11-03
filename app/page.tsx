import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BookOpenCheck,
  CalendarClock,
  ClipboardCheck,
  GraduationCap,
  ShieldCheck,
  UsersRound,
  Wallet,
} from "lucide-react";
import { getOptionalUser } from "@/lib/supabase/auth";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

const features = [
  {
    icon: ClipboardCheck,
    title: "Attendance",
    body: "Teachers mark a whole class in one pass. Rates roll up per class, and parents see absences the same day.",
  },
  {
    icon: BookOpenCheck,
    title: "Results & grading",
    body: "Enter scores once. Grades, averages and term summaries are calculated for you — no spreadsheets.",
  },
  {
    icon: Wallet,
    title: "Fees & Paystack",
    body: "Issue invoices per student, accept card and transfer payments, and watch them reconcile automatically.",
  },
  {
    icon: CalendarClock,
    title: "Timetables",
    body: "Build the weekly schedule per class. Teachers and students always see the current version.",
  },
  {
    icon: UsersRound,
    title: "Parent portal",
    body: "Parents follow attendance, results and fees for each child from their own phone.",
  },
  {
    icon: ShieldCheck,
    title: "Role-based access",
    body: "Admins, teachers, students and parents each see exactly what they need — and nothing they shouldn't.",
  },
];

const roles = [
  { name: "Admins", line: "Run the whole school", items: ["Students, teachers & classes", "Fee invoices & exports", "Timetables & user roles"] },
  { name: "Teachers", line: "Teach, not paperwork", items: ["One-tap attendance", "Score entry & grading", "Personal timetable"] },
  { name: "Students", line: "Know where you stand", items: ["Results by subject", "Attendance history", "Fees & online payment"] },
  { name: "Parents", line: "Stay in the loop", items: ["Your child's progress", "Absence visibility", "Pay fees securely"] },
];

export default async function HomePage() {
  const user = await getOptionalUser();
  if (user) redirect(`/${user.role}`);

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-transparent bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5">
          <Logo />
          <nav className="ml-6 hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#features" className="transition-colors hover:text-foreground">Features</a>
            <a href="#roles" className="transition-colors hover:text-foreground">Who it&apos;s for</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/login"
              className="hidden px-3 text-sm text-muted-foreground transition-colors hover:text-foreground sm:block"
            >
              Sign in
            </Link>
            <Button asChild size="sm" className="h-9 px-4">
              <Link href="/signup">Get started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative">
        <div className="bg-dots absolute inset-x-0 top-0 h-[520px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-20 md:pt-28">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Built for primary &amp; secondary schools
            </span>
            <h1 className="mt-7 font-display text-[2.6rem] leading-[1.05] sm:text-6xl md:text-[4.25rem]">
              School management
              <br />
              you can <span className="text-primary">trust.</span>
            </h1>
            <p className="mx-auto mt-7 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
              Attendance, results, fees and timetables in one place — so your staff spend their
              time teaching, and parents always know where things stand.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/signup">
                  Create your account <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
                <Link href="/login">Sign in</Link>
              </Button>
            </div>
          </div>

          <ProductPreview />
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-20 border-t">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <div className="grid gap-6 md:grid-cols-[1fr_1.4fr] md:items-end">
            <div>
              <p className="eyebrow">Features</p>
              <h2 className="mt-3 font-display text-4xl leading-[1.1] md:text-5xl">
                Everything a term <span className="text-primary">needs.</span>
              </h2>
            </div>
            <p className="text-muted-foreground md:pb-2">
              Six tools that usually live in six different places — notebooks, spreadsheets, bank
              alerts and WhatsApp groups — brought together and kept in sync.
            </p>
          </div>

          <div className="mt-14 grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="bg-card p-7">
                  <Icon className="h-5 w-5 text-primary" />
                  <h3 className="mt-5 font-medium">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Roles */}
      <section id="roles" className="scroll-mt-20 border-t bg-card/50">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <p className="eyebrow">Who it&apos;s for</p>
          <h2 className="mt-3 max-w-2xl font-display text-4xl leading-[1.1] md:text-5xl">
            One login, four <span className="text-primary">points of view.</span>
          </h2>
          <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {roles.map((r, i) => (
              <div key={r.name} className="border-t border-foreground/80 pt-5">
                <p className="font-mono text-xs text-muted-foreground">0{i + 1}</p>
                <h3 className="mt-3 font-display text-2xl">{r.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{r.line}</p>
                <ul className="mt-5 space-y-2.5 text-sm">
                  {r.items.map((it) => (
                    <li key={it} className="flex items-start gap-2.5">
                      <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-primary" />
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
      <section className="px-3 pb-3">
        <div className="bg-ink relative mx-auto max-w-[1400px] overflow-hidden rounded-2xl px-6 py-24 text-center">
          <div className="absolute inset-0 opacity-60 [background-image:radial-gradient(hsl(var(--ink-foreground)/0.08)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
          <div className="relative">
            <h2 className="mx-auto max-w-3xl font-display text-4xl leading-[1.1] md:text-6xl">
              Bring your whole school
              <br />
              <span className="text-sky-300">onto one platform.</span>
            </h2>
            <p className="mx-auto mt-6 max-w-md text-[hsl(var(--ink-foreground)/0.65)]">
              Set up takes minutes. Invite your teachers, add your classes, and you&apos;re running.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" className="w-full bg-white text-[hsl(var(--ink))] hover:bg-white/90 sm:w-auto">
                <Link href="/signup">
                  Get started free <ArrowRight />
                </Link>
              </Button>
              <Link href="/login" className="px-4 text-sm text-[hsl(var(--ink-foreground)/0.7)] hover:text-[hsl(var(--ink-foreground))]">
                I already have an account
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-10 text-xs text-muted-foreground sm:flex-row">
        <Logo />
        <p>© {new Date().getFullYear()} Scholaris. Built for modern schools.</p>
      </footer>
    </div>
  );
}

/** Static, decorative mock of the admin dashboard. */
function ProductPreview() {
  const bars = [
    { c: "JSS 1A", v: 96 },
    { c: "JSS 2B", v: 91 },
    { c: "SS 1A", v: 84 },
    { c: "SS 2C", v: 78 },
  ];
  const rows = [
    { n: "Chidinma Eze", d: "First term tuition", a: "₦85,000", s: "Paid" },
    { n: "Tunde Bakare", d: "First term tuition", a: "₦85,000", s: "Pending" },
    { n: "Amaka Obi", d: "Lab & materials", a: "₦12,500", s: "Paid" },
  ];
  return (
    <div className="relative mx-auto mt-20 max-w-5xl" aria-hidden="true">
      <div className="absolute -inset-x-10 -bottom-10 top-10 rounded-[2rem] bg-primary/10 blur-3xl" />
      <div className="relative overflow-hidden rounded-xl border bg-background shadow-[0_30px_80px_-20px_hsl(var(--foreground)/0.25)]">
        <div className="flex h-10 items-center gap-1.5 border-b bg-card px-4">
          <span className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
          <span className="ml-4 rounded bg-muted px-3 py-0.5 font-mono text-[10px] text-muted-foreground">
            scholaris.app/admin
          </span>
        </div>
        <div className="grid md:grid-cols-[180px_1fr]">
          <div className="hidden space-y-1 border-r p-4 text-xs md:block">
            {["Overview", "Students", "Teachers", "Classes", "Fees", "Timetable"].map((l, i) => (
              <div
                key={l}
                className={
                  i === 0
                    ? "rounded-md bg-card px-2.5 py-1.5 font-medium shadow-[0_0_0_1px_hsl(var(--border))]"
                    : "px-2.5 py-1.5 text-muted-foreground"
                }
              >
                {l}
              </div>
            ))}
          </div>
          <div className="space-y-5 p-5 text-left md:p-7">
            <p className="font-display text-xl">School overview</p>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                { l: "Students", v: "1,248", icon: GraduationCap },
                { l: "Teachers", v: "64", icon: UsersRound },
                { l: "Attendance", v: "92%", icon: ClipboardCheck },
                { l: "Collected", v: "₦41.2m", icon: Wallet },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <div key={s.l} className="rounded-lg border bg-card p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="eyebrow !text-[9px]">{s.l}</span>
                      <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                    <p className="mt-3 font-display text-xl leading-none">{s.v}</p>
                  </div>
                );
              })}
            </div>
            <div className="grid gap-3 lg:grid-cols-[1fr_1.3fr]">
              <div className="space-y-3 rounded-lg border bg-card p-4">
                <p className="text-xs font-medium">Attendance by class</p>
                {bars.map((b) => (
                  <div key={b.c} className="space-y-1">
                    <div className="flex justify-between text-[10px] text-muted-foreground">
                      <span>{b.c}</span>
                      <span className="font-mono">{b.v}%</span>
                    </div>
                    <div className="h-1 rounded-full bg-muted">
                      <div
                        className={b.v >= 85 ? "h-1 rounded-full bg-emerald-500" : "h-1 rounded-full bg-primary"}
                        style={{ width: `${b.v}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="rounded-lg border bg-card p-4">
                <p className="text-xs font-medium">Recent fee activity</p>
                <div className="mt-2 divide-y">
                  {rows.map((r) => (
                    <div key={r.n} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium">{r.n}</p>
                        <p className="truncate text-[10px] text-muted-foreground">{r.d}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium">{r.a}</span>
                        <span
                          className={
                            r.s === "Paid"
                              ? "rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                              : "rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-600"
                          }
                        >
                          {r.s}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
