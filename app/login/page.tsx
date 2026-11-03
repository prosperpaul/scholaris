import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { AuthShell, FormAlert } from "@/components/auth-shell";
import { signIn } from "./actions";
import { getOptionalUser } from "@/lib/supabase/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const params = await searchParams;
  const user = await getOptionalUser();
  if (user) redirect(`/${user.role}`);

  return (
    <AuthShell
      title={
        <>
          Welcome <span className="text-primary">back.</span>
        </>
      }
      description="Sign in to continue to your dashboard."
      footer={
        <>
          New to Scholaris?{" "}
          <Link href="/signup" className="font-medium text-foreground underline-offset-4 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      {params.error && <FormAlert>{params.error}</FormAlert>}
      {params.notice === "check_email" && (
        <FormAlert tone="info">Check your email for a confirmation link before signing in.</FormAlert>
      )}

      <form action={signIn} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required placeholder="you@school.edu" />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link
              href="/forgot-password"
              className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput id="password" name="password" required placeholder="••••••••" />
        </div>
        <Button type="submit" size="lg" className="w-full">
          Sign in <ArrowRight />
        </Button>
      </form>
    </AuthShell>
  );
}
