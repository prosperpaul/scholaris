"use client";

import { useState, useTransition } from "react";
import { Check, Sparkles, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { awardStars, removeStar } from "@/app/teacher/actions";
import { cn } from "@/lib/utils";
import type { StarCategory } from "@/lib/types";
import { STAR_CATEGORIES } from "./reward-meta";

interface RosterEntry {
  id: string;
  name: string;
  rollNo: string;
  termStars: number;
}

/** Tick pupils, pick why, add a note, and hand out stars in one go. */
export function AwardStarsForm({ roster }: { roster: RosterEntry[] }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [category, setCategory] = useState<StarCategory>("effort");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const allSelected = roster.length > 0 && selected.size === roster.length;

  const submit = () => {
    setMessage(null);
    const fd = new FormData();
    selected.forEach((id) => fd.append("studentId", id));
    fd.set("category", category);
    fd.set("reason", reason);
    startTransition(async () => {
      const res = await awardStars(fd);
      if (!res.ok) return setMessage({ tone: "error", text: res.error ?? "Could not give stars." });
      setMessage({ tone: "ok", text: `⭐ ${res.count} ${res.count === 1 ? "star" : "stars"} given — nice!` });
      setSelected(new Set());
      setReason("");
    });
  };

  if (roster.length === 0) {
    return <p className="text-sm font-semibold text-muted-foreground">No pupils in this class yet.</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="font-display font-semibold">1. Who gets a star?</p>
          <button
            type="button"
            onClick={() => setSelected(allSelected ? new Set() : new Set(roster.map((r) => r.id)))}
            className="rounded-full px-3 py-1 text-sm font-bold text-primary hover:bg-primary/10"
          >
            {allSelected ? "Clear all" : "Whole class"}
          </button>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {roster.map((s) => {
            const on = selected.has(s.id);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => toggle(s.id)}
                aria-pressed={on}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border-[2.5px] border-outline p-3 text-left transition-all",
                  on ? "-translate-y-0.5 bg-sun shadow-pop" : "bg-card shadow-pop-sm hover:bg-sun/20"
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-[2.5px] border-outline",
                    on ? "bg-leaf text-leaf-foreground" : "bg-card"
                  )}
                >
                  {on && <Check className="h-4 w-4" strokeWidth={3} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold">{s.name}</span>
                  <span className="text-xs font-semibold text-muted-foreground">Roll {s.rollNo}</span>
                </span>
                <span className="shrink-0 rounded-full border-2 border-outline bg-card px-2 py-0.5 text-xs font-extrabold">
                  ⭐ {s.termStars}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-3 font-display font-semibold">2. What for?</p>
        <div className="flex flex-wrap gap-2">
          {STAR_CATEGORIES.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setCategory(c.value)}
              aria-pressed={category === c.value}
              className={cn(
                "flex items-center gap-1.5 rounded-full border-[2.5px] border-outline px-3.5 py-1.5 text-sm font-extrabold transition-all",
                category === c.value ? cn(c.color, "-translate-y-0.5 shadow-pop") : "bg-card hover:bg-muted"
              )}
            >
              <span className="text-base">{c.emoji}</span> {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="star-reason">3. A short note (optional)</Label>
        <Input
          id="star-reason"
          value={reason}
          maxLength={200}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Helped a classmate with fractions"
        />
      </div>

      {message && (
        <div
          role="status"
          className={cn(
            "rounded-2xl border-[2.5px] border-outline px-4 py-3 text-sm font-bold shadow-pop-sm motion-safe:animate-pop-in",
            message.tone === "ok" ? "bg-leaf/25" : "bg-coral/20"
          )}
        >
          {message.text}
        </div>
      )}

      <Button size="lg" variant="sun" onClick={submit} disabled={pending || selected.size === 0}>
        <Sparkles />
        {pending
          ? "Giving stars…"
          : selected.size === 0
            ? "Pick pupils first"
            : `Give ${selected.size} ${selected.size === 1 ? "star" : "stars"}`}
      </Button>
    </div>
  );
}

export function RemoveStarButton({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <span className="flex items-center gap-2">
      {error && <span className="text-xs font-bold text-destructive">{error}</span>}
      <Button
        size="sm"
        variant="ghost"
        disabled={pending}
        onClick={() => {
          const fd = new FormData();
          fd.set("id", id);
          startTransition(async () => {
            const res = await removeStar(fd);
            if (!res.ok) setError(res.error ?? "Could not remove.");
          });
        }}
      >
        <Undo2 /> {pending ? "Removing…" : "Undo"}
      </Button>
    </span>
  );
}
