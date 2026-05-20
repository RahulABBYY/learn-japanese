"use client";

import { useMemo, useRef, useState } from "react";
import { Check, X, RotateCcw } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScopeToggles, ScriptSwitch } from "./script-switch";
import { KanaTtsButton } from "./tts-button";
import { useKanaStore } from "@/stores/kana-store";
import { buildOptions, pickRandom, scopedKana } from "@/lib/kana/scope";
import { recordKanaAnswer } from "@/lib/kana/progress";
import type { KanaCharacter } from "@/lib/data/kana";
import { cn } from "@/lib/utils";

interface Trial {
  prompt: KanaCharacter;
  options: KanaCharacter[];
}

function nextTrial(pool: KanaCharacter[]): Trial {
  const prompt = pickRandom(pool);
  return { prompt, options: buildOptions(prompt, pool, 4) };
}

export function RecognizeDrill() {
  const script = useKanaStore((s) => s.script);
  const includeDakuten = useKanaStore((s) => s.includeDakuten);
  const includeYouon = useKanaStore((s) => s.includeYouon);

  const pool = useMemo(
    () => scopedKana({ script, includeDakuten, includeYouon }),
    [script, includeDakuten, includeYouon],
  );

  return (
    <div className="space-y-4">
      <ScriptSwitch />
      <ScopeToggles />
      <RecognizeSession key={`${script}-${includeDakuten}-${includeYouon}`} pool={pool} />
    </div>
  );
}

function RecognizeSession({ pool }: { pool: KanaCharacter[] }) {
  const [trial, setTrial] = useState<Trial>(() => nextTrial(pool));
  const [picked, setPicked] = useState<string | null>(null);
  const [seen, setSeen] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const advanceTimer = useRef<number | null>(null);

  const showFeedback = picked !== null;
  const isRight = picked !== null && picked === trial.prompt.romaji;

  function answer(romaji: string) {
    if (picked !== null) return;
    setPicked(romaji);
    const right = romaji === trial.prompt.romaji;
    setSeen((s) => s + 1);
    if (right) {
      setCorrect((c) => c + 1);
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }
    void recordKanaAnswer(trial.prompt.char, trial.prompt.script, right);
    advanceTimer.current = window.setTimeout(
      () => {
        setTrial(nextTrial(pool));
        setPicked(null);
        advanceTimer.current = null;
      },
      right ? 450 : 900,
    );
  }

  function reset() {
    if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
    setSeen(0);
    setCorrect(0);
    setStreak(0);
    setTrial(nextTrial(pool));
    setPicked(null);
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle>Pick the romaji</CardTitle>
          <CardDescription>
            Tap the correct reading. Per-char accuracy is tracked in your local DB.
          </CardDescription>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={reset} aria-label="Reset">
          <RotateCcw className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Score <span className="font-medium text-foreground">{correct}/{seen}</span>
          </span>
          <span>
            Streak <span className="font-medium text-foreground">{streak}</span>
          </span>
          <span>Pool: {pool.length}</span>
        </div>

        <div className="flex flex-col items-center gap-3">
          <div className="relative grid h-44 w-44 place-items-center rounded-2xl border border-border bg-card">
            <span className="jp text-7xl leading-none">{trial.prompt.char}</span>
            <KanaTtsButton
              text={trial.prompt.char}
              className="absolute right-2 top-2 h-9 w-9"
              ariaLabel={`Play ${trial.prompt.char}`}
            />
          </div>
          {showFeedback && (
            <p
              className={cn(
                "flex items-center gap-1.5 text-sm font-medium",
                isRight ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400",
              )}
              role="status"
              aria-live="polite"
            >
              {isRight ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
              {isRight ? "Right" : `Was ${trial.prompt.romaji}`}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {trial.options.map((opt) => {
            const isCorrect = opt.romaji === trial.prompt.romaji;
            const wasPicked = picked === opt.romaji;
            return (
              <button
                key={opt.romaji}
                type="button"
                onClick={() => answer(opt.romaji)}
                disabled={showFeedback}
                className={cn(
                  "rounded-lg border border-border bg-card px-3 py-3 text-sm font-medium transition-colors disabled:cursor-default",
                  showFeedback && isCorrect && "border-emerald-500 bg-emerald-100 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200",
                  showFeedback && wasPicked && !isCorrect && "border-rose-500 bg-rose-100 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200",
                  !showFeedback && "hover:border-foreground/30 hover:bg-accent active:bg-accent/80",
                )}
              >
                {opt.romaji}
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
