import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatCard } from "@/components/ui/stat-card";
import { FeeStatusBadge } from "@/components/ui/status-badge";
import { AddFeeDialog } from "@/components/admin/add-fee-dialog";
import { ExportFeesButton } from "@/components/admin/export-fees-button";
import { FeeRowActions } from "@/components/admin/fee-row-actions";
import { listAllFees, listClasses, listStudents } from "@/lib/supabase/queries";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function AdminFeesPage() {
  const [fees, students, classes] = await Promise.all([listAllFees(), listStudents(), listClasses()]);

  const collected = fees.filter((f) => f.status === "paid").reduce((s, f) => s + f.amount, 0);
  const pending = fees.filter((f) => f.status === "pending").reduce((s, f) => s + f.amount, 0);
  const overdue = fees.filter((f) => f.status === "overdue").reduce((s, f) => s + f.amount, 0);

  return (
    <>
      <PageHeader
        title="Fees"
        description="Track invoices, collections, and overdue payments."
        actions={
          <>
            <ExportFeesButton fees={fees} students={students} />
            <AddFeeDialog classes={classes} students={students} />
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
              {fees.map((f) => {
                const s = students.find((stu) => stu.id === f.studentId);
                return (
                  <TableRow key={f.id}>
                    <TableCell className="font-medium">{s?.name ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{f.term}</TableCell>
                    <TableCell>{f.description}</TableCell>
                    <TableCell className="font-semibold">{formatCurrency(f.amount)}</TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(f.dueDate)}</TableCell>
                    <TableCell>
                      <FeeStatusBadge status={f.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <FeeRowActions fee={f} />
                    </TableCell>
                  </TableRow>
                );
              })}
              {fees.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="py-8 text-center text-sm text-muted-foreground">
                    No fee records yet. Click "Add fee" to issue your first invoice.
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
