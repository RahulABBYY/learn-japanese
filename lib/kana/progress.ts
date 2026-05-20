import { getDb, type KanaProgress, type KanaScript } from "@/lib/db/schema";

export interface KanaProgressLookup {
  attempts: number;
  correct: number;
  accuracy: number;
}

const ZERO: KanaProgressLookup = { attempts: 0, correct: 0, accuracy: 0 };

export async function recordKanaAnswer(
  char: string,
  script: KanaScript,
  correct: boolean,
): Promise<void> {
  const db = getDb();
  await db.transaction("rw", db.kanaProgress, async () => {
    const existing = await db.kanaProgress.where("kana").equals(char).first();
    if (existing) {
      await db.kanaProgress.update(existing.id!, {
        attempts: existing.attempts + 1,
        correct: existing.correct + (correct ? 1 : 0),
        lastSeenAt: Date.now(),
      });
    } else {
      const row: KanaProgress = {
        kana: char,
        script,
        attempts: 1,
        correct: correct ? 1 : 0,
        lastSeenAt: Date.now(),
      };
      await db.kanaProgress.add(row);
    }
  });
}

export async function getProgressMap(): Promise<Map<string, KanaProgressLookup>> {
  const db = getDb();
  const all = await db.kanaProgress.toArray();
  const map = new Map<string, KanaProgressLookup>();
  for (const row of all) {
    map.set(row.kana, {
      attempts: row.attempts,
      correct: row.correct,
      accuracy: row.attempts > 0 ? row.correct / row.attempts : 0,
    });
  }
  return map;
}

export function progressFor(
  map: Map<string, KanaProgressLookup> | undefined,
  char: string,
): KanaProgressLookup {
  return map?.get(char) ?? ZERO;
}

export function accuracyClass(p: KanaProgressLookup): string {
  if (p.attempts === 0) return "bg-card";
  if (p.attempts < 3) return "bg-emerald-100 dark:bg-emerald-950/30";
  if (p.accuracy >= 0.9) return "bg-emerald-500/80 dark:bg-emerald-700/70";
  if (p.accuracy >= 0.75) return "bg-emerald-400/70 dark:bg-emerald-800/70";
  if (p.accuracy >= 0.5) return "bg-emerald-300/70 dark:bg-emerald-900/70";
  return "bg-emerald-200/80 dark:bg-emerald-950/45";
}
