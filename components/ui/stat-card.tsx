import * as React from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "./card";

interface StatCardProps {
  label: string;
  value: string | number;
  delta?: string;
  icon?: React.ReactNode;
  tone?: "default" | "success" | "warning" | "destructive";
  className?: string;
}

const toneClasses: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "text-primary",
  success: "text-emerald-600 dark:text-emerald-400",
  warning: "text-amber-600 dark:text-amber-400",
  destructive: "text-destructive",
};

const dotClasses: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "bg-muted-foreground/40",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  destructive: "bg-destructive",
};

export function StatCard({ label, value, delta, icon, tone = "default", className }: StatCardProps) {
  return (
    <Card className={className}>
      <CardContent className="space-y-4 p-5">
        <div className="flex items-center justify-between">
          <p className="eyebrow">{label}</p>
          {icon ? (
            <div className={cn("[&_svg]:h-4 [&_svg]:w-4", toneClasses[tone])}>{icon}</div>
          ) : null}
        </div>
        <p className="font-display text-[1.85rem] leading-none tabular-nums">{value}</p>
        {delta ? (
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className={cn("h-1.5 w-1.5 rounded-full", dotClasses[tone])} />
            {delta}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
