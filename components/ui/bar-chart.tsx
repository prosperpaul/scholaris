import { cn } from "@/lib/utils";

interface BarChartProps {
  data: { label: string; value: number; tone?: "primary" | "success" | "warning" | "destructive" }[];
  max?: number;
  className?: string;
  /** Format the numeric value shown inside each bar (e.g. currency, percent). */
  formatValue?: (v: number) => string;
}

const toneClasses = {
  primary: "bg-primary",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  destructive: "bg-destructive",
} as const;

/**
 * Lightweight CSS-only horizontal bar chart. No charting library.
 */
export function BarChart({ data, max, className, formatValue }: BarChartProps) {
  const peak = max ?? Math.max(1, ...data.map((d) => d.value));
  return (
    <div className={cn("space-y-2", className)}>
      {data.map((d) => {
        const pct = Math.min(100, Math.max(0, (d.value / peak) * 100));
        const tone = d.tone ?? "primary";
        return (
          <div key={d.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">{d.label}</span>
              <span className="font-mono text-foreground">
                {formatValue ? formatValue(d.value) : d.value}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={cn("h-full rounded-full transition-all", toneClasses[tone])}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
      {data.length === 0 && (
        <p className="text-xs text-muted-foreground">No data to chart yet.</p>
      )}
    </div>
  );
}
