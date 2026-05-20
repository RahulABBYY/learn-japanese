"use client";

import Link from "next/link";
import { useEffect, useMemo, type ReactNode } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowRight, BookOpenText, Calendar, Flame, Headphones, Layers, ListChecks, Plane, Type } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getDb } from "@/lib/db/schema";
import { buildDailyPlan, getTaskCompletionMap, toggleDailyTask } from "@/lib/study/roadmap";
import { daysUntilExam, dayNumber, formatDate, todayIso, TOTAL_PREP_DAYS } from "@/lib/date";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings-store";
import { ExamRing } from "./exam-ring";

interface QuickLink {
  href: string;
  title: string;
  blurb: string;
  icon: typeof Type;
}

const QUICK_LINKS: QuickLink[] = [
  { href: "/kana", title: "Kana", blurb: "Hiragana and katakana drills", icon: Type },
  { href: "/flashcards", title: "Flashcards", blurb: "SRS reviews and sentence mining", icon: Layers },
  { href: "/quiz/listening", title: "Listening", blurb: "TTS dialogue clips and MCQs", icon: Headphones },
  { href: "/quiz/reading", title: "Reading", blurb: "Short N5 passages with questions", icon: BookOpenText },
  { href: "/quiz", title: "Grammar", blurb: "Lessons, practice, and mock tests", icon: ListChecks },
  { href: "/phrases", title: "Trip mode", blurb: "Travel phrases plus shadowing", icon: Plane },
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
  const settings = useSettingsStore((state) => state.settings);
  const loaded = useSettingsStore((state) => state.loaded);
  const load = useSettingsStore((state) => state.load);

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
    return log.filter((entry) => entry.cardsReviewed > 0).map((entry) => entry.date);
  }, []);

  const day = useMemo(() => dayNumber(settings.startDate), [settings.startDate]);
  const examDays = useMemo(() => daysUntilExam(settings.examDate), [settings.examDate]);
  const streak = useMemo(() => computeStreak(streakDates ?? []), [streakDates]);
  const plan = useMemo(
    () => buildDailyPlan({ day, dailyNewCards: settings.dailyNewCards }),
    [day, settings.dailyNewCards],
  );
  const completions = useLiveQuery(() => getTaskCompletionMap(todayIso()), [plan.day]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm text-muted-foreground">{formatDate(todayIso())}</p>
        <div className="space-y-1">
          <h1 className="jp-display text-4xl leading-none tracking-tight text-primary md:text-5xl">日本語</h1>
          <p className="text-base font-medium">Daily prep stack for Rahul</p>
          <p className="text-sm text-muted-foreground">
            {loaded ? `${plan.headline} · ${plan.phase}` : "Loading your study plan…"}
          </p>
        </div>
      </header>

      <Card className="overflow-hidden border-primary/15 bg-[radial-gradient(circle_at_top_left,hsl(var(--primary)/0.14),transparent_45%),linear-gradient(135deg,hsl(var(--card)),hsl(var(--card)))]">
        <CardContent className="grid gap-6 p-6 md:grid-cols-[16rem,1fr] md:items-center">
          <ExamRing day={day} totalDays={TOTAL_PREP_DAYS} streak={streak} examDays={examDays} />
          <div className="space-y-4">
            <div>
              <Badge variant="muted">Roadmap</Badge>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight">{plan.focus}</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                The dashboard now points at a real sequence: lesson, vocab, and the one drill that matters today.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatTile label="Streak" value={streak} suffix={streak === 1 ? "day" : "days"} icon={<Flame className="h-4 w-4" />} />
              <StatTile label="Due now" value={dueCount ?? 0} suffix="cards" icon={<Layers className="h-4 w-4" />} />
              <StatTile label="New" value={newCardsCount ?? 0} suffix="cards" icon={<ListChecks className="h-4 w-4" />} />
              <StatTile label="Deck" value={totalCards ?? 0} suffix="total" icon={<Calendar className="h-4 w-4" />} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle>Today stack</CardTitle>
              <CardDescription>{plan.phase} · check blocks off as you finish them</CardDescription>
            </div>
            <Badge variant="muted">Week {plan.week}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {plan.tasks.map((task) => {
            const done = completions?.has(task.id) ?? false;
            return (
              <div
                key={task.id}
                className={cn(
                  "flex flex-col gap-3 rounded-2xl border border-border/70 p-4 transition-colors sm:flex-row sm:items-center sm:justify-between",
                  done && "border-primary/20 bg-primary/5",
                )}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      aria-pressed={done}
                      onClick={() => void toggleDailyTask(task, { date: todayIso(), day: plan.day })}
                      className={cn(
                        "grid h-6 w-6 place-items-center rounded-full border text-xs transition-colors",
                        done
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border text-muted-foreground hover:border-primary/40",
                      )}
                    >
                      {done ? "✓" : ""}
                    </button>
                    <Badge variant="muted">{task.badge}</Badge>
                    <p className={cn("font-medium", done && "line-through decoration-primary/60")}>{task.title}</p>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{task.blurb}</p>
                </div>
                <Link
                  href={task.href}
                  className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                >
                  Open <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Review pulse</CardTitle>
          <CardDescription>
            {dueCount && dueCount > 0
              ? `${dueCount} card${dueCount === 1 ? "" : "s"} ready · daily goal ${settings.dailyNewCards} new`
              : (totalCards ?? 0) === 0
                ? "Seed the N5 deck to start the SRS loop."
                : "Nothing due right now. Enjoy the breathing room and hit the next roadmap block."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/flashcards" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
            Open flashcards <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </CardContent>
      </Card>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Quick links</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {QUICK_LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <Link key={link.href} href={link.href} className="group">
                <Card className="h-full transition-colors group-hover:border-primary/25 group-hover:bg-accent/40">
                  <CardHeader className="flex-row items-center gap-3 space-y-0">
                    <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary/10 text-primary">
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

function StatTile({
  label,
  value,
  suffix,
  icon,
}: {
  label: string;
  value: number;
  suffix?: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border/60 bg-background/80 p-4">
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
