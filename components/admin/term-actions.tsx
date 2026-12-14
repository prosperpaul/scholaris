"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { deleteSession, setCurrentTerm, updateTerm } from "@/app/admin/actions";
import type { AcademicSession, Term } from "@/lib/types";

function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
      {message}
    </div>
  );
}

export function TermActions({ term }: { term: Term }) {
  const [editOpen, setEditOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const makeCurrent = () => {
    setError(null);
    const fd = new FormData();
    fd.set("id", term.id);
    startTransition(async () => {
      const res = await setCurrentTerm(fd);
      if (!res.ok) setError(res.error ?? "Could not set current term.");
    });
  };

  const onEdit = (formData: FormData) => {
    setError(null);
    formData.set("id", term.id);
    startTransition(async () => {
      const res = await updateTerm(formData);
      if (!res.ok) {
        setError(res.error ?? "Update failed.");
        return;
      }
      setEditOpen(false);
    });
  };

  return (
    <div className="flex items-center justify-end gap-1.5">
      {!editOpen && error && <span className="mr-2 text-xs text-destructive">{error}</span>}
      {!term.isCurrent && (
        <Button size="sm" variant="outline" onClick={makeCurrent} disabled={pending}>
          <CheckCircle2 /> {pending ? "Setting…" : "Set as current"}
        </Button>
      )}
      <Button size="icon" variant="ghost" onClick={() => setEditOpen(true)} aria-label={`Edit ${term.name}`}>
        <Pencil />
      </Button>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit term</DialogTitle>
            <DialogDescription>{term.sessionName}</DialogDescription>
          </DialogHeader>
          <form action={onEdit} className="space-y-4">
            <ErrorNote message={error} />
            <div className="space-y-1.5">
              <Label htmlFor={`name-${term.id}`}>Name</Label>
              <Input id={`name-${term.id}`} name="name" required defaultValue={term.name} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor={`start-${term.id}`}>Starts</Label>
                <Input id={`start-${term.id}`} name="startDate" type="date" required defaultValue={term.startDate} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`end-${term.id}`}>Ends</Label>
                <Input id={`end-${term.id}`} name="endDate" type="date" required defaultValue={term.endDate} />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline" disabled={pending}>
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" disabled={pending}>
                {pending ? "Saving…" : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function DeleteSessionButton({ session }: { session: AcademicSession }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const onDelete = () => {
    setError(null);
    const fd = new FormData();
    fd.set("id", session.id);
    startTransition(async () => {
      const res = await deleteSession(fd);
      if (!res.ok) {
        setError(res.error ?? "Delete failed.");
        return;
      }
      setOpen(false);
    });
  };

  return (
    <>
      <Button
        size="icon"
        variant="ghost"
        className="text-muted-foreground hover:text-destructive"
        onClick={() => setOpen(true)}
        aria-label={`Delete session ${session.name}`}
      >
        <Trash2 />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {session.name}?</DialogTitle>
            <DialogDescription>
              This removes the session and its terms. Sessions that already have results or fees
              can&apos;t be deleted.
            </DialogDescription>
          </DialogHeader>
          <ErrorNote message={error} />
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={pending}>
                Cancel
              </Button>
            </DialogClose>
            <Button type="button" variant="destructive" onClick={onDelete} disabled={pending}>
              {pending ? "Deleting…" : "Delete session"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
