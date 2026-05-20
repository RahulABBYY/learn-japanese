"use client";

import { Volume2 } from "lucide-react";
import { speak, isTtsAvailable } from "@/lib/tts/speech";
import { useSettingsStore } from "@/stores/settings-store";
import { cn } from "@/lib/utils";

interface KanaTtsButtonProps {
  text: string;
  className?: string;
  ariaLabel?: string;
}

export function KanaTtsButton({ text, className, ariaLabel }: KanaTtsButtonProps) {
  const settings = useSettingsStore((s) => s.settings);
  const loaded = useSettingsStore((s) => s.loaded);
  const disabled = loaded ? !isTtsAvailable() : false;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        speak(text, { voiceURI: settings.ttsVoiceURI, rate: settings.ttsRate });
      }}
      disabled={disabled}
      aria-label={ariaLabel ?? `Play ${text}`}
      className={cn(
        "grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-40",
        className,
      )}
    >
      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
    </button>
  );
}
