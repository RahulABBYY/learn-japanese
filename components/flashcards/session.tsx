"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowRight, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { dayNumber } from "@/lib/date";
import { getDb, type VocabCard } from "@/lib/db/schema";
import type { FsrsGrade } from "@/lib/srs/fsrs";
import { buildDueQueue, summarizeQueue } from "@/lib/srs/queue";
import { applyGrade } from "@/lib/srs/session";
import { buildMinedSentence } from "@/lib/study/mining";
import { unlockedGrammarIdsForDay } from "@/lib/study/roadmap";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings-store";
import { FlashcardView } from "./card-view";
import { GradeBar } from "./grade-bar";
import { SeedBanner } from "./seed-banner";

export function FlashcardSession() {
  const settings = useSettingsStore((state) => state.settings);
  const loaded = useSettingsStore((state) => state.loaded);
  const load = useSettingsStore((state) => state.load);
  const summary = useLiveQuery(() => summarizeQueue(), []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-4">
      {!summary || !loaded ? (
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">Loading…</CardContent>
        </Card>
      ) : summary.total === 0 ? (
        <SeedBanner variant="empty" />
      ) : (
        <ReviewLoop
          newCap={settings.dailyNewCards}
          reviewCap={settings.dailyReviewCap}
          totalInDeck={summary.total}
          startDate={settings.startDate}
        />
      )}
    </div>
  );
}

function ReviewLoop({
  newCap,
  reviewCap,
  totalInDeck,
  startDate,
}: {
  newCap: number;
  reviewCap: number;
  totalInDeck: number;
  startDate: string;
}) {
  const [queue, setQueue] = useState<VocabCard[] | null>(null);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [grading, setGrading] = useState(false);
  const [mode, setMode] = useState<"classic" | "mining">("mining");
  const [sessionGrades, setSessionGrades] = useState<Record<FsrsGrade, number>>({
    again: 0,
    hard: 0,
    good: 0,
    easy: 0,
  });

  const refresh = useCallback(async () => {
    const nextQueue = await buildDueQueue({ newCap, reviewCap });
    setQueue(nextQueue);
    setIndex(0);
    setFlipped(false);
  }, [newCap, reviewCap]);

  useEffect(() => {
    let cancelled = false;
    buildDueQueue({ newCap, reviewCap }).then((nextQueue) => {
      if (cancelled) return;
      setQueue(nextQueue);
      setIndex(0);
      setFlipped(false);
    });
    return () => {
      cancelled = true;
    };
  }, [newCap, reviewCap]);

  const current = queue?.[index] ?? null;
  const remaining = queue ? Math.max(0, queue.length - index) : 0;
  const finished = queue !== null && queue.length > 0 && index >= queue.length;
  const minedSentence = current
    ? buildMinedSentence(current, unlockedGrammarIdsForDay(dayNumber(startDate)))
    : null;

  async function grade(value: FsrsGrade) {
    if (!current || grading) return;
    setGrading(true);
    try {
      await applyGrade(current, value);
      setSessionGrades((state) => ({ ...state, [value]: state[value] + 1 }));
      const updated = await getDb().vocabCards.get(current.id!);
      const stillDueNow = !!updated && updated.due <= Date.now() && updated.state !== 0;
      setQueue((existing) => {
        if (!existing) return existing;
        const next = existing.slice();
        if (stillDueNow && updated) {
          next[index] = updated;
          next.push(updated);
          next.splice(index, 1);
        } else {
          next.splice(index, 1);
        }
        return next;
      });
      setFlipped(false);
    } finally {
      setGrading(false);
    }
  }

  if (queue === null) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">Building queue…</CardContent>
      </Card>
    );
  }

  if (queue.length === 0) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-emerald-600" />
            <CardTitle>Nothing due right now</CardTitle>
          </div>
          <CardDescription>
            You cleared the stack. Either take the win or raise the new-card cap in Settings.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Deck size: <span className="font-medium text-foreground">{totalInDeck}</span> cards.
          </p>
          <Link
            href="/flashcards/stats"
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            See deck stats <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </CardContent>
      </Card>
    );
  }

  if (finished || !current) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-emerald-600" />
            <CardTitle>Session complete</CardTitle>
          </div>
          <CardDescription>
            again {sessionGrades.again} · hard {sessionGrades.hard} · good {sessionGrades.good} · easy {sessionGrades.easy}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button type="button" onClick={refresh}>
            Build new queue
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
        <div>
          <span>
            Card {index + 1} · <span className="font-medium text-foreground">{remaining} left</span>
          </span>
          <span className="ml-3">
            {sessionGrades.again} | {sessionGrades.hard} | {sessionGrades.good} | {sessionGrades.easy}
          </span>
        </div>
        <div className="inline-flex rounded-full border border-border bg-card p-1">
          {(["classic", "mining"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setMode(value)}
              className={cn(
                "rounded-full px-3 py-1 transition-colors",
                mode === value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {value === "classic" ? "Classic" : "Sentence mining"}
            </button>
          ))}
        </div>
      </div>

      <FlashcardView
        card={current}
        flipped={flipped}
        mode={mode}
        minedSentence={minedSentence}
        onFlip={() => setFlipped((value) => !value)}
      />

      <GradeBar onGrade={grade} disabled={!flipped || grading} />
      {!flipped && (
        <p className="text-center text-xs text-muted-foreground">
          Flip the card to grade it.
        </p>
      )}
    </div>
  );
}
