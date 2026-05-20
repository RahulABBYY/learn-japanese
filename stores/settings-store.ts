import { create } from "zustand";
import { DEFAULT_SETTINGS, getDb, type SettingsRecord } from "@/lib/db/schema";

interface SettingsStore {
  loaded: boolean;
  settings: SettingsRecord;
  load: () => Promise<void>;
  update: (patch: Partial<Omit<SettingsRecord, "id" | "createdAt">>) => Promise<void>;
  reload: () => Promise<void>;
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  loaded: false,
  settings: { ...DEFAULT_SETTINGS, createdAt: 0 },
  load: async () => {
    if (typeof window === "undefined") return;
    const db = getDb();
    let existing = await db.settings.get("singleton");
    if (!existing) {
      existing = { ...DEFAULT_SETTINGS, createdAt: Date.now() };
      await db.settings.put(existing);
    }
    set({ settings: existing, loaded: true });
  },
  update: async (patch) => {
    const current = get().settings;
    const next: SettingsRecord = { ...current, ...patch };
    await getDb().settings.put(next);
    set({ settings: next });
  },
  reload: async () => {
    if (typeof window === "undefined") return;
    const existing = await getDb().settings.get("singleton");
    if (existing) set({ settings: existing });
  },
}));
