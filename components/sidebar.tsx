"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { navByRole } from "./nav-config";
import { Logo } from "./logo";
import type { Role } from "@/lib/types";

export function Sidebar({ role }: { role: Role }) {
  const pathname = usePathname();
  const items = navByRole[role];

  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r bg-background md:flex md:flex-col">
      <div className="flex h-16 items-center px-5">
        <Logo href={`/${role}`} subtitle={`${role} workspace`} />
      </div>
      <nav className="flex-1 space-y-px overflow-y-auto px-3 py-4">
        <p className="eyebrow px-3 pb-2">Menu</p>
        {items.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== `/${role}` && pathname.startsWith(`${item.href}/`));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-card font-medium text-foreground shadow-[0_0_0_1px_hsl(var(--border)),0_1px_2px_hsl(var(--foreground)/0.04)]"
                  : "text-muted-foreground hover:bg-accent/70 hover:text-foreground"
              )}
            >
              {active && (
                <span className="absolute -left-3 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-primary" />
              )}
              <Icon className={cn("h-4 w-4", active ? "text-primary" : "")} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t px-5 py-4 text-[11px] text-muted-foreground">
        Scholaris · v1.0
      </div>
    </aside>
  );
}
