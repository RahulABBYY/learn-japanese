import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { KanaScript } from "@/lib/db/schema";

interface KanaStore {
  script: KanaScript;
  includeDakuten: boolean;
  includeYouon: boolean;
  setScript: (s: KanaScript) => void;
  setIncludeDakuten: (v: boolean) => void;
  setIncludeYouon: (v: boolean) => void;
}

export const useKanaStore = create<KanaStore>()(
  persist(
    (set) => ({
      script: "hiragana",
      includeDakuten: false,
      includeYouon: false,
      setScript: (script) => set({ script }),
      setIncludeDakuten: (includeDakuten) => set({ includeDakuten }),
      setIncludeYouon: (includeYouon) => set({ includeYouon }),
    }),
    {
      name: "nihongo-kana-prefs",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
