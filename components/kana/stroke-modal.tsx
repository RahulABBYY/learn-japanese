"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { KanaCharacter } from "@/lib/data/kana";
import { StrokeSvg } from "./stroke-svg";
import { KanaTtsButton } from "./tts-button";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface StrokeModalProps {
  kana: KanaCharacter | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function StrokeModal({ kana, open, onOpenChange }: StrokeModalProps) {
  const [showNumbers, setShowNumbers] = useState(true);
  if (!kana) return null;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,28rem)] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-background p-5 shadow-xl">
          <div className="flex items-start justify-between gap-2">
            <div>
              <Dialog.Title className="text-base font-semibold">
                <span className="jp text-2xl">{kana.char}</span>{" "}
                <span className="text-muted-foreground">· {kana.romaji}</span>
              </Dialog.Title>
              <Dialog.Description className="text-xs text-muted-foreground">
                {kana.script === "hiragana" ? "Hiragana" : "Katakana"} · {kana.type}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                aria-label="Close"
                className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          <div className="mt-4 flex gap-3">
            {kana.codepoint && (
              <div className="flex-1">
                <StrokeSvg
                  codepoint={kana.codepoint}
                  ariaLabel={`Stroke order for ${kana.char}`}
                  showNumbers={showNumbers}
                  className="aspect-square w-full rounded-lg border border-border bg-card"
                />
              </div>
            )}
            {kana.baseChar && kana.smallChar && (
              <>
                <CompositeStroke char={kana.baseChar} label="base" />
                <CompositeStroke char={kana.smallChar} label="small" />
              </>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowNumbers((v) => !v)}
              className={cn(
                "rounded-md border border-border px-3 py-1.5 text-xs font-medium",
                showNumbers ? "bg-secondary" : "bg-card text-muted-foreground",
              )}
            >
              {showNumbers ? "Hide stroke numbers" : "Show stroke numbers"}
            </button>
            <KanaTtsButton
              text={kana.char}
              ariaLabel={`Play ${kana.char}`}
              className="h-10 w-10"
            />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function CompositeStroke({ char, label }: { char: string; label: string }) {
  const code = char.codePointAt(0)!.toString(16).padStart(5, "0");
  return (
    <div className="flex-1">
      <p className="mb-1 text-center text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <StrokeSvg
        codepoint={code}
        ariaLabel={`Stroke order for ${char}`}
        className="aspect-square w-full rounded-lg border border-border bg-card"
      />
    </div>
  );
}
