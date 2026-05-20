"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/kana", label: "Table" },
  { href: "/kana/recognize", label: "Recognize" },
  { href: "/kana/write", label: "Write" },
  { href: "/kana/speed", label: "Speed" },
];

export function KanaTabs() {
  const pathname = usePathname() ?? "/kana";
  return (
    <nav aria-label="Kana modes" className="flex gap-1 overflow-x-auto rounded-lg border border-border bg-card p-1">
      {TABS.map((tab) => {
        const active =
          tab.href === "/kana" ? pathname === "/kana" : pathname.startsWith(tab.href);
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
