"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/flashcards", label: "Review" },
  { href: "/flashcards/stats", label: "Stats" },
  { href: "/flashcards/browse", label: "Browse" },
];

export function FlashcardsHeader() {
  const pathname = usePathname() ?? "/flashcards";
  return (
    <div className="space-y-3">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Flashcards</h1>
        <p className="text-sm text-muted-foreground">
          N5 vocabulary via FSRS spaced repetition, now with sentence-mining mode for in-context recall.
        </p>
      </header>
      <nav aria-label="Flashcards modes" className="flex gap-1 overflow-x-auto rounded-lg border border-border bg-card p-1">
        {TABS.map((tab) => {
          const active =
            tab.href === "/flashcards" ? pathname === "/flashcards" : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex-1 whitespace-nowrap rounded-md px-3 py-2 text-center text-sm font-medium transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
              aria-current={active ? "page" : undefined}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
