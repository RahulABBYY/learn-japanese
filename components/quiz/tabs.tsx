"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/quiz", label: "Lessons" },
  { href: "/quiz/practice", label: "Practice" },
  { href: "/quiz/mock", label: "Mock" },
  { href: "/quiz/listening", label: "Listening" },
  { href: "/quiz/reading", label: "Reading" },
  { href: "/quiz/review", label: "Weak points" },
];

export function QuizTabs() {
  const pathname = usePathname() ?? "/quiz";
  return (
    <nav aria-label="Quiz modes" className="flex gap-1 overflow-x-auto rounded-lg border border-border bg-card p-1">
      {TABS.map((tab) => {
        const active =
          tab.href === "/quiz"
            ? pathname === "/quiz" || pathname.startsWith("/quiz/grammar")
            : pathname.startsWith(tab.href);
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
  );
}
