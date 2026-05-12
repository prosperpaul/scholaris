"use client";

import { useState, useTransition } from "react";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { deleteClass, updateClass } from "@/app/admin/actions";
import type { SchoolClass, Teacher } from "@/lib/types";

export function ClassCardActions({
  cls,
  teachers,
}: {
  cls: SchoolClass;
  teachers: Teacher[];
}) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const onEdit = (formData: FormData) => {
    setError(null);
    formData.set("id", cls.id);
    startTransition(async () => {
      const res = await updateClass(formData);
      if (!res.ok) {
        setError(res.error ?? "Update failed.");
        return;
      }
      setEditOpen(false);
    });
  };

  const onDelete = () => {
    setError(null);
    const fd = new FormData();
    fd.set("id", cls.id);
    startTransition(async () => {
      const res = await deleteClass(fd);
      if (!res.ok) {
        setError(res.error ?? "Delete failed.");
        return;
      }
      setDeleteOpen(false);
    });
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-7 w-7">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setEditOpen(true)}>
            <Pencil className="h-4 w-4" /> Edit
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem destructive onSelect={() => setDeleteOpen(true)}>
            <Trash2 className="h-4 w-4" /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit class</DialogTitle>
            <DialogDescription>Update class details and homeroom assignment.</DialogDescription>
          </DialogHeader>
          <form action={onEdit} className="space-y-4">
            {error && (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
                {error}
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="name">Class name</Label>
                <Input id="name" name="name" required defaultValue={cls.name} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="gradeLevel">Grade level</Label>
                <Input
                  id="gradeLevel"
                  name="gradeLevel"
                  type="number"
                  min={1}
                  max={13}
                  required
                  defaultValue={cls.gradeLevel}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="section">Section</Label>
                <Input id="section" name="section" required defaultValue={cls.section} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="homeroomTeacherId">Homeroom teacher</Label>
                <select
                  id="homeroomTeacherId"
                  name="homeroomTeacherId"
                  defaultValue={cls.homeroomTeacherId}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option value="">— Unassigned —</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} · {t.subject}
                    </option>
                  ))}
                </select>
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

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete class?</DialogTitle>
            <DialogDescription>
              This permanently removes <strong>{cls.name}</strong>. Students in this class lose
              their assignment, and all linked attendance, results, fees, and timetable slots are
              deleted. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {error && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
              {error}
            </div>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={pending}>
                Cancel
              </Button>
            </DialogClose>
            <Button type="button" variant="destructive" onClick={onDelete} disabled={pending}>
              {pending ? "Deleting…" : "Delete class"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
