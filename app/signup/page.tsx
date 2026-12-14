import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { AuthShell, FormAlert } from "@/components/auth-shell";
import { signUp } from "@/app/login/actions";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthShell
      title={
        <>
          Join <span className="text-primary">Scholaris.</span>
        </>
      }
      description="Create your account in under a minute. The school admin will then give you access as a pupil, parent, teacher or librarian."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      {params.error && <FormAlert>{params.error}</FormAlert>}
      <form action={signUp} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" name="name" required placeholder="Ada Okafor" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required placeholder="you@school.edu" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <PasswordInput id="password" name="password" required minLength={6} placeholder="At least 6 characters" />
        </div>
        <Button type="submit" size="lg" className="w-full">
          Create account <ArrowRight />
        </Button>
      </form>
    </AuthShell>
  );
}
