"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { Layers, Flame, Brain, RotateCw, TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { deckStats } from "@/lib/srs/queue";
import { getDb } from "@/lib/db/schema";
import { SeedBanner } from "./seed-banner";
import { VOCAB_N5_COUNT } from "@/lib/data/vocab-n5";
import { cn } from "@/lib/utils";

const HEATMAP_WEEKS = 13;

interface DayCell {
  iso: string;
  count: number;
}

function buildHeatmap(streak: { date: string; cardsReviewed: number }[]): DayCell[][] {
  const map = new Map(streak.map((r) => [r.date, r.cardsReviewed]));
  // 13 weeks ending today; columns = weeks, rows = days (Sun..Sat)
  const today = new Date();
  const endSunday = new Date(today);
  endSunday.setDate(endSunday.getDate() - endSunday.getDay() + 6); // upcoming Sat to align column end
  const start = new Date(endSunday);
  start.setDate(start.getDate() - HEATMAP_WEEKS * 7 + 1);

  const cells: DayCell[][] = [];
  const cursor = new Date(start);
  for (let w = 0; w < HEATMAP_WEEKS; w += 1) {
    const week: DayCell[] = [];
    for (let d = 0; d < 7; d += 1) {
      const iso = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(cursor.getDate()).padStart(2, "0")}`;
      week.push({ iso, count: map.get(iso) ?? 0 });
      cursor.setDate(cursor.getDate() + 1);
    }
    cells.push(week);
  }
  return cells;
}

function heatClass(count: number): string {
  if (count === 0) return "bg-secondary/40";
  if (count < 10) return "bg-emerald-200 dark:bg-emerald-950/40";
  if (count < 30) return "bg-emerald-300 dark:bg-emerald-900/60";
  if (count < 60) return "bg-emerald-400 dark:bg-emerald-800/70";
  return "bg-emerald-500 dark:bg-emerald-700/80";
}

export function FlashcardStats() {
  const stats = useLiveQuery(() => deckStats(), []);
  const streak = useLiveQuery(() => getDb().streakLog.toArray(), []);

  if (!stats || !streak) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">Loading stats…</CardContent>
      </Card>
    );
  }

  if (stats.total === 0) {
    return <SeedBanner variant="empty" />;
  }

  const heatmap = buildHeatmap(streak);
  const totalDays = streak.length;
  const totalReviewed = streak.reduce((acc, r) => acc + r.cardsReviewed, 0);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Stat label="Total" value={stats.total} icon={<Layers className="h-4 w-4" />} />
        <Stat label="New" value={stats.new} icon={<Layers className="h-4 w-4" />} />
        <Stat label="Learning" value={stats.learning} icon={<Brain className="h-4 w-4" />} />
        <Stat label="Young" value={stats.young} icon={<TrendingUp className="h-4 w-4" />} />
        <Stat label="Mature" value={stats.mature} icon={<Flame className="h-4 w-4" />} />
        <Stat label="Relearning" value={stats.relearning} icon={<RotateCw className="h-4 w-4" />} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Retention</CardTitle>
          <CardDescription>
            Reviews that didn&apos;t lapse, across the lifetime of the deck.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-semibold tabular-nums">
              {(stats.retention * 100).toFixed(0)}%
            </span>
            <span className="text-xs text-muted-foreground">
              {stats.total - stats.new} cards have at least one review
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Review heatmap</CardTitle>
          <CardDescription>
            Last {HEATMAP_WEEKS} weeks · {totalDays} active days · {totalReviewed} grades
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-1">
            <div className="flex flex-col justify-around text-[9px] text-muted-foreground">
              <span>S</span>
              <span>M</span>
              <span>W</span>
              <span>F</span>
            </div>
            <div className="flex gap-1 overflow-x-auto pb-1">
              {heatmap.map((week, wi) => (
                <div key={wi} className="flex flex-col gap-1">
                  {week.map((day) => (
                    <div
                      key={day.iso}
                      title={`${day.iso}: ${day.count} grades`}
                      className={cn("h-3 w-3 rounded-sm border border-border/30", heatClass(day.count))}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 text-[10px] text-muted-foreground">
            <span>Less</span>
            <div className="flex gap-1">
              <span className={cn("h-3 w-3 rounded-sm border border-border/30", heatClass(0))} />
              <span className={cn("h-3 w-3 rounded-sm border border-border/30", heatClass(5))} />
              <span className={cn("h-3 w-3 rounded-sm border border-border/30", heatClass(15))} />
              <span className={cn("h-3 w-3 rounded-sm border border-border/30", heatClass(45))} />
              <span className={cn("h-3 w-3 rounded-sm border border-border/30", heatClass(80))} />
            </div>
            <span>More</span>
          </div>
        </CardContent>
      </Card>

      {stats.total < VOCAB_N5_COUNT && (
        <SeedBanner variant="partial" current={stats.total} />
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted-foreground">
        {icon}
        <span>{label}</span>
      </div>
      <p className="mt-1.5 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}
