"use client";

import { useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScopeToggles, ScriptSwitch } from "./script-switch";
import { KanaTtsButton } from "./tts-button";
import { StrokeSvg } from "./stroke-svg";
import { useKanaStore } from "@/stores/kana-store";
import { pickRandom, scopedKana } from "@/lib/kana/scope";
import { recordKanaAnswer } from "@/lib/kana/progress";
import type { KanaCharacter } from "@/lib/data/kana";
import { cn } from "@/lib/utils";

export function WritePractice() {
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
      <WriteSession key={`${script}-${includeDakuten}-${includeYouon}`} pool={pool} />
    </div>
  );
}

function WriteSession({ pool }: { pool: KanaCharacter[] }) {
  const [current, setCurrent] = useState<KanaCharacter>(() => pickRandom(pool));
  const [reveal, setReveal] = useState(false);
  const [showNumbers, setShowNumbers] = useState(true);
  const [seen, setSeen] = useState(0);
  const [correct, setCorrect] = useState(0);

  function advance(wasCorrect: boolean) {
    setSeen((s) => s + 1);
    if (wasCorrect) setCorrect((c) => c + 1);
    void recordKanaAnswer(current.char, current.script, wasCorrect);
    setCurrent(pickRandom(pool));
    setReveal(false);
  }

  const code =
    current.codepoint ??
    current.baseChar?.codePointAt(0)?.toString(16).padStart(5, "0") ??
    "00000";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Trace it</CardTitle>
        <CardDescription>
          Look at the prompt, trace on paper, then reveal the stroke order to self-mark.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Marked correct{" "}
            <span className="font-medium text-foreground">{correct}/{seen}</span>
          </span>
          <span>Pool: {pool.length}</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col items-center gap-2">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Prompt</p>
            <div className="relative grid h-44 w-44 place-items-center rounded-2xl border border-border bg-card">
              <span className="jp text-7xl leading-none">{current.char}</span>
              <KanaTtsButton
                text={current.char}
                className="absolute right-2 top-2 h-9 w-9"
                ariaLabel={`Play ${current.char}`}
              />
            </div>
            <p className="text-xs text-muted-foreground">{current.romaji}</p>
          </div>

          <div className="flex flex-col items-center gap-2">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Stroke order
            </p>
            {reveal ? (
              <>
                <StrokeSvg
                  codepoint={code}
                  showNumbers={showNumbers}
                  ariaLabel={`Stroke order for ${current.char}`}
                  className="h-44 w-44 rounded-2xl border border-border bg-card"
                />
                <button
                  type="button"
                  onClick={() => setShowNumbers((v) => !v)}
                  className="text-xs text-muted-foreground underline-offset-2 hover:underline"
                >
                  {showNumbers ? "Hide numbers" : "Show numbers"}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setReveal(true)}
                className="grid h-44 w-44 place-items-center rounded-2xl border border-dashed border-border bg-card/50 text-sm text-muted-foreground hover:bg-accent/40"
              >
                Tap to reveal
              </button>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            className={cn(
              "flex-1 border-rose-500/40 hover:bg-rose-100 hover:text-rose-900 dark:hover:bg-rose-950/40 dark:hover:text-rose-200",
            )}
            disabled={!reveal}
            onClick={() => advance(false)}
          >
            <X className="h-4 w-4" />
            Missed
          </Button>
          <Button
            type="button"
            className="flex-1"
            disabled={!reveal}
            onClick={() => advance(true)}
          >
            <Check className="h-4 w-4" />
            Got it
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
