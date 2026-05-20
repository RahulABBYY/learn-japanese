"use client";

import { useLiveQuery } from "dexie-react-hooks";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { recentWrongAnswers } from "@/lib/quiz/attempts";
import { recentJournalEntries } from "@/lib/study/journal";

export function WeakPointsView() {
  const wrong = useLiveQuery(() => recentWrongAnswers(50), []);
  const journal = useLiveQuery(() => recentJournalEntries(24), []);

  if (!wrong || !journal) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">Loading…</CardContent>
      </Card>
    );
  }

  if (wrong.length === 0 && journal.length === 0) {
    return (
      <EmptyState
        motif="daruma"
        title="Your weak-points shelf is empty"
        blurb="Run a listening, reading, practice, or mock set and anything you miss or tag as shaky will land here."
      />
    );
  }

  return (
    <div className="space-y-5">
      {journal.length > 0 && (
        <section className="space-y-3">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Manual journal
            </h2>
            <p className="text-xs text-muted-foreground">
              One-tap notes from reading, listening, phrases, or anywhere else you felt shaky.
            </p>
          </div>
          {journal.map((entry) => (
            <Card key={`${entry.sourceType}-${entry.sourceId}-${entry.kind}`}>
              <CardContent className="space-y-2 p-4 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="muted">{entry.sourceType}</Badge>
                  <Badge variant="muted">{entry.kind}</Badge>
                  <Badge variant="muted">{entry.count}x</Badge>
                </div>
                <p className="font-medium leading-snug">{entry.prompt}</p>
                {entry.route && (
                  <Link href={entry.route} className="text-xs font-medium text-primary hover:underline">
                    Reopen source
                  </Link>
                )}
                <p className="text-[10px] text-muted-foreground">
                  last tagged {new Date(entry.lastMarkedAt).toLocaleString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </section>
      )}

      {wrong.length > 0 && (
        <section className="space-y-3">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Quiz misses
            </h2>
            <p className="text-xs text-muted-foreground">
              {wrong.length} unique misses across recent quiz sessions.
            </p>
          </div>
          {wrong.map((item, index) => (
            <Card key={`${item.prompt}-${index}`}>
              <CardContent className="space-y-1 p-4 text-sm">
                <p className="font-medium leading-snug">{item.prompt}</p>
                <div className="text-xs">
                  <Badge variant="muted" className="mr-1.5">
                    you: {item.userAnswer || "—"}
                  </Badge>
                  <Badge variant="muted">correct: {item.correctAnswer}</Badge>
                </div>
                <p className="text-[10px] text-muted-foreground">
                  last seen {new Date(item.finishedAt).toLocaleString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </section>
      )}
    </div>
  );
}
