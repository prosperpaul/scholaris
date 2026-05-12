import Link from "next/link";
import { GraduationCap, ShieldCheck, UserCog, UsersRound } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { signIn } from "./actions";
import { getOptionalUser } from "@/lib/supabase/auth";
import { redirect } from "next/navigation";

const roles = [
  { id: "admin", label: "Admin", icon: ShieldCheck, description: "Full control" },
  { id: "teacher", label: "Teacher", icon: UserCog, description: "Mark attendance, enter results" },
  { id: "student", label: "Student", icon: GraduationCap, description: "View grades & fees" },
  { id: "parent", label: "Parent", icon: UsersRound, description: "Track your child" },
] as const;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const params = await searchParams;
  const user = await getOptionalUser();
  if (user) redirect(`/${user.role}`);

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_minmax(420px,500px)]">
      <div className="relative hidden flex-col justify-between overflow-hidden p-12 text-white lg:flex">
        <div className="absolute inset-0 brand-gradient" />
        <div className="float-orb absolute -left-32 -top-32 h-96 w-96 rounded-full bg-white/15 blur-3xl" />
        <div className="float-orb absolute -bottom-40 -right-32 h-[28rem] w-[28rem] rounded-full bg-white/10 blur-3xl" style={{ animationDelay: "4s" }} />
        <div className="absolute inset-0 bg-grid opacity-[0.07]" />

        <div className="relative flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="text-lg font-semibold">Scholaris</span>
        </div>
        <div className="relative space-y-5">
          <h1 className="text-5xl font-semibold leading-[1.05] tracking-tight">
            One platform for your <br />
            <span className="bg-gradient-to-r from-white via-white to-white/70 bg-clip-text text-transparent">
              entire school.
            </span>
          </h1>
          <p className="max-w-md text-white/80">
            Track attendance, publish results, collect fees via Paystack, and share timetables — all
            from a single dashboard your teachers, students, and parents will love.
          </p>
          <div className="flex flex-wrap gap-2 pt-4">
            {roles.map((r) => {
              const Icon = r.icon;
              return (
                <span
                  key={r.id}
                  className="glass inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium !border-white/20 text-white"
                >
                  <Icon className="h-3.5 w-3.5" />
                  {r.label}
                </span>
              );
            })}
          </div>
        </div>
        <p className="relative text-xs text-white/60">
          Powered by Supabase · Paystack · Next.js 15
        </p>
      </div>

      <div className="relative flex items-center justify-center bg-background p-6">
        <div className="absolute inset-0 bg-grid opacity-50" />
        <Card className="relative w-full max-w-md border-border/60 shadow-xl">
          <CardHeader>
            <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl brand-gradient text-white shadow-lg shadow-primary/30 lg:hidden">
              <GraduationCap className="h-5 w-5" />
            </div>
            <CardTitle className="text-2xl tracking-tight">
              Welcome <span className="brand-gradient-text">back</span>
            </CardTitle>
            <CardDescription>Sign in to continue to your dashboard.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {params.error && (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
                {params.error}
              </div>
            )}
            {params.notice === "check_email" && (
              <div className="rounded-md border border-primary/30 bg-primary/10 p-3 text-xs text-primary">
                Check your email for a confirmation link before signing in.
              </div>
            )}

            <form action={signIn} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" required placeholder="you@scholaris.edu" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <PasswordInput id="password" name="password" required placeholder="••••••••" />
              </div>
              <Button type="submit" className="w-full">
                Sign in
              </Button>
            </form>

            <div className="text-center text-xs text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link href="/signup" className="font-medium text-primary hover:underline">
                Create one
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
