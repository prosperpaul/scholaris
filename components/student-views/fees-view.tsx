"use client";

import { useState, useTransition } from "react";
import { CreditCard } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/ui/stat-card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FeeStatusBadge } from "@/components/ui/status-badge";
import { startFeePayment } from "@/app/student/actions";
import type { FeeRecord } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";

export function FeesView({ fees, readOnly = false }: { fees: FeeRecord[]; readOnly?: boolean }) {
  const [paying, setPaying] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const total = fees.reduce((s, f) => s + f.amount, 0);
  const paid = fees.filter((f) => f.status === "paid").reduce((s, f) => s + f.amount, 0);
  const due = total - paid;

  const onPay = (feeId: string) => {
    setError(null);
    setPaying(feeId);
    const fd = new FormData();
    fd.set("feeId", feeId);
    startTransition(async () => {
      const res = await startFeePayment(fd);
      if (!res.ok) {
        setError(res.error ?? "Could not start payment.");
        setPaying(null);
        return;
      }
      if (res.authorization_url) {
        window.location.href = res.authorization_url;
      }
    });
  };

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total billed" value={formatCurrency(total)} />
        <StatCard label="Paid" value={formatCurrency(paid)} tone="success" />
        <StatCard
          label="Outstanding"
          value={formatCurrency(due)}
          tone={due === 0 ? "success" : "destructive"}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Invoices</CardTitle>
          <CardDescription>
            {readOnly
              ? "Your child's fee invoices for this academic year."
              : "Click Pay now to settle an invoice via Paystack. Receipts are emailed automatically."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-3 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
              {error}
            </div>
          )}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Description</TableHead>
                <TableHead>Term</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Due</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fees.map((f) => (
                <TableRow key={f.id}>
                  <TableCell className="font-medium">{f.description}</TableCell>
                  <TableCell className="text-muted-foreground">{f.term}</TableCell>
                  <TableCell className="font-semibold">{formatCurrency(f.amount)}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(f.dueDate)}</TableCell>
                  <TableCell>
                    <FeeStatusBadge status={f.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    {f.status === "paid" ? (
                      <span className="text-xs text-muted-foreground">
                        {f.paidAt ? `Paid ${formatDate(f.paidAt)}` : "—"}
                      </span>
                    ) : (
                      <Button
                        size="sm"
                        disabled={paying === f.id}
                        onClick={() => onPay(f.id)}
                      >
                        <CreditCard className="h-4 w-4" />
                        {paying === f.id ? "Redirecting…" : "Pay now"}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {fees.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-sm text-muted-foreground">
                    No invoices yet.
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
