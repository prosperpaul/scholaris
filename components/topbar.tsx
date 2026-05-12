import Link from "next/link";
import { LogOut, GraduationCap, Search } from "lucide-react";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Button } from "./ui/button";
import { initials } from "@/lib/utils";
import { signOut } from "@/app/login/actions";
import type { SessionUser } from "@/lib/supabase/auth";
import { MobileNav } from "./mobile-nav";
import { TopbarSearch } from "./topbar-search";
import { ThemeToggle } from "./theme-toggle";

export function Topbar({ user }: { user: SessionUser }) {
  return (
    <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur-md">
      <div className="flex h-14 items-center gap-3 px-4 md:px-6">
        <div className="flex items-center gap-2 md:hidden">
          <MobileNav role={user.role} />
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg brand-gradient text-white shadow-sm">
              <GraduationCap className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold">Scholaris</span>
          </div>
        </div>
        <div className="hidden flex-1 max-w-md md:block">
          <TopbarSearch />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/search"
            className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground md:hidden"
            aria-label="Search"
          >
            <Search className="h-4 w-4" />
          </Link>
          <ThemeToggle />
          <Link
            href="/profile"
            className="flex items-center gap-3 rounded-full p-1 pr-3 transition-colors hover:bg-accent"
          >
            <Avatar>
              <AvatarFallback className="brand-gradient text-white">
                {initials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium leading-tight">{user.name}</p>
              <p className="text-xs capitalize text-muted-foreground">{user.role}</p>
            </div>
          </Link>
          <form action={signOut}>
            <Button type="submit" variant="ghost" size="icon" aria-label="Sign out">
              <LogOut className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
