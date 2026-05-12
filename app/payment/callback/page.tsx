import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DashboardShell } from "@/components/dashboard-shell";
import { requireUser } from "@/lib/supabase/auth";
import { verifyAndMarkPaid } from "@/app/student/actions";

export default async function PaymentCallbackPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; trxref?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  // Paystack sends both ?reference= and ?trxref= — use either.
  const reference = params.reference ?? params.trxref;

  let outcome: { ok: boolean; error?: string; alreadyPaid?: boolean };
  if (!reference) {
    outcome = { ok: false, error: "Missing transaction reference in URL." };
  } else {
    outcome = await verifyAndMarkPaid(reference);
  }

  const portalHref =
    user.role === "parent" ? "/parent/fees" :
    user.role === "student" ? "/student/fees" :
    `/${user.role}`;

  return (
    <DashboardShell user={user}>
      <div className="mx-auto flex max-w-md flex-col items-center pt-8">
        <Card className="w-full">
          <CardHeader className="text-center">
            {outcome.ok ? (
              <>
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10">
                  <CheckCircle2 className="h-7 w-7 text-emerald-600" />
                </div>
                <CardTitle>Payment successful</CardTitle>
                <CardDescription>
                  {outcome.alreadyPaid
                    ? "This invoice was already marked paid — no double charge."
                    : "Your fee has been recorded as paid. A receipt should arrive in your email shortly."}
                </CardDescription>
              </>
            ) : (
              <>
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
                  <XCircle className="h-7 w-7 text-destructive" />
                </div>
                <CardTitle>Payment not completed</CardTitle>
                <CardDescription>{outcome.error}</CardDescription>
              </>
            )}
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Button asChild>
              <Link href={portalHref}>Back to fees</Link>
            </Button>
            {!outcome.ok && (
              <p className="text-center text-xs text-muted-foreground">
                If the money left your account, contact your school admin with reference:
                <br />
                <span className="font-mono">{reference ?? "—"}</span>
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
