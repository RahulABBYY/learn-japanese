import { getDb, type VocabCard } from "@/lib/db/schema";
import { VOCAB_N5 } from "@/lib/data/vocab-n5";
import { newSrsCard } from "./fsrs";

export interface SeedSummary {
  inserted: number;
  skipped: number;
  total: number;
}

export async function seedN5Deck(): Promise<SeedSummary> {
  const db = getDb();
  const existing = await db.vocabCards.toArray();
  const present = new Set(existing.map((c) => `${c.japanese}|${c.reading}`));
  const now = Date.now();
  const rows: VocabCard[] = [];
  for (const v of VOCAB_N5) {
    const key = `${v.expression}|${v.reading}`;
    if (present.has(key)) continue;
    const fsrs = newSrsCard();
    rows.push({
      ...fsrs,
      japanese: v.expression,
      reading: v.reading,
      romaji: v.romaji,
      meaning: v.meaning,
      tags: v.tags,
      topic: v.topic ?? undefined,
      jlptWeek: v.jlptWeek,
      addedAt: now,
      source: "open-anki-jlpt-decks",
    });
  }
  if (rows.length > 0) {
    await db.vocabCards.bulkAdd(rows);
  }
  return {
    inserted: rows.length,
    skipped: VOCAB_N5.length - rows.length,
    total: existing.length + rows.length,
  };
}
