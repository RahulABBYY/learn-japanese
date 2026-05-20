import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface PhrasesStore {
  favorites: string[];
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
}

export const usePhrasesStore = create<PhrasesStore>()(
  persist(
    (set, get) => ({
      favorites: [],
      toggleFavorite: (id) =>
        set((s) => ({
          favorites: s.favorites.includes(id)
            ? s.favorites.filter((x) => x !== id)
            : [...s.favorites, id],
        })),
      isFavorite: (id) => get().favorites.includes(id),
    }),
    {
      name: "nihongo-phrases-favorites",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
