import Dexie, { type Table } from "dexie";
import { z } from "zod";

export type KanaScript = "hiragana" | "katakana";

export interface KanaProgress {
  id?: number;
  kana: string;
  script: KanaScript;
  attempts: number;
  correct: number;
  lastSeenAt: number;
}

export interface VocabCard {
  id?: number;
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

  japanese: string;
  reading: string;
  romaji: string;
  meaning: string;
  example?: string;
  exampleReading?: string;
  exampleMeaning?: string;
  partOfSpeech?: string;
  tags: string[];
  topic?: string;
  jlptWeek?: number;
  addedAt: number;
  source?: string;
}

export type QuizType =
  | "vocab-mcq"
  | "grammar-fill"
  | "kana-read"
  | "reading-comp"
  | "mock";

export interface QuizQuestionResult {
  q: string;
  userAnswer: string;
  correctAnswer: string;
  correct: boolean;
}

export interface QuizAttempt {
  id?: number;
  type: QuizType;
  startedAt: number;
  finishedAt: number;
  totalQuestions: number;
  correctCount: number;
  questionResults: QuizQuestionResult[];
}

export interface StreakLogEntry {
  id?: number;
  date: string;
  cardsReviewed: number;
  minutesStudied?: number;
}

export interface SettingsRecord {
  id: "singleton";
  startDate: string;
  examDate: string;
  dailyNewCards: number;
  dailyReviewCap: number;
  ttsVoiceURI: string | null;
  ttsRate: number;
  theme: "system" | "light" | "dark";
  createdAt: number;
}

export const SettingsSchema = z.object({
  id: z.literal("singleton"),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  examDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  dailyNewCards: z.number().int().min(0).max(200),
  dailyReviewCap: z.number().int().min(0).max(1000),
  ttsVoiceURI: z.string().nullable(),
  ttsRate: z.number().min(0.5).max(2),
  theme: z.enum(["system", "light", "dark"]),
  createdAt: z.number(),
});

export const BackupSchema = z.object({
  version: z.literal(1),
  exportedAt: z.number(),
  kanaProgress: z.array(z.any()),
  vocabCards: z.array(z.any()),
  quizAttempts: z.array(z.any()),
  streakLog: z.array(z.any()),
  settings: z.array(SettingsSchema),
});

export type BackupPayload = z.infer<typeof BackupSchema>;

class NihongoDB extends Dexie {
  kanaProgress!: Table<KanaProgress, number>;
  vocabCards!: Table<VocabCard, number>;
  quizAttempts!: Table<QuizAttempt, number>;
  streakLog!: Table<StreakLogEntry, number>;
  settings!: Table<SettingsRecord, string>;

  constructor() {
    super("nihongo-n5");
    this.version(1).stores({
      kanaProgress: "++id, &kana, script",
      vocabCards: "++id, due, state, [topic+state], *tags, jlptWeek",
      quizAttempts: "++id, finishedAt, type",
      streakLog: "++id, &date",
      settings: "id",
    });
  }
}

let _db: NihongoDB | null = null;

export function getDb(): NihongoDB {
  if (typeof window === "undefined") {
    throw new Error("Dexie can only be used in the browser. Wrap calls in useEffect or check for typeof window.");
  }
  if (!_db) _db = new NihongoDB();
  return _db;
}

export const DEFAULT_SETTINGS: SettingsRecord = {
  id: "singleton",
  startDate: "2026-05-19",
  examDate: "2026-11-15",
  dailyNewCards: 10,
  dailyReviewCap: 200,
  ttsVoiceURI: null,
  ttsRate: 0.9,
  theme: "system",
  createdAt: 0,
};
