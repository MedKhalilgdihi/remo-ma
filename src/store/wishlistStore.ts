import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '@/types';

interface WishlistState {
  items:      Product[];
  has:        (id: string) => boolean;
  toggle:     (product: Product) => void;
  remove:     (id: string) => void;
  clear:      () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],

      has: (id) => get().items.some((p) => p.id === id),

      toggle: (product) => {
        const exists = get().has(product.id);
        if (exists) {
          set((s) => ({ items: s.items.filter((p) => p.id !== product.id) }));
        } else {
          set((s) => ({ items: [...s.items, product] }));
        }
      },

      remove: (id) => set((s) => ({ items: s.items.filter((p) => p.id !== id) })),

      clear: () => set({ items: [] }),
    }),
    {
      name: 'remo-wishlist',
      partialize: (s) => ({ items: s.items }),
    }
  )
);
