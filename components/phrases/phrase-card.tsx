"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Play, Square, Star, Waves } from "lucide-react";
import { KanaTtsButton } from "@/components/kana/tts-button";
import { WeakPointActions } from "@/components/study/weak-point-actions";
import { Button } from "@/components/ui/button";
import { speak } from "@/lib/tts/speech";
import type { Phrase } from "@/lib/data/phrases";
import { cn } from "@/lib/utils";
import { usePhrasesStore } from "@/stores/phrases-store";
import { useSettingsStore } from "@/stores/settings-store";

export function PhraseCard({ phrase, tripMode = false }: { phrase: Phrase; tripMode?: boolean }) {
  const settings = useSettingsStore((state) => state.settings);
  const isFavorite = usePhrasesStore((state) => state.favorites.includes(phrase.id));
  const toggleFavorite = usePhrasesStore((state) => state.toggleFavorite);
  const [shadowOpen, setShadowOpen] = useState(false);
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  async function startRecording() {
    if (
      recording ||
      typeof window === "undefined" ||
      typeof MediaRecorder === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      return;
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    chunksRef.current = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunksRef.current.push(event.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "audio/webm" });
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      setAudioUrl(URL.createObjectURL(blob));
      stream.getTracks().forEach((track) => track.stop());
    };
    recorder.start();
    mediaRecorderRef.current = recorder;
    setRecording(true);
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop();
    mediaRecorderRef.current = null;
    setRecording(false);
  }

  function comparePlayback() {
    if (typeof window === "undefined" || !audioUrl) return;
    const voices = window.speechSynthesis;
    const voiceList = voices.getVoices();
    const selectedVoice =
      (settings.ttsVoiceURI && voiceList.find((voice) => voice.voiceURI === settings.ttsVoiceURI)) ||
      voiceList.find((voice) => voice.lang.toLowerCase().startsWith("ja"));
    voices.cancel();
    const utterance = new SpeechSynthesisUtterance(phrase.jp);
    utterance.lang = "ja-JP";
    utterance.rate = settings.ttsRate;
    if (selectedVoice) utterance.voice = selectedVoice;
    utterance.onend = () => {
      const audio = new Audio(audioUrl);
      void audio.play();
    };
    voices.speak(utterance);
  }

  return (
    <div
      id={`phrase-${phrase.id}`}
      className={cn(
        "scroll-mt-24 rounded-2xl border border-border bg-card/90 p-3 shadow-sm",
        tripMode && isFavorite && "border-primary/40 bg-primary/5",
      )}
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="jp text-lg leading-snug">{phrase.jp}</p>
          {phrase.reading && phrase.reading !== phrase.jp && (
            <p className="jp mt-0.5 text-xs text-muted-foreground">{phrase.reading}</p>
          )}
          <p className="mt-0.5 text-xs text-muted-foreground">{phrase.romaji}</p>
          <p className="mt-1 text-sm font-medium">{phrase.english}</p>
          {phrase.note && <p className="mt-1.5 text-xs text-muted-foreground">{phrase.note}</p>}
        </div>
        <div className="flex flex-col items-center gap-1">
          <KanaTtsButton text={phrase.jp} ariaLabel={`Play ${phrase.jp}`} className="h-9 w-9" />
          <button
            type="button"
            onClick={() => toggleFavorite(phrase.id)}
            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
            aria-pressed={isFavorite}
            className={cn(
              "grid h-9 w-9 place-items-center rounded-md transition-colors",
              isFavorite
                ? "text-amber-500 hover:bg-amber-100/40 dark:hover:bg-amber-950/30"
                : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            <Star className={cn("h-4 w-4", isFavorite && "fill-current")} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="outline" onClick={() => setShadowOpen((value) => !value)}>
          <Waves className="h-4 w-4" />
          {shadowOpen ? "Hide shadowing" : "Shadow this phrase"}
        </Button>
      </div>

      {shadowOpen && (
        <div className="mt-3 space-y-3 rounded-2xl border border-border/70 bg-secondary/25 p-3">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => speak(phrase.jp, { voiceURI: settings.ttsVoiceURI, rate: Math.max(0.6, settings.ttsRate - 0.2) })}
            >
              <Play className="h-4 w-4" />
              Play slow
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => speak(phrase.jp, { voiceURI: settings.ttsVoiceURI, rate: settings.ttsRate })}
            >
              <Play className="h-4 w-4" />
              Play normal
            </Button>
            {!recording ? (
              <Button type="button" size="sm" variant="outline" onClick={() => void startRecording()}>
                <Mic className="h-4 w-4" />
                Record yourself
              </Button>
            ) : (
              <Button type="button" size="sm" variant="destructive" onClick={stopRecording}>
                <Square className="h-4 w-4" />
                Stop recording
              </Button>
            )}
            <Button type="button" size="sm" variant="ghost" disabled={!audioUrl} onClick={comparePlayback}>
              <Waves className="h-4 w-4" />
              Compare
            </Button>
          </div>

          {audioUrl && <audio controls className="w-full" src={audioUrl} />}

          <WeakPointActions
            sourceType="phrase"
            sourceId={phrase.id}
            prompt={`${phrase.jp} · ${phrase.english}`}
            route="/phrases"
            tags={["travel", phrase.scenarioId]}
          />
        </div>
      )}
    </div>
  );
}
