"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Play, RotateCcw, Timer, Trophy, X } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScopeToggles, ScriptSwitch } from "./script-switch";
import { useKanaStore } from "@/stores/kana-store";
import { buildOptions, pickRandom, scopedKana } from "@/lib/kana/scope";
import { recordKanaAnswer } from "@/lib/kana/progress";
import type { KanaCharacter } from "@/lib/data/kana";
import { cn } from "@/lib/utils";

const DURATIONS = [30, 60, 90] as const;

type Phase = "idle" | "running" | "done";

interface Trial {
  prompt: KanaCharacter;
  options: KanaCharacter[];
}

interface AttemptLog {
  char: string;
  romaji: string;
  correct: boolean;
}

function nextTrial(pool: KanaCharacter[]): Trial {
  const prompt = pickRandom(pool);
  return { prompt, options: buildOptions(prompt, pool, 4) };
}

export function SpeedDrill() {
  const script = useKanaStore((s) => s.script);
  const includeDakuten = useKanaStore((s) => s.includeDakuten);
  const includeYouon = useKanaStore((s) => s.includeYouon);

  const pool = useMemo(
    () => scopedKana({ script, includeDakuten, includeYouon }),
    [script, includeDakuten, includeYouon],
  );

  const [duration, setDuration] = useState<number>(60);
  const [phase, setPhase] = useState<Phase>("idle");
  const [remaining, setRemaining] = useState<number>(60);
  const [trial, setTrial] = useState<Trial | null>(null);
  const [log, setLog] = useState<AttemptLog[]>([]);
  const intervalRef = useRef<number | null>(null);

  const start = useCallback(() => {
    setLog([]);
    setRemaining(duration);
    setTrial(nextTrial(pool));
    setPhase("running");
  }, [duration, pool]);

  useEffect(() => () => {
    if (intervalRef.current) window.clearInterval(intervalRef.current);
  }, []);

  useEffect(() => {
    if (phase !== "running") return;
    intervalRef.current = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          window.clearInterval(intervalRef.current!);
          intervalRef.current = null;
          setPhase("done");
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    };
  }, [phase]);

  function answer(romaji: string) {
    if (!trial || phase !== "running") return;
    const right = romaji === trial.prompt.romaji;
    setLog((l) => [
      ...l,
      { char: trial.prompt.char, romaji: trial.prompt.romaji, correct: right },
    ]);
    void recordKanaAnswer(trial.prompt.char, trial.prompt.script, right);
    setTrial(nextTrial(pool));
  }

  const total = log.length;
  const right = log.filter((a) => a.correct).length;
  const wrong = total - right;
  const missed = log.filter((a) => !a.correct);
  const cpm = total > 0 ? Math.round((right / Math.max(1, duration - remaining)) * 60) : 0;

  return (
    <div className="space-y-4">
      <ScriptSwitch />
      <ScopeToggles />

      {phase === "idle" && (
        <Card>
          <CardHeader>
            <CardTitle>Speed drill</CardTitle>
            <CardDescription>
              Answer as many kana as you can before the timer runs out.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs uppercase tracking-wider text-muted-foreground">
                Duration
              </label>
              <div className="grid grid-cols-3 gap-2">
                {DURATIONS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDuration(d)}
                    className={cn(
                      "rounded-md border px-3 py-2 text-sm font-medium",
                      duration === d
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-muted-foreground hover:bg-accent",
                    )}
                  >
                    {d}s
                  </button>
                ))}
              </div>
            </div>
            <Button type="button" onClick={start} disabled={pool.length === 0}>
              <Play className="h-4 w-4" />
              Start ({pool.length} kana in pool)
            </Button>
          </CardContent>
        </Card>
      )}

      {phase === "running" && trial && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="flex items-center gap-2">
                <Timer className="h-4 w-4" /> {remaining}s
              </CardTitle>
              <div className="text-xs text-muted-foreground">
                <span className="font-medium text-foreground">{right}</span> correct ·{" "}
                <span className="font-medium text-foreground">{wrong}</span> wrong
              </div>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full bg-primary transition-all duration-1000 ease-linear"
                style={{ width: `${(remaining / duration) * 100}%` }}
              />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid h-44 place-items-center rounded-2xl border border-border bg-card">
              <span className="jp text-7xl leading-none">{trial.prompt.char}</span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {trial.options.map((opt) => (
                <button
                  key={opt.romaji}
                  type="button"
                  onClick={() => answer(opt.romaji)}
                  className="rounded-lg border border-border bg-card px-3 py-3 text-sm font-medium hover:border-foreground/30 hover:bg-accent active:bg-accent/80"
                >
                  {opt.romaji}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {phase === "done" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-4 w-4" /> Time
            </CardTitle>
            <CardDescription>Score breakdown</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-3 text-center">
              <Stat label="Correct" value={right} />
              <Stat label="Wrong" value={wrong} />
              <Stat label="Per minute" value={cpm} />
            </div>

            {missed.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Missed ({missed.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {missed.map((m, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-1 text-xs"
                    >
                      <X className="h-3 w-3 text-rose-500" aria-hidden="true" />
                      <span className="jp">{m.char}</span>
                      <span className="text-muted-foreground">{m.romaji}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button type="button" onClick={start} className="flex-1">
                <RotateCcw className="h-4 w-4" />
                Again
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setPhase("idle")}
                className="flex-1"
              >
                <Check className="h-4 w-4" />
                Done
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <p className="text-2xl font-semibold tabular-nums">{value}</p>
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
    </div>
  );
}
