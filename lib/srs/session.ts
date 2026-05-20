import { getDb, type StreakLogEntry, type VocabCard } from "@/lib/db/schema";
import { gradeCard, type FsrsGrade, type SerializedCard } from "./fsrs";
import { todayIso } from "@/lib/date";

export async function applyGrade(card: VocabCard, grade: FsrsGrade): Promise<VocabCard> {
  const db = getDb();
  const now = new Date();
  const serialized: SerializedCard = {
    due: card.due,
    stability: card.stability,
    difficulty: card.difficulty,
    elapsedDays: card.elapsedDays,
    scheduledDays: card.scheduledDays,
    reps: card.reps,
    lapses: card.lapses,
    state: card.state,
    lastReview: card.lastReview,
    learningSteps: card.learningSteps,
  };
  const next = gradeCard(serialized, grade, now);
  const updated: VocabCard = { ...card, ...next };
  await db.vocabCards.update(card.id!, next as Partial<VocabCard>);
  await bumpStreak();
  return updated;
}

async function bumpStreak(): Promise<void> {
  const db = getDb();
  const date = todayIso();
  await db.transaction("rw", db.streakLog, async () => {
    const existing = await db.streakLog.where("date").equals(date).first();
    if (existing) {
      await db.streakLog.update(existing.id!, {
        cardsReviewed: existing.cardsReviewed + 1,
      });
    } else {
      const row: StreakLogEntry = { date, cardsReviewed: 1 };
      await db.streakLog.add(row);
    }
  });
}
