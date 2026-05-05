import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '@/utils/constants';
import type { Artwork } from '@/types';

interface RecentlyViewedState {
  items: Artwork[];
  addItem: (artwork: Artwork) => void;
  clearAll: () => void;
}

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (artwork) =>
        set((state) => {
          const filtered = state.items.filter((i) => i.id !== artwork.id);
          return { items: [artwork, ...filtered].slice(0, 20) };
        }),
      clearAll: () => set({ items: [] }),
    }),
    {
      name: STORAGE_KEYS.RECENTLY_VIEWED,
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
