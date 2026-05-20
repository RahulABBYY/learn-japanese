"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SelectNative } from "@/components/ui/select-native";
import { Badge } from "@/components/ui/badge";
import { KanaTtsButton } from "@/components/kana/tts-button";
import { getDb, type VocabCard } from "@/lib/db/schema";
import { SeedBanner } from "./seed-banner";

const STATE_LABEL: Record<number, string> = {
  0: "new",
  1: "learning",
  2: "review",
  3: "relearning",
};

const PAGE_SIZE = 50;

export function FlashcardBrowse() {
  const all = useLiveQuery(() => getDb().vocabCards.toArray(), []);
  const searchParams = useSearchParams();
  const queryFromUrl = searchParams.get("q") ?? "";

  const [search, setSearch] = useState(queryFromUrl);
  const [topic, setTopic] = useState<string>("");
  const [weekMax, setWeekMax] = useState<string>("");
  const [stateFilter, setStateFilter] = useState<string>("");
  const [limit, setLimit] = useState(PAGE_SIZE);

  useEffect(() => {
    setSearch(queryFromUrl);
  }, [queryFromUrl]);

  const topics = useMemo(() => {
    if (!all) return [];
    const set = new Set<string>();
    for (const c of all) if (c.topic) set.add(c.topic);
    return [...set].sort();
  }, [all]);

  const filtered = useMemo(() => {
    if (!all) return [];
    const q = search.trim().toLowerCase();
    return all.filter((c) => {
      if (topic && c.topic !== topic) return false;
      if (weekMax && (c.jlptWeek ?? Infinity) > Number(weekMax)) return false;
      if (stateFilter !== "" && c.state !== Number(stateFilter)) return false;
      if (q) {
        const hay = `${c.japanese} ${c.reading} ${c.romaji} ${c.meaning}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [all, search, topic, weekMax, stateFilter]);

  if (!all) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">Loading…</CardContent>
      </Card>
    );
  }

  if (all.length === 0) {
    return <SeedBanner variant="empty" />;
  }

  const visible = filtered.slice(0, limit);

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="space-y-3 p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              placeholder="Search Japanese, reading, romaji, or meaning"
              className="pl-9"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setLimit(PAGE_SIZE);
              }}
            />
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div>
              <label className="mb-1 block text-muted-foreground">Topic</label>
              <SelectNative
                value={topic}
                onChange={(e) => {
                  setTopic(e.target.value);
                  setLimit(PAGE_SIZE);
                }}
              >
                <option value="">All</option>
                {topics.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </SelectNative>
            </div>
            <div>
              <label className="mb-1 block text-muted-foreground">Week ≤</label>
              <SelectNative
                value={weekMax}
                onChange={(e) => {
                  setWeekMax(e.target.value);
                  setLimit(PAGE_SIZE);
                }}
              >
                <option value="">All</option>
                {Array.from({ length: 20 }, (_, i) => i + 1).map((w) => (
                  <option key={w} value={w}>
                    week {w}
                  </option>
                ))}
              </SelectNative>
            </div>
            <div>
              <label className="mb-1 block text-muted-foreground">State</label>
              <SelectNative
                value={stateFilter}
                onChange={(e) => {
                  setStateFilter(e.target.value);
                  setLimit(PAGE_SIZE);
                }}
              >
                <option value="">All</option>
                <option value="0">new</option>
                <option value="1">learning</option>
                <option value="2">review</option>
                <option value="3">relearning</option>
              </SelectNative>
            </div>
          </div>
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        Showing {Math.min(limit, filtered.length)} of {filtered.length} matches
        {filtered.length !== all.length ? ` (deck: ${all.length})` : ""}
      </p>

      <div className="space-y-2">
        {visible.map((c) => (
          <BrowseRow key={c.id} card={c} />
        ))}
      </div>

      {filtered.length > limit && (
        <button
          type="button"
          onClick={() => setLimit((l) => l + PAGE_SIZE)}
          className="w-full rounded-md border border-border bg-card px-3 py-2 text-sm font-medium hover:bg-accent"
        >
          Show more ({filtered.length - limit} hidden)
        </button>
      )}
    </div>
  );
}

function BrowseRow({ card }: { card: VocabCard }) {
  return (
    <div id={`vocab-${card.id}`} className="flex scroll-mt-24 items-center gap-3 rounded-lg border border-border bg-card p-3">
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span className="jp text-lg font-medium">{card.japanese}</span>
          <span className="jp text-xs text-muted-foreground">{card.reading}</span>
          <span className="text-[11px] text-muted-foreground">{card.romaji}</span>
        </div>
        <p className="truncate text-sm text-foreground/80">{card.meaning}</p>
        <div className="mt-1 flex flex-wrap gap-1 text-[10px]">
          <Badge variant="muted">{STATE_LABEL[card.state]}</Badge>
          {card.topic && <Badge variant="muted">{card.topic}</Badge>}
          {card.jlptWeek != null && <Badge variant="muted">wk {card.jlptWeek}</Badge>}
        </div>
      </div>
      <KanaTtsButton
        text={card.japanese}
        ariaLabel={`Play ${card.japanese}`}
        className="h-9 w-9 shrink-0"
      />
    </div>
  );
}
