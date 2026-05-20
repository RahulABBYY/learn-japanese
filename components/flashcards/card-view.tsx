"use client";

import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { KanaTtsButton } from "@/components/kana/tts-button";
import type { VocabCard } from "@/lib/db/schema";
import type { MinedSentence } from "@/lib/study/mining";
import { cn } from "@/lib/utils";

interface CardViewProps {
  card: VocabCard;
  flipped: boolean;
  mode: "classic" | "mining";
  minedSentence: MinedSentence | null;
  onFlip: () => void;
}

export function FlashcardView({ card, flipped, mode, minedSentence, onFlip }: CardViewProps) {
  return (
    <div
      onClick={onFlip}
      role="button"
      aria-pressed={flipped}
      tabIndex={0}
      className="group block w-full cursor-pointer select-none text-left"
      onKeyDown={(event) => {
        if (event.key === " " || event.key === "Enter") {
          event.preventDefault();
          onFlip();
        }
      }}
    >
      <div className="perspective-[1400px]">
        <div
          className={cn(
            "relative min-h-[21rem] rounded-[1.75rem] border border-border/70 shadow-[0_18px_60px_-30px_hsl(var(--primary)/0.45)] transition-transform duration-300 [transform-style:preserve-3d]",
            flipped && "[transform:rotateY(180deg)]",
          )}
        >
          <CardFace hidden={flipped}>
            {mode === "mining" && minedSentence ? (
              <div className="space-y-5">
                <Badge variant="muted">Sentence mining</Badge>
                <div className="space-y-2">
                  <p className="jp text-3xl leading-tight md:text-4xl">{minedSentence.jp}</p>
                  <p className="text-sm text-muted-foreground">Target word: {card.japanese}</p>
                </div>
                <KanaTtsButton text={minedSentence.jp} ariaLabel={`Play sentence for ${card.japanese}`} className="h-10 w-10" />
                <p className="text-xs text-muted-foreground">Tap to reveal the word, reading, and meaning.</p>
              </div>
            ) : (
              <div className="space-y-5">
                <p className="jp text-5xl font-medium leading-tight md:text-6xl">{card.japanese}</p>
                <KanaTtsButton text={card.japanese} ariaLabel={`Play ${card.japanese}`} className="h-10 w-10" />
                <p className="text-xs text-muted-foreground">Tap to flip · Space</p>
              </div>
            )}
          </CardFace>

          <CardFace hidden={!flipped} back>
            <div className="space-y-4">
              {mode === "mining" && minedSentence ? (
                <>
                  <Badge variant="muted">Unlocked grammar only</Badge>
                  <div className="space-y-2">
                    <p className="jp text-2xl leading-tight md:text-3xl">{minedSentence.jp}</p>
                    <p className="jp text-sm text-muted-foreground">{minedSentence.reading}</p>
                    <p className="text-sm">{minedSentence.english}</p>
                  </div>
                </>
              ) : null}

              <div className="space-y-1">
                <p className="jp text-3xl md:text-4xl">{card.reading}</p>
                <p className="text-sm text-muted-foreground">{card.romaji}</p>
              </div>
              <p className="text-lg font-medium">{card.meaning}</p>
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {card.topic && <Badge variant="muted">{card.topic}</Badge>}
                {card.jlptWeek != null && <Badge variant="muted">week {card.jlptWeek}</Badge>}
                {card.state === 0 && <Badge>new</Badge>}
                {card.state === 1 && <Badge variant="secondary">learning</Badge>}
                {card.state === 2 && card.stability < 21 && <Badge variant="secondary">young</Badge>}
                {card.state === 2 && card.stability >= 21 && <Badge variant="secondary">mature</Badge>}
                {card.state === 3 && <Badge variant="secondary">relearning</Badge>}
              </div>
              <KanaTtsButton text={card.japanese} ariaLabel={`Play ${card.japanese}`} className="h-10 w-10" />
            </div>
          </CardFace>
        </div>
      </div>
    </div>
  );
}

function CardFace({
  children,
  hidden,
  back = false,
}: {
  children: ReactNode;
  hidden: boolean;
  back?: boolean;
}) {
  return (
    <div
      className={cn(
        "absolute inset-0 flex items-center justify-center rounded-[1.75rem] bg-card/95 p-6 text-center [backface-visibility:hidden]",
        back && "[transform:rotateY(180deg)]",
        hidden && "pointer-events-none",
      )}
    >
      {children}
    </div>
  );
}
