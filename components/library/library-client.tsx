"use client";

import { useMemo, useState, useTransition } from "react";
import { BookPlus, Check, Pencil, Search, Trash2, X } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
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
import { cn } from "@/lib/utils";
import type { Book, BookCategory } from "@/lib/types";
import { addBook, deleteBook, issueBook, updateBook } from "@/app/admin/library/actions";
import { cancelRequest, renewLoan, requestBook } from "@/app/student/library/actions";
import { BOOK_CATEGORIES, BOOK_LEVELS, bookCategory } from "./library-meta";

type ActionResult = { ok: true; message?: string } | { ok: false; error: string };

/* ------------------------------------------------------------------ */
/* Book cover — a bright cartoon book, no images needed                */
/* ------------------------------------------------------------------ */

export function BookCover({ book, className }: { book: Pick<Book, "title" | "category" | "code">; className?: string }) {
  const cat = bookCategory(book.category);
  return (
    <div
      className={cn(
        "relative flex aspect-[3/4] flex-col justify-between overflow-hidden rounded-r-2xl rounded-l-md border-[2.5px] border-outline p-3 shadow-pop-sm",
        cat.cover,
        className
      )}
    >
      {/* spine */}
      <span aria-hidden className="absolute inset-y-0 left-0 w-3 border-r-[2.5px] border-outline bg-black/15" />
      <span className="ml-2 text-3xl leading-none">{cat.emoji}</span>
      <p className="ml-2 line-clamp-3 font-display text-sm font-bold leading-tight">{book.title}</p>
      <span className="ml-2 w-fit rounded-md border-2 border-outline bg-card px-1.5 font-mono text-[10px] font-bold text-foreground">
        {book.code}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Small helper: a button that runs a server action and shows errors   */
/* ------------------------------------------------------------------ */

function ActionButton({
  action,
  fields,
  children,
  pendingLabel,
  confirm,
  ...props
}: {
  action: (fd: FormData) => Promise<ActionResult>;
  fields: Record<string, string>;
  pendingLabel?: string;
  confirm?: string;
} & Omit<ButtonProps, "onClick">) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <span className="inline-flex flex-col items-start gap-1">
      <Button
        {...props}
        disabled={pending || props.disabled}
        onClick={() => {
          if (confirm && !window.confirm(confirm)) return;
          setError(null);
          const fd = new FormData();
          Object.entries(fields).forEach(([k, v]) => fd.set(k, v));
          startTransition(async () => {
            const res = await action(fd);
            if (!res.ok) setError(res.error);
          });
        }}
      >
        {pending && pendingLabel ? pendingLabel : children}
      </Button>
      {error && <span className="max-w-[16rem] text-xs font-bold text-destructive">{error}</span>}
    </span>
  );
}

export function BorrowButton({ bookId, disabled }: { bookId: string; disabled?: boolean }) {
  return (
    <ActionButton action={requestBook} fields={{ bookId }} size="sm" variant="coral" pendingLabel="Asking…" disabled={disabled}>
      Borrow
    </ActionButton>
  );
}

export function CancelRequestButton({ id }: { id: string }) {
  return (
    <ActionButton action={cancelRequest} fields={{ id }} size="sm" variant="outline" pendingLabel="Cancelling…">
      <X /> Cancel
    </ActionButton>
  );
}

export function RenewButton({ id }: { id: string }) {
  return (
    <ActionButton action={renewLoan} fields={{ id }} size="sm" variant="sun" pendingLabel="Renewing…">
      Renew +7 days
    </ActionButton>
  );
}

export function DeskButton({
  action,
  id,
  label,
  variant,
  confirm,
}: {
  action: (fd: FormData) => Promise<ActionResult>;
  id: string;
  label: string;
  variant?: ButtonProps["variant"];
  confirm?: string;
}) {
  return (
    <ActionButton action={action} fields={{ id }} size="sm" variant={variant} pendingLabel="Saving…" confirm={confirm}>
      {label}
    </ActionButton>
  );
}

/* ------------------------------------------------------------------ */
/* Catalogue — search + filters, used by pupils, parents and the admin */
/* ------------------------------------------------------------------ */

