"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useMemo, useState } from "react";
import {
  HIRAGANA,
  KATAKANA,
  type KanaCharacter,
} from "@/lib/data/kana";
import { useKanaStore } from "@/stores/kana-store";
import { ScriptSwitch } from "./script-switch";
import { KanaTtsButton } from "./tts-button";
import { StrokeModal } from "./stroke-modal";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  accuracyClass,
  getProgressMap,
  progressFor,
  type KanaProgressLookup,
} from "@/lib/kana/progress";
import { cn } from "@/lib/utils";

export function KanaTableView() {
  const script = useKanaStore((s) => s.script);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<KanaCharacter | null>(null);

  const progressMap = useLiveQuery(async () => {
    if (typeof window === "undefined") return new Map<string, KanaProgressLookup>();
    return getProgressMap();
  }, []);

  const all = script === "hiragana" ? HIRAGANA : KATAKANA;
  const base = useMemo(() => all.filter((k) => k.type === "base"), [all]);
  const dakuten = useMemo(() => all.filter((k) => k.type === "dakuten"), [all]);
  const handakuten = useMemo(() => all.filter((k) => k.type === "handakuten"), [all]);
  const youon = useMemo(() => all.filter((k) => k.type === "youon"), [all]);

  const onSelect = (k: KanaCharacter) => {
    setSelected(k);
    setOpen(true);
  };

  return (
    <div className="space-y-5">
      <ScriptSwitch />

      <KanaSection title="Base (gojuuon)" items={base} progressMap={progressMap} onSelect={onSelect} />
      <KanaSection
        title="Dakuten"
        description="Add a small ゛ — voiced consonants."
        items={dakuten}
        progressMap={progressMap}
        onSelect={onSelect}
      />
      <KanaSection
        title="Handakuten"
        description="Add a small ゜ — p-row only."
        items={handakuten}
        progressMap={progressMap}
        onSelect={onSelect}
      />
      <KanaSection
        title="Youon"
        description="Consonant + small ya/yu/yo. Treated as one syllable."
        items={youon}
        progressMap={progressMap}
        onSelect={onSelect}
      />

      <LegendCard />

      <StrokeModal kana={selected} open={open} onOpenChange={setOpen} />
    </div>
  );
}

function KanaSection({
  title,
  description,
  items,
  progressMap,
  onSelect,
}: {
  title: string;
  description?: string;
  items: KanaCharacter[];
  progressMap: Map<string, KanaProgressLookup> | undefined;
  onSelect: (k: KanaCharacter) => void;
}) {
  if (items.length === 0) return null;
  return (
    <section className="space-y-2">
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </h2>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-6 md:grid-cols-7">
        {items.map((k) => {
          const p = progressFor(progressMap, k.char);
          return (
            <button
              key={k.char + k.script + k.type}
              type="button"
              onClick={() => onSelect(k)}
              className={cn(
                "group relative flex flex-col items-center gap-0.5 rounded-lg border border-border p-2 transition-colors hover:border-foreground/30 hover:bg-accent/40",
                accuracyClass(p),
              )}
            >
              <span className="jp text-2xl leading-none">{k.char}</span>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                {k.romaji}
              </span>
              <KanaTtsButton
                text={k.char}
                ariaLabel={`Play ${k.char}`}
                className="absolute right-0.5 top-0.5 h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
              />
              {p.attempts > 0 && (
                <span className="absolute left-1 bottom-0.5 text-[9px] tabular-nums text-muted-foreground">
                  {p.correct}/{p.attempts}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function LegendCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Heatmap legend</CardTitle>
        <CardDescription>Tap any kana for stroke order and TTS.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <LegendSwatch className="bg-card border" label="untouched" />
          <LegendSwatch className="bg-rose-100 dark:bg-rose-950/40" label="<50%" />
          <LegendSwatch className="bg-amber-100 dark:bg-amber-950/40" label="50–70% / early" />
          <LegendSwatch className="bg-lime-100 dark:bg-lime-950/40" label="70–90%" />
          <LegendSwatch className="bg-emerald-100 dark:bg-emerald-950/40" label="≥90%" />
          <Badge variant="muted">5+ attempts grades as mature</Badge>
        </div>
      </CardContent>
    </Card>
  );
}

function LegendSwatch({ className, label }: { className: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={cn("h-4 w-4 rounded border border-border", className)} aria-hidden="true" />
      <span className="text-muted-foreground">{label}</span>
    </div>
  );
}
