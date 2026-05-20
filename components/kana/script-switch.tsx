"use client";

import { useKanaStore } from "@/stores/kana-store";
import { cn } from "@/lib/utils";
import type { KanaScript } from "@/lib/db/schema";

const OPTS: Array<{ value: KanaScript; label: string; sample: string }> = [
  { value: "hiragana", label: "Hiragana", sample: "あ" },
  { value: "katakana", label: "Katakana", sample: "ア" },
];

export function ScriptSwitch() {
  const script = useKanaStore((s) => s.script);
  const setScript = useKanaStore((s) => s.setScript);
  return (
    <div role="group" aria-label="Script" className="flex gap-1.5">
      {OPTS.map((o) => {
        const active = script === o.value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => setScript(o.value)}
            aria-pressed={active}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            <span className="jp text-base">{o.sample}</span>
            <span>{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function ScopeToggles() {
  const includeDakuten = useKanaStore((s) => s.includeDakuten);
  const includeYouon = useKanaStore((s) => s.includeYouon);
  const setIncludeDakuten = useKanaStore((s) => s.setIncludeDakuten);
  const setIncludeYouon = useKanaStore((s) => s.setIncludeYouon);
  return (
    <div className="flex flex-wrap gap-2 text-sm">
      <ToggleChip pressed={includeDakuten} onPressedChange={setIncludeDakuten}>
        Dakuten / Handakuten
      </ToggleChip>
      <ToggleChip pressed={includeYouon} onPressedChange={setIncludeYouon}>
        Youon
      </ToggleChip>
    </div>
  );
}

function ToggleChip({
  pressed,
  onPressedChange,
  children,
}: {
  pressed: boolean;
  onPressedChange: (v: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={pressed}
      onClick={() => onPressedChange(!pressed)}
      className={cn(
        "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
        pressed
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
