"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Check, X, ArrowRight, RotateCcw, Timer } from "lucide-react";
import type { AnsweredQuestion, Question } from "@/lib/quiz/types";
import { checkAnswer, logQuizAttempt } from "@/lib/quiz/attempts";
import { cn } from "@/lib/utils";

interface QuizRunnerProps {
  questions: Question[];
  onDone?: (answered: AnsweredQuestion[]) => void;
  timeLimitMs?: number;
  /** Forces a fresh session when changed. */
  sessionKey?: string;
  title?: string;
  noLog?: boolean;
}

interface RunnerState {
  index: number;
  answers: AnsweredQuestion[];
  picked: string | null;
  fillValue: string;
  startedAt: number;
  questionStart: number;
  finished: boolean;
}

function initialState(questions: Question[], now: number): RunnerState {
  return {
    index: 0,
    answers: [],
    picked: null,
    fillValue: "",
    startedAt: now,
    questionStart: now,
    finished: questions.length === 0,
  };
}

export function QuizRunner(props: QuizRunnerProps) {
  return <QuizSession key={props.sessionKey ?? "default"} {...props} />;
}

function QuizSession({
  questions,
  onDone,
  timeLimitMs,
  title,
  noLog,
}: QuizRunnerProps) {
  const [state, setState] = useState<RunnerState>(() => initialState(questions, Date.now()));
  const [remainingMs, setRemainingMs] = useState<number | null>(timeLimitMs ?? null);
  const tickRef = useRef<number | null>(null);
  const loggedRef = useRef(false);

  useEffect(() => {
    if (!timeLimitMs) return;
    if (state.finished) return;
    tickRef.current = window.setInterval(() => {
      setRemainingMs((r) => {
        const next = (r ?? 0) - 1000;
        if (next <= 0) {
          if (tickRef.current) window.clearInterval(tickRef.current);
          tickRef.current = null;
          setState((s) => ({ ...s, finished: true }));
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
      tickRef.current = null;
    };
  }, [timeLimitMs, state.finished]);

  useEffect(() => {
    if (!state.finished || loggedRef.current) return;
    loggedRef.current = true;
    if (!noLog && state.answers.length > 0) {
      void logQuizAttempt(state.answers, state.startedAt);
    }
    onDone?.(state.answers);
  }, [state.finished, state.answers, state.startedAt, onDone, noLog]);

  const q = questions[state.index];

  const submit = useCallback(
    (answer: string) => {
      if (!q) return;
      setState((s) => {
        if (s.picked !== null) return s;
        const correct = checkAnswer(q, answer);
        const entry: AnsweredQuestion = {
          question: q,
          userAnswer: answer,
          correct,
          msTaken: Date.now() - s.questionStart,
        };
        return {
          ...s,
          picked: answer,
          answers: [...s.answers, entry],
          fillValue: answer,
        };
      });
    },
    [q],
  );

  const advance = useCallback(() => {
    setState((s) => {
      const nextIndex = s.index + 1;
      const finished = nextIndex >= questions.length;
      return {
        ...s,
        index: nextIndex,
        picked: null,
        fillValue: "",
        questionStart: Date.now(),
        finished,
      };
    });
  }, [questions.length]);

  if (state.finished) {
    return <ResultsView answers={state.answers} title={title} />;
  }

  if (!q) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">No questions available.</CardContent>
      </Card>
    );
  }

  const showFeedback = state.picked !== null;
  const isRight = state.picked !== null && checkAnswer(q, state.picked);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Question {state.index + 1} / {questions.length}
        </span>
        {remainingMs !== null && (
          <span className="inline-flex items-center gap-1.5">
            <Timer className="h-3.5 w-3.5" />
            {formatTime(remainingMs)}
          </span>
        )}
        {title && <span className="text-foreground/80">{title}</span>}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <CardTitle className="text-base font-medium leading-snug">
              {q.prompt}
            </CardTitle>
            <Badge variant="muted">{q.section}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {q.type === "mcq" && q.options ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {q.options.map((opt) => {
                const isCorrect = opt === q.correctAnswer;
                const wasPicked = state.picked === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={showFeedback}
                    onClick={() => submit(opt)}
                    className={cn(
                      "rounded-lg border border-border bg-card px-3 py-3 text-left text-sm transition-colors disabled:cursor-default",
                      showFeedback && isCorrect && "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40",
                      showFeedback && wasPicked && !isCorrect && "border-rose-500 bg-rose-50 dark:bg-rose-950/40",
                      !showFeedback && "hover:border-foreground/30 hover:bg-accent",
                    )}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          ) : (
            <FillField
              value={state.fillValue}
              disabled={showFeedback}
              onChange={(v) => setState((s) => ({ ...s, fillValue: v }))}
              onSubmit={(v) => submit(v.trim())}
            />
          )}

          {showFeedback && (
            <div className="space-y-2 rounded-lg border border-border bg-secondary/40 p-3">
              <p
                className={cn(
                  "flex items-center gap-1.5 text-sm font-medium",
                  isRight ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400",
                )}
              >
                {isRight ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
                {isRight ? "Correct" : `Answer: ${q.correctAnswer}`}
              </p>
              {q.explanation && <p className="text-xs text-muted-foreground">{q.explanation}</p>}
              <Button type="button" size="sm" onClick={advance}>
                {state.index + 1 >= questions.length ? (
                  <>
                    Finish <Check className="h-4 w-4" />
                  </>
                ) : (
                  <>
                    Next <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function FillField({
  value,
  onChange,
  onSubmit,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: (v: string) => void;
  disabled?: boolean;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!disabled && value.trim()) onSubmit(value);
      }}
      className="flex gap-2"
    >
      <Input
        type="text"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Type your answer"
        autoFocus
      />
      <Button type="submit" disabled={disabled || !value.trim()}>
        Submit
      </Button>
    </form>
  );
}

function ResultsView({ answers, title }: { answers: AnsweredQuestion[]; title?: string }) {
  const correct = answers.filter((a) => a.correct).length;
  const total = answers.length;
  const wrong = answers.filter((a) => !a.correct);
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const bySection = Object.entries(
    answers.reduce<Record<string, { total: number; right: number }>>((acc, a) => {
      const s = a.question.section;
      if (!acc[s]) acc[s] = { total: 0, right: 0 };
      acc[s].total += 1;
      if (a.correct) acc[s].right += 1;
      return acc;
    }, {}),
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{title ?? "Quiz complete"}</CardTitle>
          <CardDescription>
            Score logged to your local DB. Wrong answers below feed the Weak Points review.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-semibold tabular-nums">
              {correct} / {total}
            </span>
            <span className="text-sm text-muted-foreground">{pct}%</span>
          </div>
          {bySection.length > 1 && (
            <div>
              <p className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">
                By section
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {bySection.map(([s, v]) => (
                  <div key={s} className="rounded-md border border-border bg-card p-2 text-xs">
                    <p className="font-medium capitalize">{s}</p>
                    <p className="text-muted-foreground">
                      {v.right} / {v.total}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
          <Button type="button" variant="outline" onClick={() => window.location.reload()}>
            <RotateCcw className="h-4 w-4" />
            Try another set
          </Button>
        </CardContent>
      </Card>

      {wrong.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Missed ({wrong.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {wrong.map((a, i) => (
              <div key={i} className="rounded-md border border-border bg-card p-3">
                <p className="font-medium">{a.question.prompt}</p>
                <p className="mt-1 text-xs">
                  <span className="text-rose-600 dark:text-rose-400">You: {a.userAnswer || "—"}</span>{" "}
                  · <span className="text-emerald-600 dark:text-emerald-400">Correct: {a.question.correctAnswer}</span>
                </p>
                {a.question.explanation && (
                  <p className="mt-1 text-xs text-muted-foreground">{a.question.explanation}</p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function formatTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
