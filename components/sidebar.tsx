"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { navByRole } from "./nav-config";
import { Logo } from "./logo";
import { Mascot } from "./cartoon/art";
import type { Role, Term } from "@/lib/types";

/** Each menu item gets its own crayon colour, cycling through the palette. */
export const NAV_CHIPS = [
  "bg-primary text-primary-foreground",
  "bg-coral text-coral-foreground",
  "bg-leaf text-leaf-foreground",
  "bg-grape text-grape-foreground",
  "bg-sun text-sun-foreground",
  "bg-sky text-sky-foreground",
  "bg-bubblegum text-bubblegum-foreground",
];

export function isNavActive(pathname: string, href: string, role: Role) {
  return pathname === href || (href !== `/${role}` && pathname.startsWith(`${href}/`));
}

export function Sidebar({ role, currentTerm }: { role: Role; currentTerm: Term | null }) {
  const pathname = usePathname();
  const items = navByRole[role];

  return (
    <aside className="sticky top-0 hidden h-screen w-[17rem] shrink-0 border-r-[2.5px] border-outline bg-card md:flex md:flex-col">
      <div className="flex h-[4.75rem] items-center border-b-[2.5px] border-dashed border-border px-5">
        <Logo href={`/${role}`} subtitle={`${role} portal`} />
      </div>
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3.5 py-4">
        {items.map((item, i) => {
          const active = isNavActive(pathname, item.href, role);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-2xl border-[2.5px] px-2.5 py-2 font-display text-[15px] font-medium transition-all duration-150",
                active
                  ? "border-outline bg-sun text-sun-foreground shadow-pop-sm"
                  : "border-transparent text-foreground/80 hover:translate-x-1 hover:bg-accent hover:text-foreground"
              )}
            >
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-outline transition-transform group-hover:-rotate-12 group-hover:scale-110",
                  NAV_CHIPS[i % NAV_CHIPS.length]
                )}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={2.4} />
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="px-3.5 pb-4">
        <CurrentTermCard term={currentTerm} role={role} />
      </div>
    </aside>
  );
}

/** Ollie holding up the current term. */
export function CurrentTermCard({ term, role }: { term: Term | null; role: Role }) {
  const body = (
    <div className="relative mt-10 rounded-3xl border-[2.5px] border-outline bg-sky p-4 pt-5 text-sky-foreground shadow-pop-sm">
      <Mascot className="absolute -top-12 right-2 h-16 w-16 motion-safe:animate-float" />
      <p className="text-[11px] font-extrabold uppercase tracking-wider opacity-75">Current term</p>
      <p className="mt-0.5 font-display text-lg font-semibold leading-snug">{term ? term.name : "Not set yet"}</p>
      <p className="text-xs font-bold opacity-80">
        {term ? term.sessionName : role === "admin" ? "Tap to set one up" : "Ask the admin to set one"}
      </p>
    </div>
  );
  return role === "admin" ? (
    <Link href="/admin/sessions" className="block transition-transform hover:-rotate-1">
      {body}
    </Link>
  ) : (
    body
  );
}
