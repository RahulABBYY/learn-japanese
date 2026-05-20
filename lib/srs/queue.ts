import { getDb, type VocabCard } from "@/lib/db/schema";

export interface QueueOptions {
  newCap: number;
  reviewCap: number;
  now?: number;
  topic?: string | null;
  jlptWeekMax?: number;
}

export interface QueueSummary {
  due: number;
  newReady: number;
  learning: number;
  total: number;
}

export async function buildDueQueue(opts: QueueOptions): Promise<VocabCard[]> {
  const db = getDb();
  const now = opts.now ?? Date.now();

  let reviews = await db.vocabCards
    .where("due")
    .belowOrEqual(now)
    .and((c) => c.state !== 0)
    .toArray();

  let newCards = await db.vocabCards
    .where("state")
    .equals(0)
    .toArray();

  if (opts.topic) {
    reviews = reviews.filter((c) => c.topic === opts.topic);
    newCards = newCards.filter((c) => c.topic === opts.topic);
  }
  if (typeof opts.jlptWeekMax === "number") {
    reviews = reviews.filter((c) => (c.jlptWeek ?? Infinity) <= opts.jlptWeekMax!);
    newCards = newCards.filter((c) => (c.jlptWeek ?? Infinity) <= opts.jlptWeekMax!);
  }

  reviews.sort((a, b) => a.due - b.due);
  newCards.sort((a, b) => (a.jlptWeek ?? 0) - (b.jlptWeek ?? 0));

  const cappedReviews = reviews.slice(0, opts.reviewCap);
  const cappedNew = newCards.slice(0, opts.newCap);

  // Interleave so reviews come first, then drip in new cards.
  return [...cappedReviews, ...cappedNew];
}

export async function summarizeQueue(opts: Omit<QueueOptions, "newCap" | "reviewCap"> & { newCap?: number; reviewCap?: number } = {}): Promise<QueueSummary> {
  const db = getDb();
  const now = opts.now ?? Date.now();
  const [due, learning, newReady, total] = await Promise.all([
    db.vocabCards.where("due").belowOrEqual(now).and((c) => c.state !== 0).count(),
    db.vocabCards.where("state").equals(1).count(),
    db.vocabCards.where("state").equals(0).count(),
    db.vocabCards.count(),
  ]);
  return { due, newReady, learning, total };
}

export interface DeckStats {
  total: number;
  new: number;
  learning: number;
  young: number; // state=Review, stability < 21d
  mature: number; // state=Review, stability >= 21d
  relearning: number;
  retention: number; // success rate over last N reviews (defined by lapses/reps for now)
}

export async function deckStats(): Promise<DeckStats> {
  const db = getDb();
  const all = await db.vocabCards.toArray();
  let n = 0, learning = 0, young = 0, mature = 0, rel = 0;
  let totalReps = 0, totalLapses = 0;
  for (const c of all) {
    if (c.state === 0) n += 1;
    else if (c.state === 1) learning += 1;
    else if (c.state === 3) rel += 1;
    else if (c.state === 2) {
      if (c.stability >= 21) mature += 1;
      else young += 1;
    }
    totalReps += c.reps;
    totalLapses += c.lapses;
  }
  const retention = totalReps > 0 ? 1 - totalLapses / totalReps : 1;
  return {
    total: all.length,
    new: n,
    learning,
    young,
    mature,
    relearning: rel,
    retention,
  };
}
