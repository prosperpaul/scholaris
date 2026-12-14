import * as React from "react";
import { cn } from "@/lib/utils";

type Tone = "default" | "success" | "warning" | "destructive" | "coral" | "grape" | "sky";

interface StatCardProps {
  label: string;
  value: string | number;
  delta?: string;
  icon?: React.ReactNode;
  tone?: Tone;
  className?: string;
}

/** A bright sticker: solid crayon colour, chunky outline, icon in a white bubble. */
const tones: Record<Tone, string> = {
  default: "bg-primary text-primary-foreground",
  success: "bg-leaf text-leaf-foreground",
  warning: "bg-sun text-sun-foreground",
  destructive: "bg-coral text-coral-foreground",
  coral: "bg-bubblegum text-bubblegum-foreground",
  grape: "bg-grape text-grape-foreground",
  sky: "bg-sky text-sky-foreground",
};

export function StatCard({ label, value, delta, icon, tone = "default", className }: StatCardProps) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-[1.75rem] border-[2.5px] border-outline p-5 shadow-pop transition-transform duration-200 hover:-rotate-1 hover:scale-[1.02] motion-safe:animate-pop-in",
        tones[tone],
        className
      )}
    >
      {/* playful polka-dot corner */}
      <span
        aria-hidden
        className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/20 [background-image:radial-gradient(rgba(255,255,255,.45)_2px,transparent_2px)] [background-size:10px_10px]"
      />
      <div className="relative flex items-start justify-between gap-3">
        <p className="font-display text-[15px] font-semibold opacity-90">{label}</p>
        {icon ? (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-[2.5px] border-outline bg-white text-outline shadow-pop-sm transition-transform group-hover:rotate-12 [&_svg]:h-5 [&_svg]:w-5">
            {icon}
          </div>
        ) : null}
      </div>
      <p className="relative mt-2 font-display text-[2.2rem] font-bold leading-none tabular-nums">{value}</p>
      {delta ? <p className="relative mt-2.5 text-xs font-bold opacity-85">{delta}</p> : null}
    </div>
  );
}
