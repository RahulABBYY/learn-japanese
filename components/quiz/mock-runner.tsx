"use client";

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Play, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getDb } from "@/lib/db/schema";
import { buildPracticeSet } from "@/lib/quiz/generators";
import type { Question } from "@/lib/quiz/types";
import { QuizRunner } from "./quiz-runner";

const MOCK_TOTAL = 30;
const MOCK_TIME_MS = 30 * 60 * 1000;
const MOCK_COMP = { vocab: 15, grammar: 10, kana: 5 };

export function MockRunner() {
  const vocab = useLiveQuery(() => getDb().vocabCards.toArray(), []);
  const [session, setSession] = useState<{ questions: Question[]; key: string } | null>(null);

  function start() {
    const v = vocab ?? [];
    const set = buildPracticeSet({ vocab: v, count: MOCK_TOTAL, composition: MOCK_COMP });
    setSession({ questions: set, key: `mock-${Date.now()}` });
  }

  if (session) {
    return (
      <QuizRunner
        questions={session.questions}
        timeLimitMs={MOCK_TIME_MS}
        sessionKey={session.key}
        title="N5 Mock"
      />
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>N5 Mock test</CardTitle>
        <CardDescription>
          {MOCK_TOTAL} questions · {MOCK_TIME_MS / 60000} minutes · {MOCK_COMP.vocab} vocab · {MOCK_COMP.grammar} grammar · {MOCK_COMP.kana} kana.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {(!vocab || vocab.length < 30) && (
          <div className="flex items-start gap-2 rounded-md border border-amber-500/40 bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              Vocab deck has {vocab?.length ?? 0} cards. Seed the full N5 deck from Flashcards
              for a representative mock test.
            </div>
          </div>
        )}
        <ul className="text-xs text-muted-foreground space-y-1">
          <li>· Timer counts down from 30:00; the test ends automatically at zero.</li>
          <li>· You cannot skip back to previous questions.</li>
          <li>· Final score breakdown by section appears at the end.</li>
        </ul>
        <Button type="button" onClick={start}>
          <Play className="h-4 w-4" />
          Start the mock
        </Button>
      </CardContent>
    </Card>
  );
}
