import Link from "next/link";
import { cn } from "@/lib/utils";
import { Mascot } from "./cartoon/art";

/** Ollie in a sunny sticker badge. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-[2.5px] border-outline bg-sun shadow-pop-sm",
        className
      )}
      aria-hidden="true"
    >
      <Mascot className="h-9 w-9 translate-y-0.5" />
    </span>
  );
}

export function Logo({
  href = "/",
  className,
  subtitle,
}: {
  href?: string;
  className?: string;
  subtitle?: string;
}) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-2.5", className)}>
      <LogoMark className="transition-transform group-hover:-rotate-6" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[22px] font-bold leading-none tracking-tight">
          Schol<span className="text-coral">a</span>ris
        </span>
        {subtitle ? (
          <span className="mt-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">
            {subtitle}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
