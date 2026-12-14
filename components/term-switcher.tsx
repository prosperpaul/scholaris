"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { CalendarRange, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Term } from "@/lib/types";

const ALL_TERMS = "all";

/** Dropdown that switches the page's `?term=` filter, keeping other params. */
export function TermSwitcher({
  terms,
  value,
  allowAll = true,
  className,
}: {
  terms: Term[];
  value: string;
  allowAll?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  if (terms.length === 0) return null;

  const groups = new Map<string, Term[]>();
  for (const t of terms) groups.set(t.sessionName, [...(groups.get(t.sessionName) ?? []), t]);

  const onChange = (next: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("term", next);
    startTransition(() => router.push(`${pathname}?${params.toString()}`));
  };

  return (
    <label
      className={cn(
        "relative inline-flex h-10 items-center gap-2 rounded-full border border-input bg-card pl-3.5 pr-3 text-sm shadow-sm transition-opacity",
        "focus-within:border-primary focus-within:ring-[3px] focus-within:ring-primary/15",
        pending && "opacity-60",
        className
      )}
    >
      <CalendarRange className="h-4 w-4 shrink-0 text-primary" />
      <span className="sr-only">Term</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-full max-w-[15rem] cursor-pointer appearance-none truncate bg-transparent pr-5 font-semibold focus:outline-none"
      >
        {Array.from(groups.entries()).map(([session, list]) => (
          <optgroup key={session} label={session}>
            {list.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} · {t.sessionName}
                {t.isCurrent ? " (current)" : ""}
              </option>
            ))}
          </optgroup>
        ))}
        {allowAll && <option value={ALL_TERMS}>All terms</option>}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4 text-muted-foreground" />
    </label>
  );
}
