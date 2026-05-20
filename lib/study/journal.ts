import { getDb, type StudyJournalEntry, type WeakPointKind, type WeakPointSource } from "@/lib/db/schema";

export interface JournalPayload {
  kind: WeakPointKind;
  sourceType: WeakPointSource;
  sourceId: string;
  prompt: string;
  note?: string;
  route?: string;
  tags?: string[];
}

export async function recordWeakPoint(payload: JournalPayload): Promise<void> {
  const db = getDb();
  const now = Date.now();
  const existing = await db.studyJournal
    .where("[sourceType+sourceId+kind]")
    .equals([payload.sourceType, payload.sourceId, payload.kind])
    .first();

  if (existing) {
    await db.studyJournal.update(existing.id!, {
      prompt: payload.prompt,
      note: payload.note ?? existing.note,
      route: payload.route ?? existing.route,
      tags: payload.tags ?? existing.tags,
      count: existing.count + 1,
      lastMarkedAt: now,
    });
    return;
  }

  const row: StudyJournalEntry = {
    sourceType: payload.sourceType,
    sourceId: payload.sourceId,
    kind: payload.kind,
    prompt: payload.prompt,
    note: payload.note,
    route: payload.route,
    tags: payload.tags ?? [],
    count: 1,
    firstMarkedAt: now,
    lastMarkedAt: now,
  };
  await db.studyJournal.add(row);
}

export async function recentJournalEntries(limit = 30): Promise<StudyJournalEntry[]> {
  return getDb().studyJournal.orderBy("lastMarkedAt").reverse().limit(limit).toArray();
}
