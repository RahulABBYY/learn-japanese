"use client";

import { Star } from "lucide-react";
import { KanaTtsButton } from "@/components/kana/tts-button";
import { usePhrasesStore } from "@/stores/phrases-store";
import type { Phrase } from "@/lib/data/phrases";
import { cn } from "@/lib/utils";

export function PhraseCard({ phrase }: { phrase: Phrase }) {
  const isFav = usePhrasesStore((s) => s.favorites.includes(phrase.id));
  const toggle = usePhrasesStore((s) => s.toggleFavorite);
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="jp text-lg leading-snug">{phrase.jp}</p>
          {phrase.reading && phrase.reading !== phrase.jp && (
            <p className="jp mt-0.5 text-xs text-muted-foreground">{phrase.reading}</p>
          )}
          <p className="mt-0.5 text-xs text-muted-foreground">{phrase.romaji}</p>
          <p className="mt-1 text-sm font-medium">{phrase.english}</p>
          {phrase.note && (
            <p className="mt-1.5 text-xs text-muted-foreground">{phrase.note}</p>
          )}
        </div>
        <div className="flex flex-col items-center gap-1">
          <KanaTtsButton
            text={phrase.jp}
            ariaLabel={`Play ${phrase.jp}`}
            className="h-9 w-9"
          />
          <button
            type="button"
            onClick={() => toggle(phrase.id)}
            aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
            aria-pressed={isFav}
            className={cn(
              "grid h-9 w-9 place-items-center rounded-md transition-colors",
              isFav
                ? "text-amber-500 hover:bg-amber-100/40 dark:hover:bg-amber-950/30"
                : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            <Star className={cn("h-4 w-4", isFav && "fill-current")} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
