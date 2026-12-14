import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Term } from "@/lib/types";

/** A styled native <select> — accessible and works without client JS. */
export const NativeSelect = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <div className="relative">
      <select
        ref={ref}
        className={cn(
          "flex h-11 w-full appearance-none rounded-2xl border-[2.5px] border-outline bg-card px-4 pr-10 text-sm font-semibold transition-colors",
          "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sun/70",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  )
);
NativeSelect.displayName = "NativeSelect";

/** Term picker grouped by session, e.g. "2026/2027 › First Term (current)". */
export function TermSelect({
  terms,
  ...props
}: { terms: Term[] } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  const groups = new Map<string, Term[]>();
  for (const t of terms) groups.set(t.sessionName, [...(groups.get(t.sessionName) ?? []), t]);
  return (
    <NativeSelect {...props}>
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
    </NativeSelect>
  );
}
