"use client";

import { useState, useTransition } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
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
import { NativeSelect } from "@/components/ui/native-select";
import { addEvent, deleteEvent, updateEvent } from "@/app/admin/actions";
import { EVENT_AUDIENCES, EVENT_CATEGORIES } from "@/components/events/event-meta";
import type { SchoolEvent } from "@/lib/types";

function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">{message}</div>
  );
}

function EventForm({
  event,
  pending,
  error,
  onSubmit,
  submitLabel,
}: {
  event?: SchoolEvent;
  pending: boolean;
  error: string | null;
  onSubmit: (formData: FormData) => void;
  submitLabel: string;
}) {
  const id = event?.id ?? "new";
  return (
    <form action={onSubmit} className="space-y-4">
      <ErrorNote message={error} />
      <div className="space-y-1.5">
        <Label htmlFor={`title-${id}`}>Title</Label>
        <Input id={`title-${id}`} name="title" required defaultValue={event?.title} placeholder="Inter-house sports" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`start-${id}`}>Starts</Label>
          <Input id={`start-${id}`} name="startDate" type="date" required defaultValue={event?.startDate} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`end-${id}`}>Ends</Label>
          <Input id={`end-${id}`} name="endDate" type="date" defaultValue={event?.endDate} />
          <p className="text-[11px] text-muted-foreground">Leave blank for a one-day event.</p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`category-${id}`}>Category</Label>
          <NativeSelect id={`category-${id}`} name="category" defaultValue={event?.category ?? "general"}>
            {EVENT_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`audience-${id}`}>Who can see it</Label>
          <NativeSelect id={`audience-${id}`} name="audience" defaultValue={event?.audience ?? "all"}>
            {EVENT_AUDIENCES.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label}
              </option>
            ))}
          </NativeSelect>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`description-${id}`}>Details (optional)</Label>
        <textarea
          id={`description-${id}`}
          name="description"
          rows={3}
          defaultValue={event?.description}
          placeholder="Time, venue, what to bring…"
          className="flex w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/15"
        />
      </div>
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline" disabled={pending}>
            Cancel
          </Button>
        </DialogClose>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : submitLabel}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function AddEventDialog() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const onSubmit = (formData: FormData) => {
    setError(null);
    startTransition(async () => {
      const res = await addEvent(formData);
      if (!res.ok) return setError(res.error ?? "Could not add event.");
      setOpen(false);
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" /> Add event
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>New event</DialogTitle>
          <DialogDescription>It appears on the calendar and dashboards of everyone you choose.</DialogDescription>
        </DialogHeader>
        <EventForm pending={pending} error={error} onSubmit={onSubmit} submitLabel="Add event" />
      </DialogContent>
    </Dialog>
  );
}

export function EventActions({ event }: { event: SchoolEvent }) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const onEdit = (formData: FormData) => {
    setError(null);
    formData.set("id", event.id);
    startTransition(async () => {
      const res = await updateEvent(formData);
      if (!res.ok) return setError(res.error ?? "Could not save.");
      setEditOpen(false);
    });
  };

  const onDelete = () => {
    setError(null);
    const fd = new FormData();
    fd.set("id", event.id);
    startTransition(async () => {
      const res = await deleteEvent(fd);
      if (!res.ok) return setError(res.error ?? "Could not delete.");
      setDeleteOpen(false);
    });
  };

  return (
    <div className="flex items-center gap-0.5">
      <Button size="icon" variant="ghost" onClick={() => setEditOpen(true)} aria-label={`Edit ${event.title}`}>
        <Pencil />
      </Button>
      <Button
        size="icon"
        variant="ghost"
        className="text-muted-foreground hover:text-destructive"
        onClick={() => setDeleteOpen(true)}
        aria-label={`Delete ${event.title}`}
      >
        <Trash2 />
      </Button>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit event</DialogTitle>
            <DialogDescription>{event.title}</DialogDescription>
          </DialogHeader>
          <EventForm event={event} pending={pending} error={error} onSubmit={onEdit} submitLabel="Save changes" />
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete &quot;{event.title}&quot;?</DialogTitle>
            <DialogDescription>It will disappear from everyone&apos;s calendar.</DialogDescription>
          </DialogHeader>
          <ErrorNote message={error} />
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={pending}>
                Cancel
              </Button>
            </DialogClose>
            <Button type="button" variant="destructive" onClick={onDelete} disabled={pending}>
              {pending ? "Deleting…" : "Delete event"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
