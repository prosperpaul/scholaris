import * as React from "react";
import { Logo } from "./logo";
import { Cloud, Mascot, Star, Sun } from "./cartoon/art";

const highlights = [
  { k: "Attendance", v: "Marked in seconds, visible to parents the same day.", color: "bg-leaf" },
  { k: "Results", v: "Scores in, grades out — report cards without the spreadsheets.", color: "bg-sun" },
  { k: "Fees", v: "Invoices and Paystack payments, reconciled automatically.", color: "bg-coral" },
];

export function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-6 py-8 sm:px-10">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-[380px]">
            <h1 className="font-display text-[2rem] leading-[1.15]">{title}</h1>
            {description ? (
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{description}</p>
            ) : null}
            <div className="mt-8">{children}</div>
            {footer ? <div className="mt-8 text-sm text-muted-foreground">{footer}</div> : null}
          </div>
        </div>
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Scholaris</p>
      </div>

      <aside className="sticker relative m-4 hidden overflow-hidden rounded-[2.25rem] bg-gradient-to-b from-sky via-secondary to-sun/60 p-10 lg:flex lg:flex-col lg:justify-between">
        <Sun className="absolute right-6 top-6 h-24 w-24" />
        <Cloud className="absolute left-6 top-10 h-12 w-24 motion-safe:animate-drift" />
        <Cloud className="absolute right-32 top-36 h-10 w-20 opacity-90 motion-safe:animate-drift-slow" />
        <Star className="absolute left-[45%] top-8 h-8 w-8 motion-safe:animate-wiggle" />

        <span className="relative w-fit rounded-full border-[2.5px] border-outline bg-card px-3.5 py-1.5 font-display text-sm font-semibold shadow-pop-sm">
          ✨ Nursery · Primary · Secondary
        </span>

        <div className="relative mt-24">
          <p className="font-display text-[2.6rem] font-bold leading-[1.05]">
            Every class, every child,
            <br />
            <span className="squiggle text-coral">one happy place.</span>
          </p>
          <div className="mt-8 grid gap-3">
            {highlights.map((h) => (
              <div key={h.k} className="sticker flex items-start gap-3 rounded-2xl bg-card px-4 py-3">
                <span className={`mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 border-outline ${h.color}`} />
                <div>
                  <p className="font-display font-semibold">{h.k}</p>
                  <p className="text-sm font-semibold text-muted-foreground">{h.v}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mt-8 flex items-end justify-between">
          <p className="max-w-[12rem] font-display font-semibold">Hi! I&apos;m Ollie — welcome back 👋</p>
          <Mascot wave className="h-32 w-28 motion-safe:animate-float" />
        </div>
      </aside>
    </div>
  );
}

export function FormAlert({
  tone = "error",
  children,
}: {
  tone?: "error" | "info" | "success";
  children: React.ReactNode;
}) {
  const styles = {
    error: "bg-coral/20",
    info: "bg-sky/40",
    success: "bg-leaf/25",
  }[tone];
  return (
    <div className={`mb-6 rounded-2xl border-[2.5px] border-outline px-4 py-3 text-sm font-bold shadow-pop-sm ${styles}`}>
      {children}
    </div>
  );
}
