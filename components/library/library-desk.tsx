import { AlarmClock, BookCopy, BookOpen, Inbox } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { BookDialog, Catalogue, DeskButton, IssueBookDialog } from "@/components/library/library-client";
import { addDays, bookCategory, LOAN_DAYS, loanState } from "@/components/library/library-meta";
import { todayISO } from "@/components/events/event-meta";
import { listBooks, listClasses, listLoans, listStudents } from "@/lib/supabase/queries";
import { approveRequest, declineRequest, markReturned } from "@/app/admin/library/actions";
import { cn, formatDate } from "@/lib/utils";

/** The librarian's desk: requests, loans and the catalogue. Used by /librarian and /admin/library. */
export async function LibraryDesk() {
  const [books, loans, students, classes] = await Promise.all([listBooks(), listLoans(), listStudents(), listClasses()]);
  const today = todayISO();

  const className = (id: string) => classes.find((c) => c.id === id)?.name ?? "No class";
  const studentLabel = (id: string) => {
    const s = students.find((x) => x.id === id);
    return s ? `${s.name} · ${className(s.classId)}` : "Unknown pupil";
  };

  const requests = loans.filter((l) => l.status === "requested").reverse(); // oldest first
  const onLoan = loans
    .filter((l) => l.status === "on_loan")
    .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));
  const overdue = onLoan.filter((l) => l.dueDate && l.dueDate < today);
  const totalCopies = books.reduce((s, b) => s + b.copies, 0);

  return (
    <>
      <PageHeader
        title="Library desk 📚"
        description={`Pupils borrow for ${LOAN_DAYS} days. Find people and books by name — no IDs to remember.`}
        actions={
          <div className="flex flex-wrap gap-2">
            <BookDialog />
            <IssueBookDialog
              students={students
                .map((s) => ({ id: s.id, label: `${s.name} · ${className(s.classId)}` }))
                .sort((a, b) => a.label.localeCompare(b.label))}
              books={books}
              defaultDue={addDays(today, LOAN_DAYS)}
            />
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Books" value={books.length} delta={`${totalCopies} copies`} icon={<BookCopy />} />
        <StatCard label="Out on loan" value={onLoan.length} icon={<BookOpen />} tone="success" />
        <StatCard label="Waiting at desk" value={requests.length} delta="Asked to borrow" icon={<Inbox />} tone="sky" />
        <StatCard
          label="Overdue"
          value={overdue.length}
          delta={overdue.length ? "Remind these pupils" : "All on time 🎉"}
          icon={<AlarmClock />}
          tone={overdue.length ? "destructive" : "grape"}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>1. Waiting at the desk</CardTitle>
            <CardDescription>Pupils pressed Borrow. Hand over the book, then press “Give book”.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {requests.length === 0 && <p className="text-sm font-semibold text-muted-foreground">No one is waiting.</p>}
            {requests.map((l) => (
              <div key={l.id} className="flex items-center gap-3 rounded-2xl border-[2.5px] border-outline bg-card p-3 shadow-pop-sm">
                {l.book && (
                  <span className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-[2.5px] border-outline text-2xl", bookCategory(l.book.category).cover)}>
                    {bookCategory(l.book.category).emoji}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{l.book?.title}</p>
                  <p className="truncate text-xs font-semibold text-muted-foreground">
                    {studentLabel(l.studentId)} · asked {formatDate(l.requestedAt)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap justify-end gap-1">
                  <DeskButton action={approveRequest} id={l.id} label="Give book" variant="leaf" />
                  <DeskButton action={declineRequest} id={l.id} label="Decline" variant="ghost" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>2. Out on loan</CardTitle>
            <CardDescription>When a book comes back, press “Returned”. Overdue books are at the top.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {onLoan.length === 0 && <p className="text-sm font-semibold text-muted-foreground">No books are out.</p>}
            {onLoan.map((l) => {
              const state = loanState(l, today);
              return (
                <div key={l.id} className="flex items-center gap-3 rounded-2xl border-[2.5px] border-outline bg-card p-3 shadow-pop-sm">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">
                      <span className="mr-1.5 font-mono text-xs text-muted-foreground">{l.book?.code}</span>
                      {l.book?.title}
                    </p>
                    <p className="truncate text-xs font-semibold text-muted-foreground">{studentLabel(l.studentId)}</p>
                    <span className={cn("mt-1 inline-block rounded-full border-2 border-outline px-2 py-0.5 text-[11px] font-extrabold", state.tone)}>
                      {state.label}
                    </span>
                  </div>
                  <DeskButton action={markReturned} id={l.id} label="Returned" variant="outline" />
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>3. Catalogue</CardTitle>
          <CardDescription>Every book has a code like BK-0001 — write it on the spine so anyone can find it.</CardDescription>
        </CardHeader>
        <CardContent>
          <Catalogue books={books} mode="admin" />
        </CardContent>
      </Card>
    </>
  );
}
