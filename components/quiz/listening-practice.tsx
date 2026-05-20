"use client";

import { useEffect, useState } from "react";
import { Headphones, Play, RotateCcw, ScrollText, Volume2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LISTENING_N5 } from "@/lib/data/listening-n5";
import { saveQuizAttempt } from "@/lib/quiz/attempts";
import { useSettingsStore } from "@/stores/settings-store";
import { WeakPointActions } from "@/components/study/weak-point-actions";
import { cn } from "@/lib/utils";

type SelectedState = { answer: string; correct: boolean } | null;

function playDialogue(
  lines: Array<{ text: string }>,
  opts: { voiceURI?: string | null; rate?: number },
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  const voice =
    (opts.voiceURI && voices.find((item) => item.voiceURI === opts.voiceURI)) ||
    voices.find((item) => item.lang.toLowerCase().startsWith("ja"));

  synth.cancel();

  let index = 0;
  const run = () => {
    const line = lines[index];
    if (!line) return;
    const utterance = new SpeechSynthesisUtterance(line.text);
    utterance.lang = "ja-JP";
    utterance.rate = opts.rate ?? 0.9;
    if (voice) utterance.voice = voice;
    utterance.onend = () => {
      index += 1;
      if (index < lines.length) {
        window.setTimeout(run, 180);
      }
    };
    synth.speak(utterance);
  };

  run();
}

export function ListeningPractice() {
  const settings = useSettingsStore((state) => state.settings);
  const load = useSettingsStore((state) => state.load);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<SelectedState>(null);
  const [showScript, setShowScript] = useState(false);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [results, setResults] = useState<Array<{ q: string; userAnswer: string; correctAnswer: string; correct: boolean }>>([]);

  useEffect(() => {
    void load();
  }, [load]);

  const current = LISTENING_N5[index];
  const finished = index >= LISTENING_N5.length;

  async function choose(answer: string) {
    if (!current || selected) return;
    const correct = answer === current.answer;
    setSelected({ answer, correct });
    setShowScript(true);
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
    if (!current) return;
    const nextIndex = index + 1;
    if (nextIndex >= LISTENING_N5.length) {
      await saveQuizAttempt({ type: "listening-comp", startedAt, results });
    }
    setIndex(nextIndex);
    setSelected(null);
    setShowScript(false);
  }

  function restart() {
    setIndex(0);
    setSelected(null);
    setShowScript(false);
    setStartedAt(Date.now());
    setResults([]);
  }

  if (finished) {
    const correct = results.filter((item) => item.correct).length;
    return (
      <Card>
        <CardHeader>
          <CardTitle>Listening set complete</CardTitle>
          <CardDescription>
            {correct} / {results.length} right. Every run is logged to your local weak-point history.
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
            Run another set
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!current) return null;

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border/60 bg-card/80">
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Headphones className="h-4 w-4 text-primary" />
                {current.title}
              </CardTitle>
              <CardDescription>
                {current.scenario} · clip {index + 1} / {LISTENING_N5.length}
              </CardDescription>
            </div>
            <Badge variant="muted">Listening</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 p-5">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                playDialogue(current.lines, {
                  voiceURI: settings.ttsVoiceURI,
                  rate: settings.ttsRate,
                })
              }
            >
              <Play className="h-4 w-4" />
              Play normal
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                playDialogue(current.lines, {
                  voiceURI: settings.ttsVoiceURI,
                  rate: Math.max(0.6, settings.ttsRate - 0.2),
                })
              }
            >
              <Volume2 className="h-4 w-4" />
              Play slow
            </Button>
            <Button type="button" variant="ghost" onClick={() => setShowScript((value) => !value)}>
              <ScrollText className="h-4 w-4" />
              {showScript ? "Hide script" : "Show script"}
            </Button>
          </div>

          {showScript && (
            <div className="rounded-2xl border border-border/60 bg-secondary/30 p-4">
              <div className="space-y-2 text-sm">
                {current.lines.map((line) => (
                  <p key={`${current.id}-${line.speaker}-${line.text}`}>
                    <span className="mr-2 font-semibold text-primary">{line.speaker}</span>
                    <span className="jp">{line.text}</span>
                  </p>
                ))}
              </div>
            </div>
          )}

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
                sourceType="listening"
                sourceId={current.id}
                prompt={`${current.title}: ${current.prompt}`}
                route="/quiz/listening"
                tags={[current.scenario]}
              />
              <Button type="button" onClick={() => void next()}>
                {index + 1 === LISTENING_N5.length ? "Finish set" : "Next clip"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
