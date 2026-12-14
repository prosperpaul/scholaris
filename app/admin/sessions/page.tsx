import { CalendarRange } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CreateSessionDialog } from "@/components/admin/create-session-dialog";
import { DeleteSessionButton, TermActions } from "@/components/admin/term-actions";
import { listSessions } from "@/lib/supabase/queries";
import { formatDate } from "@/lib/utils";

/** Suggests the next session name, e.g. "2026/2027" from today's date (sessions start ~September). */
function suggestSessionName() {
  const now = new Date();
  const start = now.getMonth() >= 7 ? now.getFullYear() : now.getFullYear() - 1;
  return `${start}/${start + 1}`;
}

export default async function AdminSessionsPage() {
  const sessions = await listSessions();
  const current = sessions.flatMap((s) => s.terms).find((t) => t.isCurrent);

  return (
    <>
      <PageHeader
        title="Sessions & terms"
        description="Set up each academic session and choose the current term. New attendance, results and fees go into the current term."
        actions={<CreateSessionDialog suggestedName={suggestSessionName()} />}
      />

      <Card className={current ? "border-primary/30 bg-primary/[0.03]" : "border-amber-500/40 bg-amber-500/[0.06]"}>
        <CardContent className="flex items-center gap-4 p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
            <CalendarRange className="h-5 w-5" />
          </div>
          {current ? (
            <div>
              <p className="eyebrow">Current term</p>
              <p className="mt-1 font-semibold">
                {current.name} · {current.sessionName}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatDate(current.startDate)} – {formatDate(current.endDate)}
              </p>
            </div>
          ) : (
            <div>
              <p className="font-semibold">No current term set</p>
              <p className="text-sm text-muted-foreground">
                Teachers can&apos;t publish results until you create a session and set a current term.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {sessions.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No sessions yet. Click &quot;New session&quot; to create your first one.
          </CardContent>
        </Card>
      )}

      {sessions.map((session) => (
        <Card key={session.id}>
          <CardHeader className="flex-row items-start justify-between space-y-0">
            <div className="space-y-1.5">
              <CardTitle>{session.name}</CardTitle>
              <CardDescription>
                {formatDate(session.startDate)} – {formatDate(session.endDate)} · {session.terms.length}{" "}
                {session.terms.length === 1 ? "term" : "terms"}
              </CardDescription>
            </div>
            <DeleteSessionButton session={session} />
          </CardHeader>
          <CardContent className="p-0 pb-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Term</TableHead>
                  <TableHead>Starts</TableHead>
                  <TableHead>Ends</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-6 text-right"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {session.terms.map((term) => (
                  <TableRow key={term.id}>
                    <TableCell className="pl-6 font-medium">{term.name}</TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(term.startDate)}</TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(term.endDate)}</TableCell>
                    <TableCell>{term.isCurrent ? <Badge variant="success">Current</Badge> : null}</TableCell>
                    <TableCell className="pr-6">
                      <TermActions term={term} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ))}
    </>
  );
}
