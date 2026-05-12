"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { addSubject, deleteSubject } from "@/app/admin/actions";
import type { Subject } from "@/lib/types";

export function SubjectsManager({ subjects }: { subjects: Subject[] }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  const onAdd = (formData: FormData) => {
    setError(null);
    startTransition(async () => {
      const res = await addSubject(formData);
      if (!res.ok) {
        setError(res.error ?? "Failed to add subject.");
        return;
      }
      const form = document.getElementById("add-subject-form") as HTMLFormElement | null;
      form?.reset();
    });
  };

  const onDelete = (id: string) => {
    setPendingDelete(id);
    const fd = new FormData();
    fd.set("id", id);
    startTransition(async () => {
      const res = await deleteSubject(fd);
      if (!res.ok) setError(res.error ?? "Failed to delete subject.");
      setPendingDelete(null);
    });
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
      <Card>
        <CardContent className="p-4 md:p-6">
          <form id="add-subject-form" action={onAdd} className="space-y-4">
            <h2 className="text-sm font-semibold">Add subject</h2>
            {error && (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
                {error}
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" required placeholder="Geography" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="code">Code</Label>
              <Input id="code" name="code" required placeholder="GEO" maxLength={8} />
            </div>
            <Button type="submit" className="w-full" disabled={pending}>
              <Plus className="h-4 w-4" /> {pending && !pendingDelete ? "Adding…" : "Add subject"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Subject</TableHead>
                <TableHead>Code</TableHead>
                <TableHead className="w-12 text-right"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subjects.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">{s.name}</TableCell>
                  <TableCell className="font-mono text-xs">{s.code}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(s.id)}
                      disabled={pendingDelete === s.id}
                      aria-label="Delete subject"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {subjects.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="py-8 text-center text-sm text-muted-foreground">
                    No subjects yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
