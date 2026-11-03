"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { navByRole } from "./nav-config";
import { Logo } from "./logo";
import type { Role } from "@/lib/types";

/**
 * Unique mobile nav:
 *  - Animated 3-line "burger" button that morphs into an X
 *  - Slide-out drawer from the left with the brand header
 *  - Drawer + backdrop are portalled to <body> so they escape the topbar's
 *    sticky stacking context (otherwise they'd render behind page content)
 *  - Locks body scroll while open
 *  - Closes on backdrop click / route change / Escape
 */
export function MobileNav({ role }: { role: Role }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const items = navByRole[role];

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close on route change.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock body scroll while drawer is open.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open]);

  const drawer = (
    <>
      {/* Backdrop */}
      <div
        onClick={() => setOpen(false)}
        aria-hidden="true"
        className={cn(
          "fixed inset-0 z-[60] bg-foreground/40 backdrop-blur-sm transition-opacity duration-300 md:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      />

      {/* Drawer */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-[70] flex w-72 max-w-[85vw] flex-col border-r bg-background shadow-2xl transition-transform duration-300 ease-out md:hidden",
          open ? "translate-x-0" : "-translate-x-full"
        )}
        aria-hidden={!open}
      >
        <div className="flex h-16 items-center border-b px-5">
          <Logo href={`/${role}`} subtitle={`${role} workspace`} />
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {items.map((item, i) => {
            const active =
              pathname === item.href ||
              (item.href !== `/${role}` && pathname.startsWith(`${item.href}/`));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                style={open ? { animationDelay: `${i * 35}ms` } : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-card text-foreground shadow-[0_0_0_1px_hsl(var(--border))]"
                    : "text-foreground/75 hover:bg-accent hover:text-foreground",
                  open && "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-left-2"
                )}
              >
                <Icon className={cn("h-4 w-4", active ? "text-primary" : "text-muted-foreground")} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t p-4 text-[11px] text-muted-foreground">
          Tap outside to close
        </div>
      </aside>
    </>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        className="relative flex h-9 w-9 items-center justify-center rounded-md text-foreground transition-colors hover:bg-accent md:hidden"
      >
        <span className="relative block h-3.5 w-5">
          <span
            className={cn(
              "absolute left-0 top-0 h-0.5 w-5 rounded-full bg-current transition-all duration-300",
              open ? "top-1/2 -translate-y-1/2 rotate-45" : ""
            )}
          />
          <span
            className={cn(
              "absolute left-0 top-1/2 h-0.5 w-5 -translate-y-1/2 rounded-full bg-current transition-all duration-200",
              open ? "scale-x-0 opacity-0" : "opacity-100"
            )}
          />
          <span
            className={cn(
              "absolute bottom-0 left-0 h-0.5 rounded-full bg-current transition-all duration-300",
              open ? "top-1/2 w-5 -translate-y-1/2 -rotate-45" : "w-3.5"
            )}
          />
        </span>
      </button>
      {mounted && createPortal(drawer, document.body)}
    </>
  );
}
