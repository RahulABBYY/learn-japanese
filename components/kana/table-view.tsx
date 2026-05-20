"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  HIRAGANA,
  KATAKANA,
  type KanaCharacter,
  type KanaRow,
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
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<KanaCharacter | null>(null);
  const query = (searchParams.get("q") ?? "").toLowerCase();

  const progressMap = useLiveQuery(async () => {
    if (typeof window === "undefined") return new Map<string, KanaProgressLookup>();
    return getProgressMap();
  }, []);

  const all = script === "hiragana" ? HIRAGANA : KATAKANA;
  const visible = useMemo(() => {
    if (!query) return all;
    return all.filter(
      (kana) =>
        kana.char.includes(query) ||
        kana.romaji.toLowerCase().includes(query) ||
        kana.row.toLowerCase().includes(query),
    );
  }, [all, query]);
  const base = useMemo(() => visible.filter((k) => k.type === "base"), [visible]);
  const dakuten = useMemo(() => visible.filter((k) => k.type === "dakuten"), [visible]);
  const handakuten = useMemo(() => visible.filter((k) => k.type === "handakuten"), [visible]);
  const youon = useMemo(() => visible.filter((k) => k.type === "youon"), [visible]);

  const onSelect = (k: KanaCharacter) => {
    setSelected(k);
    setOpen(true);
  };

  return (
    <div className="space-y-5">
      <ScriptSwitch />

      <KanaSection
        title="Base (gojuuon)"
        items={base}
        progressMap={progressMap}
        onSelect={onSelect}
        query={query}
        cols={5}
        rowOrder={BASE_ROW_ORDER}
      />
      <KanaSection
        title="Dakuten"
        description="Add a small ゛ — voiced consonants."
        items={dakuten}
        progressMap={progressMap}
        onSelect={onSelect}
        query={query}
        cols={5}
        rowOrder={DAKUTEN_ROW_ORDER}
      />
      <KanaSection
        title="Handakuten"
        description="Add a small ゜ — p-row only."
        items={handakuten}
        progressMap={progressMap}
        onSelect={onSelect}
        query={query}
        cols={5}
        rowOrder={HANDAKUTEN_ROW_ORDER}
      />
      <KanaSection
        title="Youon"
        description="Consonant + small ya/yu/yo. Treated as one syllable."
        items={youon}
        progressMap={progressMap}
        onSelect={onSelect}
        query={query}
        cols={3}
        rowOrder={YOUON_ROW_ORDER}
      />

      <LegendCard />

      <StrokeModal kana={selected} open={open} onOpenChange={setOpen} />
    </div>
  );
}

const BASE_ROW_ORDER: KanaRow[] = [
  "vowel",
  "k",
  "s",
  "t",
  "n",
  "h",
  "m",
  "y",
  "r",
  "w",
  "n-final",
];
const DAKUTEN_ROW_ORDER: KanaRow[] = ["g", "z", "d", "b"];
const HANDAKUTEN_ROW_ORDER: KanaRow[] = ["p"];
const YOUON_ROW_ORDER: KanaRow[] = [
  "k",
  "s",
  "t",
  "n",
  "h",
  "m",
  "r",
  "g",
  "z",
  "b",
  "p",
];

function vowelColumn(item: KanaCharacter): number {
  const r = item.romaji.toLowerCase();
  if (r === "n") return 0;
  const last = r[r.length - 1];
  switch (last) {
    case "a":
      return 0;
    case "i":
      return 1;
    case "u":
      return 2;
    case "e":
      return 3;
    case "o":
      return 4;
    default:
      return 0;
  }
}

function youonColumn(item: KanaCharacter): number {
  switch (item.smallChar) {
    case "ゃ":
    case "ャ":
      return 0;
    case "ゅ":
    case "ュ":
      return 1;
    case "ょ":
    case "ョ":
      return 2;
    default:
      return 0;
  }
}

function KanaSection({
  title,
  description,
  items,
  progressMap,
  onSelect,
  query,
  cols,
  rowOrder,
}: {
  title: string;
  description?: string;
  items: KanaCharacter[];
  progressMap: Map<string, KanaProgressLookup> | undefined;
  onSelect: (k: KanaCharacter) => void;
  query?: string;
  cols: 3 | 5;
  rowOrder: KanaRow[];
}) {
  if (items.length === 0) return null;

  const byRow = new Map<KanaRow, KanaCharacter[]>();
  for (const item of items) {
    const arr = byRow.get(item.row);
    if (arr) arr.push(item);
    else byRow.set(item.row, [item]);
  }
  const getCol = cols === 5 ? vowelColumn : youonColumn;

  return (
    <section className="space-y-2">
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </h2>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
      <div
        className={cn(
          "grid gap-2",
          cols === 5 ? "grid-cols-5" : "grid-cols-3",
        )}
      >
        {rowOrder.flatMap((rowKey) => {
          const rowItems = byRow.get(rowKey);
          if (!rowItems || rowItems.length === 0) return [];
          const cells: (KanaCharacter | null)[] = new Array(cols).fill(null);
          for (const item of rowItems) {
            cells[getCol(item)] = item;
          }
          return cells.map((k, idx) => {
            if (!k) {
              return (
                <div
                  key={`${rowKey}-blank-${idx}`}
                  aria-hidden="true"
                  className="rounded-lg border border-dashed border-border/40"
                />
              );
            }
            const p = progressFor(progressMap, k.char);
            return (
              <button
                key={k.char + k.script + k.type}
                id={`kana-${k.char}`}
                type="button"
                onClick={() => onSelect(k)}
                className={cn(
                  "group relative flex flex-col items-center gap-0.5 rounded-lg border border-border p-2 transition-colors hover:border-foreground/30 hover:bg-accent/40",
                  accuracyClass(p),
                  query &&
                    (k.char.includes(query) || k.romaji.toLowerCase().includes(query)) &&
                    "ring-2 ring-primary ring-offset-2 ring-offset-background",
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
          });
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
