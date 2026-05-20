import { HIRAGANA, KATAKANA, type KanaCharacter } from "@/lib/data/kana";
import type { KanaScript } from "@/lib/db/schema";

export interface KanaScope {
  script: KanaScript;
  includeDakuten: boolean;
  includeYouon: boolean;
}

export function scopedKana(scope: KanaScope): KanaCharacter[] {
  const all = scope.script === "hiragana" ? HIRAGANA : KATAKANA;
  return all.filter((k) => {
    if (k.type === "base") return true;
    if (k.type === "dakuten" || k.type === "handakuten") return scope.includeDakuten;
    if (k.type === "youon") return scope.includeYouon;
    return false;
  });
}

export function pickRandom<T>(items: readonly T[], rng: () => number = Math.random): T {
  return items[Math.floor(rng() * items.length)]!;
}

export function shuffled<T>(items: readonly T[]): T[] {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}

export function buildOptions(
  correct: KanaCharacter,
  pool: KanaCharacter[],
  optionCount: number = 4,
): KanaCharacter[] {
  const distinct = new Map<string, KanaCharacter>();
  distinct.set(correct.romaji, correct);
  const candidates = shuffled(pool.filter((k) => k.romaji !== correct.romaji));
  for (const c of candidates) {
    if (distinct.size >= optionCount) break;
    if (!distinct.has(c.romaji)) distinct.set(c.romaji, c);
  }
  return shuffled([...distinct.values()]);
}
