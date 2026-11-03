import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell, FormAlert } from "@/components/auth-shell";
import { requestPasswordReset } from "./actions";

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthShell
      title={
        <>
          Reset your <span className="text-primary">password.</span>
        </>
      }
      description="Enter the email tied to your account and we'll send a link to set a new password."
      footer={
        <>
          Remembered it?{" "}
          <Link href="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      {params.error && <FormAlert>{params.error}</FormAlert>}
      {params.notice === "sent" && (
        <FormAlert tone="success">
          Check your inbox — if an account exists for that email, a reset link is on its way.
        </FormAlert>
      )}
      <form action={requestPasswordReset} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required placeholder="you@school.edu" />
        </div>
        <Button type="submit" size="lg" className="w-full">
          Send reset link
        </Button>
      </form>
    </AuthShell>
  );
}
