/**
 * compareStore — product comparison (max 4 products)
 * Persisted to localStorage as 'remo-compare'
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '@/types';

const MAX_COMPARE = 4;

interface CompareState {
  items:  Product[];
  has:    (id: string) => boolean;
  toggle: (product: Product) => void;
  remove: (id: string) => void;
  clear:  () => void;
  isFull: () => boolean;
}

export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => ({
      items: [],

      has: (id) => get().items.some((p) => p.id === id),

      toggle: (product) => {
        const state = get();
        if (state.has(product.id)) {
          set((s) => ({ items: s.items.filter((p) => p.id !== product.id) }));
        } else {
          if (state.items.length >= MAX_COMPARE) return; // silently cap
          set((s) => ({ items: [...s.items, product] }));
        }
      },

      remove: (id) => set((s) => ({ items: s.items.filter((p) => p.id !== id) })),

      clear: () => set({ items: [] }),

      isFull: () => get().items.length >= MAX_COMPARE,
    }),
    {
      name: 'remo-compare',
      partialize: (s) => ({ items: s.items }),
    }
  )
);
