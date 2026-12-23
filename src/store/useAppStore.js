import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { refOf, toCard } from '../utils/titles';

export const useAppStore = create(
  persist(
    (set, get) => ({
      favorites: [], // cards, see toCard
      watchlist: [], // old private list, read only so it can be moved to the shared one (see WatchlistPage)
      recentlyViewed: [], // cards
      searchHistory: [], // search terms
      nickname: '', // shown next to this person's votes

      toggleFavorite: (item) => {
        const { favorites, isFavorite } = get();
        set({
          favorites: isFavorite(item)
            ? favorites.filter((f) => refOf(f) !== refOf(item))
            : [toCard(item), ...favorites],
        });
      },
      isFavorite: (item) => get().favorites.some((f) => refOf(f) === refOf(item)),

      addToRecentlyViewed: (item) => {
        const others = get().recentlyViewed.filter((r) => refOf(r) !== refOf(item));
        // Keep only the most recent 20 items to prevent local storage bloat
        set({ recentlyViewed: [toCard(item), ...others].slice(0, 20) });
      },

      // Search History Actions
      addToSearchHistory: (query) => {
        const cleanQuery = query?.trim();
        if (!cleanQuery) return;
        
        const searchHistory = get().searchHistory;
        const filtered = searchHistory.filter((q) => q.toLowerCase() !== cleanQuery.toLowerCase());
        // Keep only the most recent 10 search queries
        set({ searchHistory: [cleanQuery, ...filtered].slice(0, 10) });
      },
      removeFromSearchHistory: (query) => {
        set({ searchHistory: get().searchHistory.filter((q) => q.toLowerCase() !== query.toLowerCase()) });
      },
      clearSearchHistory: () => {
        set({ searchHistory: [] });
      },
    }),
    {
      name: 'what-to-watch-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
