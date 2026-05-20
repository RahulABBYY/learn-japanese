"use client";

import { Card, CardContent } from "@/components/ui/card";
import { KanaTtsButton } from "@/components/kana/tts-button";
import { Badge } from "@/components/ui/badge";
import type { VocabCard } from "@/lib/db/schema";
import { cn } from "@/lib/utils";

interface CardViewProps {
  card: VocabCard;
  flipped: boolean;
  onFlip: () => void;
}

export function FlashcardView({ card, flipped, onFlip }: CardViewProps) {
  return (
    <Card
      onClick={onFlip}
      role="button"
      aria-pressed={flipped}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          onFlip();
        }
      }}
      className={cn(
        "relative cursor-pointer select-none transition-colors",
        flipped ? "border-foreground/15" : "hover:border-foreground/20",
      )}
    >
      <CardContent className="flex min-h-[18rem] flex-col items-center justify-center gap-3 p-6 text-center">
        {!flipped ? (
          <>
            <p className="jp text-5xl font-medium leading-tight md:text-6xl">
              {card.japanese}
            </p>
            <KanaTtsButton
              text={card.japanese}
              ariaLabel={`Play ${card.japanese}`}
              className="h-10 w-10"
            />
            <p className="text-xs text-muted-foreground">Tap to flip · Space</p>
          </>
        ) : (
          <>
            <div className="space-y-1">
              <p className="jp text-3xl md:text-4xl">{card.reading}</p>
              <p className="text-sm text-muted-foreground">{card.romaji}</p>
            </div>
            <p className="text-lg font-medium">{card.meaning}</p>
            {card.example && (
              <p className="jp text-sm text-muted-foreground">{card.example}</p>
            )}
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {card.topic && <Badge variant="muted">{card.topic}</Badge>}
              {card.jlptWeek != null && (
                <Badge variant="muted">week {card.jlptWeek}</Badge>
              )}
              {card.state === 0 && <Badge>new</Badge>}
              {card.state === 1 && <Badge variant="secondary">learning</Badge>}
              {card.state === 2 && card.stability < 21 && (
                <Badge variant="secondary">young</Badge>
              )}
              {card.state === 2 && card.stability >= 21 && (
                <Badge variant="secondary">mature</Badge>
              )}
              {card.state === 3 && <Badge variant="secondary">relearning</Badge>}
            </div>
            <KanaTtsButton
              text={card.japanese}
              ariaLabel={`Play ${card.japanese}`}
              className="h-10 w-10"
            />
          </>
        )}
      </CardContent>
    </Card>
  );
}
