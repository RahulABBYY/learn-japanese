import { createEmptyCard, fsrs, generatorParameters, Rating, State, type Card, type Grade } from "ts-fsrs";

export const fsrsScheduler = fsrs(
  generatorParameters({
    enable_fuzz: true,
    enable_short_term: true,
  }),
);

export type FsrsGrade = "again" | "hard" | "good" | "easy";

const GRADE_MAP: Record<FsrsGrade, Grade> = {
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
  easy: Rating.Easy,
};

export interface SerializedCard {
  due: number;
  stability: number;
  difficulty: number;
  elapsedDays: number;
  scheduledDays: number;
  reps: number;
  lapses: number;
  state: 0 | 1 | 2 | 3;
  lastReview?: number;
  learningSteps?: number;
}

export function newSrsCard(now: Date = new Date()): SerializedCard {
  const c = createEmptyCard(now);
  return serialize(c);
}

export function serialize(card: Card): SerializedCard {
  return {
    due: card.due.getTime(),
    stability: card.stability,
    difficulty: card.difficulty,
    elapsedDays: card.elapsed_days,
    scheduledDays: card.scheduled_days,
    reps: card.reps,
    lapses: card.lapses,
    state: card.state as 0 | 1 | 2 | 3,
    lastReview: card.last_review?.getTime(),
    learningSteps: card.learning_steps,
  };
}

export function deserialize(s: SerializedCard): Card {
  return {
    due: new Date(s.due),
    stability: s.stability,
    difficulty: s.difficulty,
    elapsed_days: s.elapsedDays,
    scheduled_days: s.scheduledDays,
    reps: s.reps,
    lapses: s.lapses,
    state: s.state as State,
    last_review: s.lastReview ? new Date(s.lastReview) : undefined,
    learning_steps: s.learningSteps ?? 0,
  };
}

export function gradeCard(
  current: SerializedCard,
  grade: FsrsGrade,
  now: Date = new Date(),
): SerializedCard {
  const result = fsrsScheduler.next(deserialize(current), now, GRADE_MAP[grade]);
  return serialize(result.card);
}
