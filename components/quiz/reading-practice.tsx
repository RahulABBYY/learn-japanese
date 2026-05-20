"use client";

import { useState } from "react";
import { BookOpenText, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { READING_N5 } from "@/lib/data/reading-n5";
import { saveQuizAttempt } from "@/lib/quiz/attempts";
import { WeakPointActions } from "@/components/study/weak-point-actions";
import { cn } from "@/lib/utils";

type SelectedState = { answer: string; correct: boolean } | null;

export function ReadingPractice() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<SelectedState>(null);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [results, setResults] = useState<Array<{ q: string; userAnswer: string; correctAnswer: string; correct: boolean }>>([]);

  const current = READING_N5[index];
  const finished = index >= READING_N5.length;

  async function choose(answer: string) {
    if (!current || selected) return;
    const correct = answer === current.answer;
    setSelected({ answer, correct });
    setResults((existing) => [
      ...existing,
      {
        q: `${current.title}: ${current.prompt}`,
        userAnswer: answer,
        correctAnswer: current.answer,
        correct,
      },
    ]);
  }

  async function next() {
    const nextIndex = index + 1;
    if (nextIndex >= READING_N5.length) {
      await saveQuizAttempt({ type: "reading-comp", startedAt, results });
    }
    setIndex(nextIndex);
    setSelected(null);
  }

  function restart() {
    setIndex(0);
    setSelected(null);
    setStartedAt(Date.now());
    setResults([]);
  }

  if (finished) {
    const correct = results.filter((item) => item.correct).length;
    return (
      <Card>
        <CardHeader>
          <CardTitle>Reading set complete</CardTitle>
          <CardDescription>
            {correct} / {results.length} right. Your misses and manual notes now feed Weak Points.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            {results.map((item) => (
              <div key={item.q} className="rounded-2xl border border-border/70 bg-card/80 p-3 text-sm">
                <p className="font-medium">{item.q}</p>
                <p className={cn("mt-1 text-xs", item.correct ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400")}>
                  You: {item.userAnswer} · Correct: {item.correctAnswer}
                </p>
              </div>
            ))}
          </div>
          <Button type="button" onClick={restart}>
            <RotateCcw className="h-4 w-4" />
            Read another set
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!current) return null;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-border/60 bg-card/80">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <BookOpenText className="h-4 w-4 text-primary" />
              {current.title}
            </CardTitle>
            <CardDescription>
              {current.category} · passage {index + 1} / {READING_N5.length}
            </CardDescription>
          </div>
          <Badge variant="muted">Reading</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 p-5">
        <div className="rounded-2xl border border-border/70 bg-secondary/25 p-4">
          <p className="jp whitespace-pre-line text-lg leading-8">{current.passage}</p>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium">{current.prompt}</p>
          <div className="grid gap-2">
            {current.options.map((option) => {
              const isChosen = selected?.answer === option;
              const isCorrect = option === current.answer;
              return (
                <button
                  key={option}
                  type="button"
                  disabled={selected !== null}
                  onClick={() => void choose(option)}
                  className={cn(
                    "rounded-2xl border border-border/70 bg-card/80 px-4 py-3 text-left text-sm transition-colors",
                    selected && isCorrect && "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30",
                    selected && isChosen && !isCorrect && "border-rose-500 bg-rose-50 dark:bg-rose-950/30",
                    !selected && "hover:border-primary/30 hover:bg-accent/40",
                  )}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        {selected && (
          <div className="space-y-3 rounded-2xl border border-border/70 bg-secondary/30 p-4">
            <p className={cn("text-sm font-medium", selected.correct ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400")}>
              {selected.correct ? "Correct" : `Correct answer: ${current.answer}`}
            </p>
            <p className="text-sm text-muted-foreground">{current.explanation}</p>
            <WeakPointActions
              sourceType="reading"
              sourceId={current.id}
              prompt={`${current.title}: ${current.prompt}`}
              route="/quiz/reading"
              tags={[current.category]}
            />
            <Button type="button" onClick={() => void next()}>
              {index + 1 === READING_N5.length ? "Finish set" : "Next passage"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
