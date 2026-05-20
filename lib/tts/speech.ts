export interface TtsSnapshot {
  available: boolean;
  voices: SpeechSynthesisVoice[];
  jaVoices: SpeechSynthesisVoice[];
}

export function isTtsAvailable(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function getTtsSnapshot(): TtsSnapshot {
  if (!isTtsAvailable()) {
    return { available: false, voices: [], jaVoices: [] };
  }
  const voices = window.speechSynthesis.getVoices();
  return {
    available: true,
    voices,
    jaVoices: voices.filter((v) => v.lang.toLowerCase().startsWith("ja")),
  };
}

export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (!isTtsAvailable()) {
      resolve([]);
      return;
    }
    const existing = window.speechSynthesis.getVoices();
    if (existing.length > 0) {
      resolve(existing);
      return;
    }
    const onVoicesChanged = () => {
      const v = window.speechSynthesis.getVoices();
      window.speechSynthesis.removeEventListener("voiceschanged", onVoicesChanged);
      resolve(v);
    };
    window.speechSynthesis.addEventListener("voiceschanged", onVoicesChanged);
    setTimeout(() => {
      window.speechSynthesis.removeEventListener("voiceschanged", onVoicesChanged);
      resolve(window.speechSynthesis.getVoices());
    }, 1500);
  });
}

export interface SpeakOptions {
  voiceURI?: string | null;
  rate?: number;
  pitch?: number;
}

export function speak(text: string, opts: SpeakOptions = {}): void {
  if (!isTtsAvailable()) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ja-JP";
  utterance.rate = opts.rate ?? 0.9;
  utterance.pitch = opts.pitch ?? 1;
  const voices = window.speechSynthesis.getVoices();
  const target =
    (opts.voiceURI && voices.find((v) => v.voiceURI === opts.voiceURI)) ||
    voices.find((v) => v.lang.toLowerCase().startsWith("ja"));
  if (target) utterance.voice = target;
  window.speechSynthesis.speak(utterance);
}
