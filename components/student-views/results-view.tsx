import { Card, CardContent } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { GradeBadge } from "@/components/ui/status-badge";
import { formatDate } from "@/lib/utils";
import type { ResultRecord, Subject } from "@/lib/types";

export function ResultsView({ results, subjects }: { results: ResultRecord[]; subjects: Subject[] }) {
  const totalScore = results.reduce((s, r) => s + r.score, 0);
  const totalMax = results.reduce((s, r) => s + r.maxScore, 0);
  const avg = totalMax ? Math.round((totalScore / totalMax) * 100) : 0;
  const best = results.reduce((acc, r) => Math.max(acc, r.score / r.maxScore), 0);
  const worst = results.length
    ? results.reduce((acc, r) => Math.min(acc, r.score / r.maxScore), 1)
    : 0;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Term average" value={`${avg}%`} tone="success" />
        <StatCard label="Best subject" value={`${Math.round(best * 100)}%`} />
        <StatCard label="Needs focus" value={`${Math.round(worst * 100)}%`} tone="warning" />
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Subject</TableHead>
                <TableHead>Term</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead>Published</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.map((r) => {
                const sub = subjects.find((s) => s.id === r.subjectId);
                return (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{sub?.name}</TableCell>
                    <TableCell className="text-muted-foreground">{r.term}</TableCell>
                    <TableCell className="font-mono text-sm">
                      {r.score} / {r.maxScore}
                    </TableCell>
                    <TableCell>
                      <GradeBadge grade={r.grade} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(r.publishedAt)}</TableCell>
                  </TableRow>
                );
              })}
              {results.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-sm text-muted-foreground">
                    No results published yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
