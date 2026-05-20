"use client";

import { useCallback, useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowRight, Trophy } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useSettingsStore } from "@/stores/settings-store";
import { getDb, type VocabCard } from "@/lib/db/schema";
import { buildDueQueue, summarizeQueue } from "@/lib/srs/queue";
import { applyGrade } from "@/lib/srs/session";
import type { FsrsGrade } from "@/lib/srs/fsrs";
import { FlashcardView } from "./card-view";
import { GradeBar } from "./grade-bar";
import { SeedBanner } from "./seed-banner";
import Link from "next/link";

export function FlashcardSession() {
  const settings = useSettingsStore((s) => s.settings);
  const loaded = useSettingsStore((s) => s.loaded);
  const load = useSettingsStore((s) => s.load);

  useEffect(() => {
    void load();
  }, [load]);

  const summary = useLiveQuery(() => summarizeQueue(), []);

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
        />
      )}
    </div>
  );
}

function ReviewLoop({
  newCap,
  reviewCap,
  totalInDeck,
}: {
  newCap: number;
  reviewCap: number;
  totalInDeck: number;
}) {
  const [queue, setQueue] = useState<VocabCard[] | null>(null);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [grading, setGrading] = useState(false);
  const [sessionGrades, setSessionGrades] = useState<Record<FsrsGrade, number>>({
    again: 0,
    hard: 0,
    good: 0,
    easy: 0,
  });

  const refresh = useCallback(async () => {
    const q = await buildDueQueue({ newCap, reviewCap });
    setQueue(q);
    setIndex(0);
    setFlipped(false);
  }, [newCap, reviewCap]);

  useEffect(() => {
    let cancelled = false;
    buildDueQueue({ newCap, reviewCap }).then((q) => {
      if (cancelled) return;
      setQueue(q);
      setIndex(0);
      setFlipped(false);
    });
    return () => {
      cancelled = true;
    };
  }, [newCap, reviewCap]);

  const current = queue && queue[index] ? queue[index] : null;
  const remaining = queue ? Math.max(0, queue.length - index) : 0;
  const finished = queue !== null && queue.length > 0 && index >= queue.length;

  async function grade(g: FsrsGrade) {
    if (!current || grading) return;
    setGrading(true);
    try {
      await applyGrade(current, g);
      setSessionGrades((s) => ({ ...s, [g]: s[g] + 1 }));
      // re-fetch the latest record (it may now be back in the queue if Again).
      const updated = await getDb().vocabCards.get(current.id!);
      const stillDueNow = !!updated && updated.due <= Date.now() && updated.state !== 0;
      setQueue((prev) => {
        if (!prev) return prev;
        const next = prev.slice();
        if (stillDueNow && updated) {
          next[index] = updated;
          // push to end of queue so we don't loop on the same card
          next.push(updated);
          // remove the current slot's duplicate later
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
        <CardContent className="p-6 text-sm text-muted-foreground">
          Building queue…
        </CardContent>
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
            Come back later, or open Settings to raise the daily new-cards cap.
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
            again {sessionGrades.again} · hard {sessionGrades.hard} · good {sessionGrades.good} ·
            easy {sessionGrades.easy}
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
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Card {index + 1} · <span className="font-medium text-foreground">{remaining} left</span>
        </span>
        <span>
          {sessionGrades.again} | {sessionGrades.hard} | {sessionGrades.good} | {sessionGrades.easy}
        </span>
      </div>

      <FlashcardView card={current} flipped={flipped} onFlip={() => setFlipped((f) => !f)} />

      <GradeBar onGrade={grade} disabled={!flipped || grading} />
      {!flipped && (
        <p className="text-center text-xs text-muted-foreground">
          Flip the card to grade it.
        </p>
      )}
    </div>
  );
}
