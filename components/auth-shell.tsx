import * as React from "react";
import { Logo } from "./logo";

const highlights = [
  { k: "Attendance", v: "Marked in seconds, visible to parents the same day." },
  { k: "Results", v: "Scores in, grades out — report cards without the spreadsheets." },
  { k: "Fees", v: "Invoices and Paystack payments, reconciled automatically." },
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

      <aside className="bg-ink relative m-3 hidden overflow-hidden rounded-2xl p-12 dark:border lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 opacity-60 [background-image:radial-gradient(hsl(var(--ink-foreground)/0.08)_1px,transparent_1px)] [background-size:22px_22px]" />
        <p className="relative text-[11px] font-medium uppercase tracking-[0.14em] text-[hsl(var(--ink-foreground)/0.55)]">
          Trusted school management
        </p>

        <div className="relative">
          <p className="font-display text-[2.75rem] leading-[1.1]">
            Every class, every child,
            <br />
            <span className="text-sky-300">one trusted place.</span>
          </p>
          <dl className="mt-12 grid gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10">
            {highlights.map((h) => (
              <div key={h.k} className="grid grid-cols-[110px_1fr] gap-4 bg-[hsl(var(--ink))] px-5 py-4">
                <dt className="text-sm font-medium">{h.k}</dt>
                <dd className="text-sm text-[hsl(var(--ink-foreground)/0.6)]">{h.v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="relative text-xs text-[hsl(var(--ink-foreground)/0.45)]">
          For admins, teachers, students and parents.
        </p>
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
    error: "border-destructive/25 bg-destructive/[0.06] text-destructive",
    info: "border-primary/25 bg-primary/[0.06] text-primary",
    success: "border-primary/25 bg-primary/[0.06] text-primary",
  }[tone];
  return <div className={`mb-6 rounded-md border px-3.5 py-3 text-[13px] ${styles}`}>{children}</div>;
}
