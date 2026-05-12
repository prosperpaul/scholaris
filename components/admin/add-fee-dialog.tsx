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
import { addFee } from "@/app/admin/actions";
import type { SchoolClass, Student } from "@/lib/types";

type Target = "student" | "class" | "all";

export function AddFeeDialog({
  classes,
  students,
}: {
  classes: SchoolClass[];
  students: Student[];
}) {
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState<Target>("class");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const onSubmit = (formData: FormData) => {
    setError(null);
    formData.set("target", target);
    startTransition(async () => {
      const res = await addFee(formData);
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
          <Plus className="h-4 w-4" /> Add fee
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add fee invoice</DialogTitle>
          <DialogDescription>
            Issue an invoice to one student, an entire class, or every student in the school.
          </DialogDescription>
        </DialogHeader>
        <form action={onSubmit} className="space-y-4">
          {error && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
              {error}
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Input id="description" name="description" required placeholder="Term tuition" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="term">Term</Label>
              <Input id="term" name="term" required defaultValue="Term 2 — 2026" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="amount">Amount</Label>
              <Input id="amount" name="amount" type="number" min={1} step="0.01" required placeholder="1200" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dueDate">Due date</Label>
              <Input id="dueDate" name="dueDate" type="date" required />
            </div>
            <div className="space-y-1.5">
              <Label>Issue to</Label>
              <select
                value={target}
                onChange={(e) => setTarget(e.target.value as Target)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="student">Single student</option>
                <option value="class">Entire class</option>
                <option value="all">All students</option>
              </select>
            </div>
            {target === "student" && (
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="studentId">Student</Label>
                <select
                  id="studentId"
                  name="studentId"
                  defaultValue={students[0]?.id}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} · {s.rollNo}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {target === "class" && (
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="classId">Class</Label>
                <select
                  id="classId"
                  name="classId"
                  defaultValue={classes[0]?.id}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={pending}>
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending ? "Issuing…" : "Issue invoice"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
