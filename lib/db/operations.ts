import {
  BackupSchema,
  DEFAULT_SETTINGS,
  getDb,
  type BackupPayload,
  type SettingsRecord,
} from "./schema";

const PHRASES_STORE_KEY = "nihongo-phrases-favorites";
const KANA_STORE_KEY = "nihongo-kana-prefs";

function readLocalState() {
  if (typeof window === "undefined") return undefined;
  return {
    phrases: localStorage.getItem(PHRASES_STORE_KEY),
    kana: localStorage.getItem(KANA_STORE_KEY),
  };
}

function writeLocalState(payload?: { phrases?: unknown; kana?: unknown }) {
  if (typeof window === "undefined" || !payload) return;
  if (payload.phrases !== undefined) {
    if (payload.phrases == null) {
      localStorage.removeItem(PHRASES_STORE_KEY);
    } else {
      localStorage.setItem(
        PHRASES_STORE_KEY,
        typeof payload.phrases === "string" ? payload.phrases : JSON.stringify(payload.phrases),
      );
    }
  }
  if (payload.kana !== undefined) {
    if (payload.kana == null) {
      localStorage.removeItem(KANA_STORE_KEY);
    } else {
      localStorage.setItem(
        KANA_STORE_KEY,
        typeof payload.kana === "string" ? payload.kana : JSON.stringify(payload.kana),
      );
    }
  }
}

function clearLocalState() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(PHRASES_STORE_KEY);
  localStorage.removeItem(KANA_STORE_KEY);
}

export async function ensureSettings(): Promise<SettingsRecord> {
  const db = getDb();
  const existing = await db.settings.get("singleton");
  if (existing) return existing;
  const fresh: SettingsRecord = { ...DEFAULT_SETTINGS, createdAt: Date.now() };
  await db.settings.put(fresh);
  return fresh;
}

export async function exportBackup(): Promise<BackupPayload> {
  const db = getDb();
  const [kanaProgress, vocabCards, quizAttempts, streakLog, settings, dailyTaskProgress, studyJournal] = await Promise.all([
    db.kanaProgress.toArray(),
    db.vocabCards.toArray(),
    db.quizAttempts.toArray(),
    db.streakLog.toArray(),
    db.settings.toArray(),
    db.dailyTaskProgress.toArray(),
    db.studyJournal.toArray(),
  ]);
  return {
    version: 2,
    exportedAt: Date.now(),
    kanaProgress,
    vocabCards,
    quizAttempts,
    streakLog,
    settings,
    dailyTaskProgress,
    studyJournal,
    localState: readLocalState(),
  };
}

export async function importBackup(raw: unknown): Promise<{ replaced: number }> {
  const payload = BackupSchema.parse(raw);
  const db = getDb();
  let replaced = 0;
  await db.transaction(
    "rw",
    [
      db.kanaProgress,
      db.vocabCards,
      db.quizAttempts,
      db.streakLog,
      db.settings,
      db.dailyTaskProgress,
      db.studyJournal,
    ],
    async () => {
      await Promise.all([
        db.kanaProgress.clear(),
        db.vocabCards.clear(),
        db.quizAttempts.clear(),
        db.streakLog.clear(),
        db.settings.clear(),
        db.dailyTaskProgress.clear(),
        db.studyJournal.clear(),
      ]);
      if (payload.kanaProgress.length) {
        await db.kanaProgress.bulkAdd(payload.kanaProgress);
        replaced += payload.kanaProgress.length;
      }
      if (payload.vocabCards.length) {
        await db.vocabCards.bulkAdd(payload.vocabCards);
        replaced += payload.vocabCards.length;
      }
      if (payload.quizAttempts.length) {
        await db.quizAttempts.bulkAdd(payload.quizAttempts);
        replaced += payload.quizAttempts.length;
      }
      if (payload.streakLog.length) {
        await db.streakLog.bulkAdd(payload.streakLog);
        replaced += payload.streakLog.length;
      }
      if (payload.settings.length) {
        await db.settings.bulkPut(payload.settings);
        replaced += payload.settings.length;
      }
      if (payload.dailyTaskProgress.length) {
        await db.dailyTaskProgress.bulkAdd(payload.dailyTaskProgress);
        replaced += payload.dailyTaskProgress.length;
      }
      if (payload.studyJournal.length) {
        await db.studyJournal.bulkAdd(payload.studyJournal);
        replaced += payload.studyJournal.length;
      }
    },
  );
  clearLocalState();
  writeLocalState(payload.localState);
  return { replaced };
}

export async function resetAllData(): Promise<void> {
  const db = getDb();
  await db.transaction(
    "rw",
    [
      db.kanaProgress,
      db.vocabCards,
      db.quizAttempts,
      db.streakLog,
      db.settings,
      db.dailyTaskProgress,
      db.studyJournal,
    ],
    async () => {
      await Promise.all([
        db.kanaProgress.clear(),
        db.vocabCards.clear(),
        db.quizAttempts.clear(),
        db.streakLog.clear(),
        db.settings.clear(),
        db.dailyTaskProgress.clear(),
        db.studyJournal.clear(),
      ]);
    },
  );
  clearLocalState();
}
