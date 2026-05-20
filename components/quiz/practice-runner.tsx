"use client";

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Play } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SelectNative } from "@/components/ui/select-native";
import { Label } from "@/components/ui/label";
import { getDb } from "@/lib/db/schema";
import { buildPracticeSet } from "@/lib/quiz/generators";
import type { Question } from "@/lib/quiz/types";
import { QuizRunner } from "./quiz-runner";

const SIZES = [5, 10, 15, 20] as const;

type Section = "mixed" | "grammar" | "vocab" | "kana";

export function PracticeRunner() {
  const vocab = useLiveQuery(() => getDb().vocabCards.toArray(), []);
  const [size, setSize] = useState<number>(10);
  const [section, setSection] = useState<Section>("mixed");
  const [session, setSession] = useState<{ questions: Question[]; key: string } | null>(null);

  function start() {
    const v = vocab ?? [];
    const set = buildPracticeSet({
      vocab: v,
      count: size,
      composition:
        section === "grammar"
          ? { grammar: size, vocab: 0, kana: 0 }
          : section === "vocab"
            ? { grammar: 0, vocab: size, kana: 0 }
            : section === "kana"
              ? { grammar: 0, vocab: 0, kana: size }
              : undefined,
    });
    setSession({ questions: set, key: `practice-${Date.now()}` });
  }

  if (session) {
    return <QuizRunner questions={session.questions} sessionKey={session.key} title="Practice" />;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick practice</CardTitle>
        <CardDescription>
          Mixed by default. Vocab MCQs draw from your seeded N5 deck; if empty, vocab questions are skipped.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="practice-section">Focus</Label>
            <SelectNative
              id="practice-section"
              value={section}
              onChange={(e) => setSection(e.target.value as Section)}
            >
              <option value="mixed">Mixed (vocab + grammar + kana)</option>
              <option value="grammar">Grammar only</option>
              <option value="vocab">Vocab only</option>
              <option value="kana">Kana only</option>
            </SelectNative>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="practice-size">Questions</Label>
            <SelectNative
              id="practice-size"
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
            >
              {SIZES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </SelectNative>
          </div>
        </div>
        {section !== "grammar" && (!vocab || vocab.length === 0) && (
          <p className="text-xs text-amber-600 dark:text-amber-500">
            Vocab deck is empty. Seed it from the Flashcards tab to enable vocab questions.
          </p>
        )}
        <Button type="button" onClick={start}>
          <Play className="h-4 w-4" />
          Start
        </Button>
      </CardContent>
    </Card>
  );
}
