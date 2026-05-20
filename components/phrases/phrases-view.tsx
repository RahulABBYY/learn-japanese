"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Search, Star, Zap } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  PHRASES,
  PHRASES_BY_SCENARIO,
  SCENARIOS,
  WATCHOUTS_BY_SCENARIO,
  type Phrase,
} from "@/lib/data/phrases";
import { cn } from "@/lib/utils";
import { usePhrasesStore } from "@/stores/phrases-store";
import { PhraseCard } from "./phrase-card";

const ALL = "all" as const;
const FAVORITES = "favorites" as const;

type Filter = typeof ALL | typeof FAVORITES | string;

function matches(phrase: Phrase, query: string): boolean {
  if (!query) return true;
  const needle = query.toLowerCase();
  return (
    phrase.jp.toLowerCase().includes(needle) ||
    (phrase.reading?.toLowerCase().includes(needle) ?? false) ||
    phrase.romaji.toLowerCase().includes(needle) ||
    phrase.english.toLowerCase().includes(needle) ||
    (phrase.note?.toLowerCase().includes(needle) ?? false)
  );
}

export function PhrasesView() {
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";
  const favorites = usePhrasesStore((state) => state.favorites);
  const tripMode = usePhrasesStore((state) => state.tripMode);
  const setTripMode = usePhrasesStore((state) => state.setTripMode);
  const [search, setSearch] = useState(urlQuery);
  const [filter, setFilter] = useState<Filter>(ALL);

  useEffect(() => {
    setSearch(urlQuery);
  }, [urlQuery]);

  const orderedScenarios = useMemo(() => {
    const next = [...SCENARIOS];
    return tripMode ? next.sort((a, b) => a.tripPriority - b.tripPriority) : next;
  }, [tripMode]);

  const sections = useMemo(() => {
    if (filter === FAVORITES) {
      const list = PHRASES.filter((phrase) => favorites.includes(phrase.id) && matches(phrase, search));
      return [{ id: FAVORITES, title: "Favorites", phrases: list, cultural: undefined, watchouts: [] as Array<{ title: string; body: string }> }];
    }

    if (filter !== ALL) {
      const scenario = SCENARIOS.find((item) => item.id === filter);
      if (!scenario) return [];
      return [
        {
          id: scenario.id,
          title: scenario.title,
          phrases: (PHRASES_BY_SCENARIO[scenario.id] ?? []).filter((phrase) => matches(phrase, search)),
          cultural: scenario.cultural,
          watchouts: WATCHOUTS_BY_SCENARIO[scenario.id] ?? [],
        },
      ];
    }

    const baseSections = orderedScenarios.map((scenario) => ({
      id: scenario.id,
      title: scenario.title,
      phrases: (PHRASES_BY_SCENARIO[scenario.id] ?? []).filter((phrase) => matches(phrase, search)),
      cultural: scenario.cultural,
      watchouts: WATCHOUTS_BY_SCENARIO[scenario.id] ?? [],
    }));

    if (!tripMode || favorites.length === 0) return baseSections;

    const pinned = PHRASES.filter((phrase) => favorites.includes(phrase.id) && matches(phrase, search));
    return [
      {
        id: "trip-favorites",
        title: "Pinned for right now",
        phrases: pinned,
        cultural: undefined,
        watchouts: [] as Array<{ title: string; body: string }>,
      },
      ...baseSections,
    ];
  }, [favorites, filter, orderedScenarios, search, tripMode]);

  const totalMatches = sections.reduce((count, section) => count + section.phrases.length, 0);

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="space-y-4 p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              placeholder="Search phrases — Japanese, romaji, English"
              className="pl-9"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <ScenarioPicker filter={filter} setFilter={setFilter} favoritesCount={favorites.length} />
            <Button
              type="button"
              variant={tripMode ? "default" : "outline"}
              size="sm"
              onClick={() => setTripMode(!tripMode)}
            >
              <Zap className="h-4 w-4" />
              {tripMode ? "Trip mode on" : "I’m in Japan now"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        {totalMatches} phrase{totalMatches === 1 ? "" : "s"} {search && `match "${search}"`}
      </p>

      {sections.map((section) => (
        <section key={section.id} className="space-y-3">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              {section.title}
            </h2>
            {section.cultural && (
              <p className="mt-1 whitespace-pre-line text-xs text-muted-foreground">{section.cultural}</p>
            )}
          </div>

          {section.watchouts.length > 0 && (
            <div className="grid gap-2 sm:grid-cols-2">
              {section.watchouts.map((watchout) => (
                <Card key={`${section.id}-${watchout.title}`} className="border-primary/15 bg-primary/5">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">{watchout.title}</CardTitle>
                    <CardDescription>Watch out for this in the moment.</CardDescription>
                  </CardHeader>
                  <CardContent className="text-sm text-foreground/85">{watchout.body}</CardContent>
                </Card>
              ))}
            </div>
          )}

          {section.phrases.length === 0 ? (
            <p className="text-xs italic text-muted-foreground">
              {filter === FAVORITES ? "Tap the star on any phrase to add it here." : "No matches."}
            </p>
          ) : (
            <div className="space-y-2">
              {section.phrases.map((phrase) => (
                <PhraseCard key={phrase.id} phrase={phrase} tripMode={tripMode} />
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
  setFilter: (value: Filter) => void;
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
      {SCENARIOS.map((scenario) => (
        <FilterChip key={scenario.id} active={filter === scenario.id} onClick={() => setFilter(scenario.id)}>
          {scenario.title}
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
  children: ReactNode;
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
