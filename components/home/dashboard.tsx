"use client";

import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowRight, Calendar, Flame, ListChecks, Type, Layers, Plane } from "lucide-react";
import { useEffect, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useSettingsStore } from "@/stores/settings-store";
import { getDb } from "@/lib/db/schema";
import {
  daysUntilExam,
  dayNumber,
  formatDate,
  todayIso,
  TOTAL_PREP_DAYS,
} from "@/lib/date";

interface QuickLink {
  href: string;
  title: string;
  blurb: string;
  icon: typeof Type;
}

const QUICK_LINKS: QuickLink[] = [
  { href: "/kana", title: "Kana", blurb: "Hiragana & Katakana drills", icon: Type },
  { href: "/flashcards", title: "Flashcards", blurb: "SRS vocabulary reviews", icon: Layers },
  { href: "/quiz", title: "Quiz", blurb: "Mock N5 questions", icon: ListChecks },
  { href: "/phrases", title: "Phrases", blurb: "Travel & survival phrases", icon: Plane },
];

function computeStreak(dates: string[]): number {
  if (dates.length === 0) return 0;
  const set = new Set(dates);
  let streak = 0;
  const cursor = new Date();
  for (;;) {
    const yyyy = cursor.getFullYear();
    const mm = String(cursor.getMonth() + 1).padStart(2, "0");
    const dd = String(cursor.getDate()).padStart(2, "0");
    const iso = `${yyyy}-${mm}-${dd}`;
    if (set.has(iso)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      if (streak === 0 && iso === todayIso()) {
        cursor.setDate(cursor.getDate() - 1);
        continue;
      }
      break;
    }
  }
  return streak;
}

export function HomeDashboard() {
  const settings = useSettingsStore((s) => s.settings);
  const loaded = useSettingsStore((s) => s.loaded);
  const load = useSettingsStore((s) => s.load);

  useEffect(() => {
    void load();
  }, [load]);

  const dueCount = useLiveQuery(async () => {
    if (typeof window === "undefined") return 0;
    return getDb().vocabCards.where("due").belowOrEqual(Date.now()).count();
  }, []);

  const newCardsCount = useLiveQuery(async () => {
    if (typeof window === "undefined") return 0;
    return getDb().vocabCards.where("state").equals(0).count();
  }, []);

  const totalCards = useLiveQuery(async () => {
    if (typeof window === "undefined") return 0;
    return getDb().vocabCards.count();
  }, []);

  const streakDates = useLiveQuery(async () => {
    if (typeof window === "undefined") return [];
    const log = await getDb().streakLog.toArray();
    return log.filter((e) => e.cardsReviewed > 0).map((e) => e.date);
  }, []);

  const day = useMemo(() => dayNumber(settings.startDate), [settings.startDate]);
  const examDays = useMemo(() => daysUntilExam(settings.examDate), [settings.examDate]);
  const streak = useMemo(() => computeStreak(streakDates ?? []), [streakDates]);

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <p className="text-sm text-muted-foreground">
          {formatDate(todayIso())}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          こんにちは, Rahul
        </h1>
        <p className="text-sm text-muted-foreground">
          {loaded ? `Day ${day} of ${TOTAL_PREP_DAYS}` : "Loading…"}
          {loaded && examDays >= 0 && (
            <span className="ml-2">· {examDays} days to JLPT N5</span>
          )}
        </p>
      </header>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile label="Streak" value={streak} suffix={streak === 1 ? "day" : "days"} icon={<Flame className="h-4 w-4" />} />
        <StatTile label="Due now" value={dueCount ?? 0} suffix="cards" icon={<Layers className="h-4 w-4" />} />
        <StatTile label="New" value={newCardsCount ?? 0} suffix="cards" icon={<ListChecks className="h-4 w-4" />} />
        <StatTile label="Deck" value={totalCards ?? 0} suffix="total" icon={<Calendar className="h-4 w-4" />} />
      </section>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle>Today&apos;s review</CardTitle>
              <CardDescription>
                {dueCount && dueCount > 0
                  ? `${dueCount} card${dueCount === 1 ? "" : "s"} ready · daily goal ${settings.dailyNewCards} new`
                  : (totalCards ?? 0) === 0
                    ? "No cards yet — Phase 3 will seed the N5 vocab deck."
                    : "Nothing due right now. Come back later."}
              </CardDescription>
            </div>
            <Badge variant="muted">SRS</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <Link
            href="/flashcards"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            Open flashcards <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </CardContent>
      </Card>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Quick links
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {QUICK_LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <Link key={link.href} href={link.href} className="group">
                <Card className="h-full transition-colors group-hover:border-foreground/20 group-hover:bg-accent/40">
                  <CardHeader className="flex-row items-center gap-3 space-y-0">
                    <span className="grid h-10 w-10 place-items-center rounded-md bg-secondary text-secondary-foreground">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="flex-1">
                      <CardTitle>{link.title}</CardTitle>
                      <CardDescription>{link.blurb}</CardDescription>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

interface StatTileProps {
  label: string;
  value: number;
  suffix?: string;
  icon: React.ReactNode;
}

function StatTile({ label, value, suffix, icon }: StatTileProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {icon}
        <span>{label}</span>
      </div>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="text-2xl font-semibold tabular-nums">{value}</span>
        {suffix && <span className="text-xs text-muted-foreground">{suffix}</span>}
      </div>
    </div>
  );
}
