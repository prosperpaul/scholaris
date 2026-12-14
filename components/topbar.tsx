import Link from "next/link";
import { CalendarRange, LogOut, Search } from "lucide-react";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Button } from "./ui/button";
import { initials } from "@/lib/utils";
import { signOut } from "@/app/login/actions";
import type { SessionUser } from "@/lib/supabase/auth";
import type { Term } from "@/lib/types";
import { MobileNav } from "./mobile-nav";
import { TopbarSearch } from "./topbar-search";
import { ThemeToggle } from "./theme-toggle";
import { Logo } from "./logo";

export function Topbar({ user, currentTerm }: { user: SessionUser; currentTerm: Term | null }) {
  return (
    <header className="sticky top-0 z-30 border-b-[2.5px] border-outline bg-background/90 backdrop-blur-md">
      <div className="flex h-[4.75rem] items-center gap-3 px-4 md:px-8">
        <div className="flex items-center gap-2 md:hidden">
          <MobileNav role={user.role} />
          <Logo href={`/${user.role}`} />
        </div>
        <div className="hidden max-w-md flex-1 md:block">
          <TopbarSearch />
        </div>
        <div className="ml-auto flex items-center gap-2">
          {currentTerm && (
            <span className="hidden items-center gap-1.5 rounded-full border-2 border-outline bg-sky px-3 py-1.5 font-display text-sm font-semibold text-sky-foreground shadow-pop-sm lg:inline-flex">
              <CalendarRange className="h-3.5 w-3.5" />
              {currentTerm.name} · {currentTerm.sessionName}
            </span>
          )}
          <Link
            href="/search"
            className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground md:hidden"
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
              <AvatarFallback className="border-2 border-outline bg-bubblegum font-display text-sm font-semibold text-bubblegum-foreground">
                {initials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="hidden text-right sm:block">
              <p className="font-display text-[15px] font-semibold leading-tight">{user.name}</p>
              <p className="text-[11px] font-semibold capitalize text-muted-foreground">{user.role}</p>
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
