"use client";

import { useMemo, useState } from "react";
import { Search, Star } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SCENARIOS, PHRASES, PHRASES_BY_SCENARIO, type Phrase } from "@/lib/data/phrases";
import { usePhrasesStore } from "@/stores/phrases-store";
import { PhraseCard } from "./phrase-card";
import { cn } from "@/lib/utils";

const ALL = "all" as const;
const FAVORITES = "favorites" as const;

type Filter = typeof ALL | typeof FAVORITES | string;

function matches(p: Phrase, q: string): boolean {
  if (!q) return true;
  const needle = q.toLowerCase();
  return (
    p.jp.toLowerCase().includes(needle) ||
    (p.reading?.toLowerCase().includes(needle) ?? false) ||
    p.romaji.toLowerCase().includes(needle) ||
    p.english.toLowerCase().includes(needle) ||
    (p.note?.toLowerCase().includes(needle) ?? false)
  );
}

export function PhrasesView() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>(ALL);
  const favorites = usePhrasesStore((s) => s.favorites);

  const sections = useMemo(() => {
    if (filter === FAVORITES) {
      const list = PHRASES.filter(
        (p) => favorites.includes(p.id) && matches(p, search),
      );
      return [{ id: FAVORITES, title: "Favorites", phrases: list, cultural: undefined }];
    }
    if (filter !== ALL) {
      const scenario = SCENARIOS.find((s) => s.id === filter);
      if (!scenario) return [];
      return [
        {
          id: scenario.id,
          title: scenario.title,
          phrases: (PHRASES_BY_SCENARIO[scenario.id] ?? []).filter((p) => matches(p, search)),
          cultural: scenario.cultural,
        },
      ];
    }
    return SCENARIOS.map((scenario) => ({
      id: scenario.id,
      title: scenario.title,
      phrases: (PHRASES_BY_SCENARIO[scenario.id] ?? []).filter((p) => matches(p, search)),
      cultural: scenario.cultural,
    }));
  }, [filter, search, favorites]);

  const totalMatches = sections.reduce((acc, s) => acc + s.phrases.length, 0);

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="space-y-3 p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              placeholder="Search phrases — Japanese, romaji, English"
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <ScenarioPicker filter={filter} setFilter={setFilter} favoritesCount={favorites.length} />
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        {totalMatches} phrase{totalMatches === 1 ? "" : "s"}{" "}
        {search && `match "${search}"`}
      </p>

      {sections.map((section) => (
        <section key={section.id} className="space-y-3">
          {filter === ALL && (
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                {section.title}
              </h2>
              {section.cultural && (
                <p className="mt-1 text-xs text-muted-foreground whitespace-pre-line">
                  {section.cultural}
                </p>
              )}
            </div>
          )}

          {filter !== ALL && section.cultural && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">{section.title} — cultural notes</CardTitle>
                <CardDescription>Read this once before the scenario.</CardDescription>
              </CardHeader>
              <CardContent className="text-sm whitespace-pre-line">{section.cultural}</CardContent>
            </Card>
          )}

          {section.phrases.length === 0 ? (
            <p className="text-xs text-muted-foreground italic">
              {filter === FAVORITES ? "Tap the star on any phrase to add it here." : "No matches."}
            </p>
          ) : (
            <div className="space-y-2">
              {section.phrases.map((p) => (
                <PhraseCard key={p.id} phrase={p} />
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}

function ScenarioPicker({
  filter,
  setFilter,
  favoritesCount,
}: {
  filter: Filter;
  setFilter: (f: Filter) => void;
  favoritesCount: number;
}) {
  return (
    <div className="flex flex-wrap gap-1.5 text-xs">
      <FilterChip active={filter === ALL} onClick={() => setFilter(ALL)}>
        All
      </FilterChip>
      <FilterChip active={filter === FAVORITES} onClick={() => setFilter(FAVORITES)}>
        <Star className="h-3 w-3" aria-hidden="true" />
        Favorites
        {favoritesCount > 0 && <Badge variant="muted">{favoritesCount}</Badge>}
      </FilterChip>
      {SCENARIOS.map((s) => (
        <FilterChip key={s.id} active={filter === s.id} onClick={() => setFilter(s.id)}>
          {s.title}
        </FilterChip>
      ))}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-3 py-1 font-medium transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
