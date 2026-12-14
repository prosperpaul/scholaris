"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCw, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Mascot } from "@/components/cartoon/art";

/** Shown when a page fails to load — most often a dropped internet connection. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center p-6">
      <div className="sticker w-full max-w-md rounded-[2rem] bg-card p-8 text-center">
        <div className="relative mx-auto h-28 w-28">
          <Mascot className="h-28 w-28 motion-safe:animate-wiggle" />
          <span className="absolute -right-2 top-0 flex h-10 w-10 items-center justify-center rounded-full border-[2.5px] border-outline bg-coral text-coral-foreground shadow-pop-sm">
            <WifiOff className="h-5 w-5" />
          </span>
        </div>
        <h1 className="mt-5 font-display text-2xl font-bold">Oops! Ollie lost the connection</h1>
        <p className="mt-2 text-[15px] text-muted-foreground">
          This is usually a weak internet connection. Check you&apos;re online, then try again.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button onClick={reset}>
            <RotateCw /> Try again
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Go home</Link>
          </Button>
        </div>
        {error.digest && <p className="mt-5 font-mono text-[11px] text-muted-foreground">Ref: {error.digest}</p>}
      </div>
    </div>
  );
}