export function Catalogue({
  books,
  mode,
  heldBookIds = [],
  canBorrow = true,
  blockedReason,
}: {
  books: Book[];
  /** student: Borrow buttons · admin: edit/delete · view: read only (parents). */
  mode: "student" | "admin" | "view";
  heldBookIds?: string[];
  canBorrow?: boolean;
  blockedReason?: string;
}) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<BookCategory | "all">("all");
  const [onlyFree, setOnlyFree] = useState(false);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return books.filter(
      (b) =>
        (cat === "all" || b.category === cat) &&
        (!onlyFree || b.available > 0) &&
        (!needle ||
          b.title.toLowerCase().includes(needle) ||
          b.author.toLowerCase().includes(needle) ||
          b.code.toLowerCase().includes(needle) ||
          b.isbn.toLowerCase().includes(needle))
    );
  }, [books, q, cat, onlyFree]);

  const usedCats = BOOK_CATEGORIES.filter((c) => books.some((b) => b.category === c.value));

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by title, author or book code…"
            className="pl-10"
            aria-label="Search books"
          />
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm font-bold">
          <input type="checkbox" checked={onlyFree} onChange={(e) => setOnlyFree(e.target.checked)} className="h-4 w-4 accent-[hsl(var(--leaf))]" />
          On the shelf only
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        {[{ value: "all" as const, label: "All books", emoji: "✨" }, ...usedCats].map((c) => (
          <button
            key={c.value}
            type="button"
            onClick={() => setCat(c.value)}
            aria-pressed={cat === c.value}
            className={cn(
              "rounded-full border-[2.5px] border-outline px-3.5 py-1.5 text-sm font-extrabold transition-all",
              cat === c.value ? "-translate-y-0.5 bg-sun text-sun-foreground shadow-pop" : "bg-card hover:bg-muted"
            )}
          >
            {c.emoji} {c.label}
          </button>
        ))}
      </div>

      {mode === "student" && !canBorrow && blockedReason && (
        <div className="rounded-2xl border-[2.5px] border-outline bg-sun/30 px-4 py-3 text-sm font-bold shadow-pop-sm">
          {blockedReason}
        </div>
      )}

      {shown.length === 0 ? (
        <p className="py-10 text-center font-bold text-muted-foreground">No books match. Try another search! 🔍</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((b) => {
            const held = heldBookIds.includes(b.id);
            return (
              <div key={b.id} className="sticker flex gap-4 rounded-[1.5rem] bg-card p-3.5">
                <BookCover book={b} className="w-24 shrink-0" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="font-display text-lg font-semibold leading-tight">{b.title}</p>
                  <p className="text-sm font-semibold text-muted-foreground">{b.author || "Unknown author"}</p>
                  {b.description && <p className="mt-1 line-clamp-2 text-xs font-semibold text-muted-foreground">{b.description}</p>}
                  <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-extrabold">
                    <span
                      className={cn(
                        "rounded-full border-2 border-outline px-2 py-0.5",
                        b.available > 0 ? "bg-leaf text-leaf-foreground" : "bg-coral text-coral-foreground"
                      )}
                    >
                      {b.available > 0 ? `${b.available} of ${b.copies} on shelf` : "All borrowed"}
                    </span>
                    {b.level !== "all" && (
                      <span className="rounded-full border-2 border-outline bg-card px-2 py-0.5 capitalize">{b.level}</span>
                    )}
                    {b.shelf && <span className="rounded-full border-2 border-outline bg-card px-2 py-0.5">Shelf {b.shelf}</span>}
                  </div>
                  <div className="mt-auto pt-3">
                    {mode === "student" &&
                      (held ? (
                        <span className="inline-flex items-center gap-1 text-sm font-extrabold text-leaf">
                          <Check className="h-4 w-4" /> You have this one
                        </span>
                      ) : (
                        <BorrowButton bookId={b.id} disabled={!canBorrow || b.available <= 0} />
                      ))}
                    {mode === "admin" && (
                      <div className="flex items-center gap-1">
                        <BookDialog book={b} />
                        <DeskButton
                          action={deleteBook}
                          id={b.id}
                          label="Delete"
                          variant="ghost"
                          confirm={`Delete "${b.title}" from the catalogue?`}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Admin dialogs                                                       */
/* ------------------------------------------------------------------ */

function Note({ tone, text }: { tone: "ok" | "error"; text: string }) {
  return (
    <div
      className={cn(
        "rounded-2xl border-[2.5px] border-outline px-4 py-3 text-sm font-bold",
        tone === "ok" ? "bg-leaf/25" : "bg-coral/20"
      )}
    >
      {text}
    </div>
  );
}

/** Add a new book (no `book`) or edit one. */
export function BookDialog({ book }: { book?: Book }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const id = book?.id ?? "new";

  const onSubmit = (fd: FormData) => {
    setNote(null);
    if (book) fd.set("id", book.id);
    startTransition(async () => {
      const res = await (book ? updateBook(fd) : addBook(fd));
      if (!res.ok) return setNote({ tone: "error", text: res.error });
      if (book) setOpen(false);
      else setNote({ tone: "ok", text: res.message ?? "Added!" });
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setNote(null);
      }}
    >
      <DialogTrigger asChild>
        {book ? (
          <Button size="sm" variant="ghost">
            <Pencil /> Edit
          </Button>
        ) : (
          <Button variant="outline">
            <BookPlus /> Add book
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{book ? `Edit ${book.code}` : "Add a book"}</DialogTitle>
          <DialogDescription>
            {book ? book.title : "A book code (like BK-0011) is created for you — write it on the spine label."}
          </DialogDescription>
        </DialogHeader>
        <form action={onSubmit} className="space-y-4" key={note?.tone === "ok" ? note.text : "form"}>
          {note && <Note {...note} />}
          <div className="space-y-1.5">
            <Label htmlFor={`title-${id}`}>Title</Label>
            <Input id={`title-${id}`} name="title" required defaultValue={book?.title} placeholder="Chike and the River" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor={`author-${id}`}>Author</Label>
              <Input id={`author-${id}`} name="author" defaultValue={book?.author} placeholder="Chinua Achebe" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`isbn-${id}`}>ISBN (optional)</Label>
              <Input id={`isbn-${id}`} name="isbn" defaultValue={book?.isbn} placeholder="978…" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`category-${id}`}>Category</Label>
              <NativeSelect id={`category-${id}`} name="category" defaultValue={book?.category ?? "story"}>
                {BOOK_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.emoji} {c.label}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`level-${id}`}>For</Label>
              <NativeSelect id={`level-${id}`} name="level" defaultValue={book?.level ?? "all"}>
                {BOOK_LEVELS.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`copies-${id}`}>Copies the school owns</Label>
              <Input id={`copies-${id}`} name="copies" type="number" min={0} max={500} required defaultValue={book?.copies ?? 1} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`shelf-${id}`}>Shelf (optional)</Label>
              <Input id={`shelf-${id}`} name="shelf" defaultValue={book?.shelf} placeholder="A1" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`description-${id}`}>Short description (optional)</Label>
            <Input id={`description-${id}`} name="description" defaultValue={book?.description} placeholder="What is it about?" />
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={pending}>
                {book ? "Cancel" : "Done"}
              </Button>
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : book ? "Save changes" : "Add book"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Lend a book at the desk: choose the pupil by name and the book by title — no IDs to type. */
export function IssueBookDialog({
  students,
  books,
  defaultDue,
}: {
  students: { id: string; label: string }[];
  books: Book[];
  defaultDue: string;
}) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const [who, setWho] = useState("");
  const [what, setWhat] = useState("");

  const pupils = students.filter((s) => s.label.toLowerCase().includes(who.trim().toLowerCase()));
  const free = books.filter(
    (b) =>
      b.available > 0 &&
      (b.title.toLowerCase().includes(what.trim().toLowerCase()) || b.code.toLowerCase().includes(what.trim().toLowerCase()))
  );

  const onSubmit = (fd: FormData) => {
    setNote(null);
    startTransition(async () => {
      const res = await issueBook(fd);
      if (!res.ok) return setNote({ tone: "error", text: res.error });
      setNote({ tone: "ok", text: `✅ ${res.message ?? "Book lent."} You can lend another.` });
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setNote(null);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="coral">
          <BookPlus /> Lend a book
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Lend a book</DialogTitle>
          <DialogDescription>Type to find the pupil and the book (or the code on its label).</DialogDescription>
        </DialogHeader>
        <form action={onSubmit} className="space-y-4">
          {note && <Note {...note} />}
          <div className="space-y-1.5">
            <Label htmlFor="issue-student">Pupil</Label>
            <Input value={who} onChange={(e) => setWho(e.target.value)} placeholder="Type a name or class…" aria-label="Filter pupils" />
            <NativeSelect id="issue-student" name="studentId" required defaultValue="">
              <option value="" disabled>
                {pupils.length ? `Choose from ${pupils.length} pupils` : "No pupils match"}
              </option>
              {pupils.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </NativeSelect>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="issue-book">Book</Label>
            <Input value={what} onChange={(e) => setWhat(e.target.value)} placeholder="Type a title or BK- code…" aria-label="Filter books" />
            <NativeSelect id="issue-book" name="bookId" required defaultValue="">
              <option value="" disabled>
                {free.length ? `Choose from ${free.length} books on the shelf` : "No books on the shelf match"}
              </option>
              {free.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.code} · {b.title} ({b.available} left)
                </option>
              ))}
            </NativeSelect>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="issue-due">Bring back by</Label>
            <Input id="issue-due" name="dueDate" type="date" defaultValue={defaultDue} required />
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={pending}>
                Done
              </Button>
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending ? "Lending…" : "Lend book"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
