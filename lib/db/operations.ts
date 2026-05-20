import {
  BackupSchema,
  DEFAULT_SETTINGS,
  getDb,
  type BackupPayload,
  type SettingsRecord,
} from "./schema";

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
  const [kanaProgress, vocabCards, quizAttempts, streakLog, settings] = await Promise.all([
    db.kanaProgress.toArray(),
    db.vocabCards.toArray(),
    db.quizAttempts.toArray(),
    db.streakLog.toArray(),
    db.settings.toArray(),
  ]);
  return {
    version: 1,
    exportedAt: Date.now(),
    kanaProgress,
    vocabCards,
    quizAttempts,
    streakLog,
    settings,
  };
}

export async function importBackup(raw: unknown): Promise<{ replaced: number }> {
  const payload = BackupSchema.parse(raw);
  const db = getDb();
  let replaced = 0;
  await db.transaction(
    "rw",
    [db.kanaProgress, db.vocabCards, db.quizAttempts, db.streakLog, db.settings],
    async () => {
      await Promise.all([
        db.kanaProgress.clear(),
        db.vocabCards.clear(),
        db.quizAttempts.clear(),
        db.streakLog.clear(),
        db.settings.clear(),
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
    },
  );
  return { replaced };
}

export async function resetAllData(): Promise<void> {
  const db = getDb();
  await db.transaction(
    "rw",
    [db.kanaProgress, db.vocabCards, db.quizAttempts, db.streakLog, db.settings],
    async () => {
      await Promise.all([
        db.kanaProgress.clear(),
        db.vocabCards.clear(),
        db.quizAttempts.clear(),
        db.streakLog.clear(),
        db.settings.clear(),
      ]);
    },
  );
}
