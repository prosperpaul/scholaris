import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Catalogue } from "@/components/library/library-client";
import { MyBooks, ReadingHistory } from "@/components/library/my-books";
import { todayISO } from "@/components/events/event-meta";
import { requireUser } from "@/lib/supabase/auth";
import { getStudent, listBooks, listLoans } from "@/lib/supabase/queries";

export default async function ParentLibraryPage() {
  const user = await requireUser("parent");
  if (!user.profileId) return null;
  const [books, loans, student] = await Promise.all([
    listBooks(),
    listLoans(user.profileId),
    getStudent(user.profileId),
  ]);
  const first = student?.name.split(" ")[0] ?? "Your child";

  return (
    <>
      <PageHeader title="Library 📚" description={`The books ${first} has borrowed, and what's on the school shelves.`} />
      <Card>
        <CardHeader>
          <CardTitle>{first}&apos;s books</CardTitle>
          <CardDescription>Help them bring books back on time.</CardDescription>
        </CardHeader>
        <CardContent>
          <MyBooks loans={loans} today={todayISO()} interactive={false} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Reading log</CardTitle>
        </CardHeader>
        <CardContent>
          <ReadingHistory loans={loans} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>School catalogue</CardTitle>
          <CardDescription>{first} can borrow these from their own account.</CardDescription>
        </CardHeader>
        <CardContent>
          <Catalogue books={books} mode="view" />
        </CardContent>
      </Card>
    </>
  );
}
