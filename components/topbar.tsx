import Link from "next/link";
import { LogOut, Search } from "lucide-react";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Button } from "./ui/button";
import { initials } from "@/lib/utils";
import { signOut } from "@/app/login/actions";
import type { SessionUser } from "@/lib/supabase/auth";
import { MobileNav } from "./mobile-nav";
import { TopbarSearch } from "./topbar-search";
import { ThemeToggle } from "./theme-toggle";
import { Logo } from "./logo";

export function Topbar({ user }: { user: SessionUser }) {
  return (
    <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur-md">
      <div className="flex h-16 items-center gap-3 px-4 md:px-8">
        <div className="flex items-center gap-2 md:hidden">
          <MobileNav role={user.role} />
          <Logo href={`/${user.role}`} />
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
            className="flex items-center gap-2.5 rounded-full border border-transparent p-1 pr-3 transition-colors hover:border-border hover:bg-card"
          >
            <Avatar>
              <AvatarFallback className="bg-foreground text-[11px] text-background">
                {initials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium leading-tight">{user.name}</p>
              <p className="text-[11px] capitalize text-muted-foreground">{user.role}</p>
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
