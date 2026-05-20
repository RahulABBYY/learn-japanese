"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Layers, ListChecks, Plane, Settings, Type } from "lucide-react";
import { cn } from "@/lib/utils";
import { GlobalSearchTrigger } from "./global-search";

interface NavItem {
  href: string;
  label: string;
  icon: typeof Home;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Home", icon: Home },
  { href: "/kana", label: "Kana", icon: Type },
  { href: "/flashcards", label: "Cards", icon: Layers },
  { href: "/quiz", label: "Quiz", icon: ListChecks },
  { href: "/phrases", label: "Phrases", icon: Plane },
];

function isActive(currentPath: string, itemHref: string): boolean {
  if (itemHref === "/") return currentPath === "/";
  return currentPath === itemHref || currentPath.startsWith(itemHref + "/");
}

export function MobileBottomNav() {
  const pathname = usePathname() ?? "/";
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/60 bg-background/92 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70 md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <ul className="grid grid-cols-5 gap-1 px-2 py-2">
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "relative flex h-12 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-medium transition-all",
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-card/80 hover:text-foreground",
                )}
                aria-current={active ? "page" : undefined}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function DesktopSideNav() {
  const pathname = usePathname() ?? "/";
  return (
    <aside
      aria-label="Primary"
      className="hidden md:fixed md:inset-y-0 md:left-0 md:z-40 md:flex md:w-72 md:flex-col md:border-r md:border-border/60 md:bg-background/85 md:backdrop-blur-xl"
    >
      <div className="space-y-4 px-6 pb-4 pt-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary text-lg font-bold text-primary-foreground shadow-sm">
            に
          </span>
          <span>
            <span className="block text-base font-semibold tracking-tight">Nihongo N5</span>
            <span className="jp-display block text-lg text-primary/80">日本語</span>
          </span>
        </Link>
        <GlobalSearchTrigger />
      </div>

      <nav className="flex-1 px-3 py-2">
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-card hover:text-foreground",
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-border/60 px-3 py-3">
        <Link
          href="/settings"
          className={cn(
            "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-colors",
            isActive(pathname, "/settings")
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:bg-card hover:text-foreground",
          )}
        >
          <Settings className="h-4 w-4" aria-hidden="true" />
          <span>Settings</span>
        </Link>
      </div>
    </aside>
  );
}

export function MobileTopBar() {
  return (
    <header
      className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/60 bg-background/92 px-4 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70 md:hidden"
      style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
    >
      <Link href="/" className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-2xl bg-primary text-sm font-bold text-primary-foreground shadow-sm">
          に
        </span>
        <span>
          <span className="block text-sm font-semibold tracking-tight">Nihongo N5</span>
          <span className="jp-display block text-xs text-primary/80">日本語</span>
        </span>
      </Link>
      <div className="flex items-center gap-2">
        <GlobalSearchTrigger mobile />
        <Link
          href="/settings"
          aria-label="Settings"
          className="grid h-9 w-9 place-items-center rounded-full border border-border/70 bg-card/80 text-muted-foreground hover:text-foreground"
        >
          <Settings className="h-5 w-5" aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}
