import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatCard } from "@/components/ui/stat-card";
import { FeeStatusBadge } from "@/components/ui/status-badge";
import { AddFeeDialog } from "@/components/admin/add-fee-dialog";
import { ExportFeesButton } from "@/components/admin/export-fees-button";
import { FeeRowActions } from "@/components/admin/fee-row-actions";
import { TermSwitcher } from "@/components/term-switcher";
import { listAllFees, listClasses, listStudents } from "@/lib/supabase/queries";
import { inTerm, resolveTermSelection, termLabel } from "@/lib/terms";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function AdminFeesPage({ searchParams }: { searchParams: Promise<{ term?: string }> }) {
  const { term: termParam } = await searchParams;
  const [allFees, students, classes, selection] = await Promise.all([
    listAllFees(),
    listStudents(),
    listClasses(),
    resolveTermSelection(termParam),
  ]);
  const fees = inTerm(allFees, selection.term);
  const studentsById = new Map(students.map((s) => [s.id, s]));

  const collected = fees.filter((f) => f.status === "paid").reduce((s, f) => s + f.amount, 0);
  const pending = fees.filter((f) => f.status === "pending").reduce((s, f) => s + f.amount, 0);
  const overdue = fees.filter((f) => f.status === "overdue").reduce((s, f) => s + f.amount, 0);

  return (
    <>
      <PageHeader
        title="Fees"
        description={
          selection.term
            ? `Invoices and payments for ${termLabel(selection.term)}.`
            : "Invoices and payments across all terms."
        }
        actions={
          <>
            <TermSwitcher terms={selection.terms} value={selection.value} />
            <ExportFeesButton fees={fees} students={students} />
            <AddFeeDialog
              classes={classes}
              students={students}
              terms={selection.terms}
              defaultTermId={selection.term?.id}
            />
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Collected" value={formatCurrency(collected)} tone="success" />
        <StatCard label="Pending" value={formatCurrency(pending)} tone="warning" />
        <StatCard label="Overdue" value={formatCurrency(overdue)} tone="destructive" />
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Term</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Due</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-12 text-right"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fees.map((f) => (
                <TableRow key={f.id}>
                  <TableCell className="font-medium">{studentsById.get(f.studentId)?.name ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{f.term}</TableCell>
                  <TableCell>{f.description}</TableCell>
                  <TableCell className="font-semibold">{formatCurrency(f.amount)}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(f.dueDate)}</TableCell>
                  <TableCell>
                    <FeeStatusBadge status={f.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <FeeRowActions fee={f} terms={selection.terms} />
                  </TableCell>
                </TableRow>
              ))}
              {fees.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="py-10 text-center text-sm text-muted-foreground">
                    No invoices for this term yet. Click &quot;Add fee&quot; to issue one.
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
