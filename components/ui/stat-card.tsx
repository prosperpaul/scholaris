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
  default: "bg-primary/10 text-primary",
  success: "bg-emerald-500/10 text-emerald-600",
  warning: "bg-amber-500/10 text-amber-600",
  destructive: "bg-destructive/10 text-destructive",
};

export function StatCard({ label, value, delta, icon, tone = "default", className }: StatCardProps) {
  return (
    <Card className={className}>
      <CardContent className="flex items-start justify-between p-5">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold tracking-tight">{value}</p>
          {delta ? <p className="text-xs text-muted-foreground">{delta}</p> : null}
        </div>
        {icon ? (
          <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", toneClasses[tone])}>
            {icon}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
