"use client";

import { useState, useTransition } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSession } from "@/app/admin/actions";

const DEFAULT_TERMS = ["First Term", "Second Term", "Third Term"];

export function CreateSessionDialog({ suggestedName }: { suggestedName: string }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const onSubmit = (formData: FormData) => {
    setError(null);
    startTransition(async () => {
      const res = await createSession(formData);
      if (!res.ok) {
        setError(res.error ?? "Something went wrong.");
        return;
      }
      setOpen(false);
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" /> New session
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>New academic session</DialogTitle>
          <DialogDescription>
            Create the session and its terms. Leave a term blank to add fewer than three.
          </DialogDescription>
        </DialogHeader>
        <form action={onSubmit} className="space-y-5">
          {error && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
              {error}
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="name">Session name</Label>
            <Input id="name" name="name" required defaultValue={suggestedName} placeholder="2026/2027" />
          </div>

          <div className="space-y-2">
            <div className="hidden grid-cols-[1.2fr_1fr_1fr] gap-2 sm:grid">
              <span className="eyebrow">Term</span>
              <span className="eyebrow">Starts</span>
              <span className="eyebrow">Ends</span>
            </div>
            {DEFAULT_TERMS.map((termName, i) => {
              const n = i + 1;
              return (
                <div key={n} className="grid gap-2 rounded-md border p-3 sm:grid-cols-[1.2fr_1fr_1fr] sm:border-0 sm:p-0">
                  <Input name={`termName_${n}`} defaultValue={termName} aria-label={`Term ${n} name`} />
                  <Input name={`termStart_${n}`} type="date" aria-label={`Term ${n} start date`} />
                  <Input name={`termEnd_${n}`} type="date" aria-label={`Term ${n} end date`} />
                </div>
              );
            })}
          </div>

          <label className="flex items-center gap-2.5 text-sm">
            <input type="checkbox" name="makeCurrent" defaultChecked className="h-4 w-4 accent-[hsl(var(--primary))]" />
            Make the first term the current term
          </label>

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={pending}>
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending ? "Creating…" : "Create session"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
