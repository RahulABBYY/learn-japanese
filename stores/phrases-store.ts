import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface PhrasesStore {
  favorites: string[];
  tripMode: boolean;
  toggleFavorite: (id: string) => void;
  setTripMode: (value: boolean) => void;
  isFavorite: (id: string) => boolean;
}

export const usePhrasesStore = create<PhrasesStore>()(
  persist(
    (set, get) => ({
      favorites: [],
      tripMode: false,
      toggleFavorite: (id) =>
        set((s) => ({
          favorites: s.favorites.includes(id)
            ? s.favorites.filter((x) => x !== id)
            : [...s.favorites, id],
        })),
      setTripMode: (tripMode) => set({ tripMode }),
      isFavorite: (id) => get().favorites.includes(id),
    }),
    {
      name: "nihongo-phrases-favorites",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
