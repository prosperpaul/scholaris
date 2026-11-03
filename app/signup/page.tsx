import Link from "next/link";
import { ArrowRight, BookOpenCheck, GraduationCap, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { AuthShell, FormAlert } from "@/components/auth-shell";
import { signUp } from "@/app/login/actions";

const roles = [
  { id: "student", label: "Student", hint: "Grades, fees & timetable", icon: GraduationCap },
  { id: "teacher", label: "Teacher", hint: "Attendance & results", icon: BookOpenCheck },
  { id: "parent", label: "Parent", hint: "Follow your child", icon: UsersRound },
] as const;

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
      description="Create your account in under a minute. Admins can adjust roles later from the dashboard."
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
        <fieldset className="space-y-2">
          <legend className="mb-2 text-[13px] font-medium">I am a…</legend>
          <div className="grid grid-cols-3 gap-2">
            {roles.map((r, i) => {
              const Icon = r.icon;
              return (
                <label
                  key={r.id}
                  className="group relative flex cursor-pointer flex-col gap-2 rounded-md border bg-card p-3 transition-colors hover:border-foreground/30 has-[:checked]:border-primary has-[:checked]:bg-primary/[0.05] has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-primary/15"
                >
                  <input
                    type="radio"
                    name="role"
                    value={r.id}
                    defaultChecked={i === 0}
                    className="peer sr-only"
                  />
                  <Icon className="h-4 w-4 text-muted-foreground peer-checked:text-primary" />
                  <span className="text-sm font-medium leading-none">{r.label}</span>
                  <span className="hidden text-[11px] leading-snug text-muted-foreground sm:block">
                    {r.hint}
                  </span>
                  <span className="absolute right-2.5 top-2.5 h-3.5 w-3.5 rounded-full border border-input bg-background peer-checked:border-[4px] peer-checked:border-primary" />
                </label>
              );
            })}
          </div>
          <p className="pt-1 text-xs text-muted-foreground">
            Admin accounts are created by existing admins.
          </p>
        </fieldset>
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
