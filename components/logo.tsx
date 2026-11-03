import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

/** Navy square mark with a graduation cap. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[hsl(222_72%_30%)] text-white shadow-[inset_0_-2px_0_hsl(0_0%_0%/0.18)] dark:bg-primary dark:text-primary-foreground",
        className
      )}
      aria-hidden="true"
    >
      <GraduationCap className="h-[18px] w-[18px]" strokeWidth={2.2} />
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
    <Link href={href} className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="text-[17px] font-bold leading-none tracking-tight">Scholaris</span>
        {subtitle ? (
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            {subtitle}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
