import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Catalogue } from "@/components/library/library-client";
import { MyBooks, ReadingHistory } from "@/components/library/my-books";
import { isOverdue, LOAN_DAYS, MAX_BOOKS } from "@/components/library/library-meta";
import { todayISO } from "@/components/events/event-meta";
import { requireUser } from "@/lib/supabase/auth";
import { listBooks, listLoans } from "@/lib/supabase/queries";

export default async function StudentLibraryPage() {
  const user = await requireUser("student");
  if (!user.profileId) return null;
  const [books, loans] = await Promise.all([listBooks(), listLoans(user.profileId)]);
  const today = todayISO();

  const active = loans.filter((l) => l.status === "requested" || l.status === "on_loan");
  const overdue = active.some((l) => isOverdue(l, today));
  const blockedReason = overdue
    ? "📕 You have an overdue book. Please return it before borrowing another."
    : active.length >= MAX_BOOKS
      ? `🎒 You have ${MAX_BOOKS} books already — that's the most at once. Return one to borrow more.`
      : undefined;

  return (
    <>
      <PageHeader
        title="Library 📚"
        description={`Borrow up to ${MAX_BOOKS} books for ${LOAN_DAYS} days. You can renew each book once for 7 more days.`}
      />

      <Card>
        <CardHeader>
          <CardTitle>My books</CardTitle>
          <CardDescription>
            Press Borrow, then collect the book from the library desk. The librarian starts your {LOAN_DAYS} days.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <MyBooks loans={loans} today={today} interactive />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Find a book</CardTitle>
          <CardDescription>{books.length} books in the school library.</CardDescription>
        </CardHeader>
        <CardContent>
          <Catalogue
            books={books}
            mode="student"
            heldBookIds={active.map((l) => l.bookId)}
            canBorrow={!blockedReason}
            blockedReason={blockedReason}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>My reading log</CardTitle>
          <CardDescription>Every book you&apos;ve finished and returned.</CardDescription>
        </CardHeader>
        <CardContent>
          <ReadingHistory loans={loans} />
        </CardContent>
      </Card>
    </>
  );
}
