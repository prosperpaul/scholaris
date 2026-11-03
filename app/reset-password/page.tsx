import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { AuthShell, FormAlert } from "@/components/auth-shell";
import { updatePassword } from "./actions";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthShell
      title={
        <>
          Choose a new <span className="text-primary">password.</span>
        </>
      }
      description="You're signed in via your reset link. Pick a password you'll remember this time."
      footer={
        <Link href="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
          Back to sign in
        </Link>
      }
    >
      {params.error && <FormAlert>{params.error}</FormAlert>}
      <form action={updatePassword} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="password">New password</Label>
          <PasswordInput id="password" name="password" required minLength={6} placeholder="At least 6 characters" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm">Confirm password</Label>
          <PasswordInput id="confirm" name="confirm" required minLength={6} placeholder="Type it again" />
        </div>
        <Button type="submit" size="lg" className="w-full">
          Set new password
        </Button>
      </form>
    </AuthShell>
  );
}
