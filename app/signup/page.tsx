import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { signUp } from "@/app/login/actions";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden p-6">
      <div className="absolute inset-0 brand-gradient opacity-[0.07]" />
      <div className="float-orb absolute -left-32 top-20 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
      <div className="float-orb absolute -right-24 bottom-20 h-80 w-80 rounded-full bg-sky-400/20 blur-3xl" style={{ animationDelay: "3s" }} />
      <Card className="relative w-full max-w-md border-border/60 shadow-xl">
        <CardHeader>
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl brand-gradient text-white shadow-lg shadow-primary/30">
            <GraduationCap className="h-5 w-5" />
          </div>
          <CardTitle className="text-2xl tracking-tight">
            Join <span className="brand-gradient-text">Scholaris</span>
          </CardTitle>
          <CardDescription>
            New users default to the student role. Admins can change roles from the dashboard later.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {params.error && (
            <div className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
              {params.error}
            </div>
          )}
          <form action={signUp} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <Input id="name" name="name" required placeholder="Ada Lovelace" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required placeholder="you@scholaris.edu" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <PasswordInput id="password" name="password" required minLength={6} placeholder="At least 6 characters" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">I am a…</Label>
              <select
                id="role"
                name="role"
                defaultValue="student"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="parent">Parent</option>
              </select>
              <p className="text-xs text-muted-foreground">
                Admin accounts are created by existing admins from the dashboard.
              </p>
            </div>
            <Button type="submit" className="w-full">
              Create account
            </Button>
          </form>
          <p className="mt-4 text-center text-xs text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
