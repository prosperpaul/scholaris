import { Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { Cloud, Mascot, Star, Sun } from "@/components/cartoon/art";
import { requireUser } from "@/lib/supabase/auth";
import { signOut } from "@/app/login/actions";

/** Where new signups wait until an admin gives them a role. */
export default async function PendingPage() {
  const user = await requireUser("pending");
  const first = user.name.split(" ")[0];

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-gradient-to-b from-sky via-secondary to-background px-5 py-6">
      <Sun className="absolute right-6 top-6 h-24 w-24" />
      <Cloud className="absolute left-[6%] top-24 h-12 w-24 motion-safe:animate-drift" />
      <Cloud className="absolute right-[24%] top-40 hidden h-10 w-20 motion-safe:animate-drift-slow sm:block" />
      <Logo />

      <div className="relative flex flex-1 items-center justify-center py-10">
        <div className="sticker w-full max-w-md rounded-[2rem] bg-card p-8 text-center motion-safe:animate-pop-in">
          <div className="relative mx-auto h-32 w-32">
            <Mascot wave className="h-32 w-32 motion-safe:animate-float" />
            <Star className="absolute -right-3 top-0 h-9 w-9 motion-safe:animate-wiggle" />
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold">Welcome, {first}! 👋</h1>
          <p className="mt-3 font-semibold text-muted-foreground">
            Your account is ready. The school admin just needs to say whether you&apos;re a pupil, parent, teacher or
            librarian — then your dashboard opens up.
          </p>
          <div className="mx-auto mt-5 flex w-fit items-center gap-2 rounded-full border-[2.5px] border-outline bg-sun px-4 py-1.5 font-display text-sm font-semibold text-sun-foreground shadow-pop-sm">
            <Clock className="h-4 w-4" /> Waiting for access
          </div>
          <p className="mt-5 text-sm font-semibold text-muted-foreground">
            Signed in as {user.email}. Check back later, or ask the school office to approve you.
          </p>
          <form action={signOut} className="mt-6">
            <Button type="submit" variant="outline">
              Sign out
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
