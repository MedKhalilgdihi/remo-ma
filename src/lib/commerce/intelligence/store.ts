/**
 * store.ts — Commerce Intelligence Zustand Store
 * ─────────────────────────────────────────────────────────────────────────────
 * Tracks user behavioural signals in-session for personalised recommendations.
 * Persisted to sessionStorage — cleared automatically when the tab closes.
 *
 * Architecture:
 *  - This store is client-only ('use client')
 *  - It is populated by tracking calls from components (ProductCard, PDP, etc.)
 *  - Trending IDs are seeded from the server via CommerceProvider on mount
 *  - Downstream hooks read signals + call pure recommendation functions
 */
'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Product } from '@/types';
import type { UserSignals, CommerceIntelligence } from '../types';
import { EMPTY_SIGNALS } from '../types';

// ── History management ────────────────────────────────────────────────────────

const MAX_HISTORY = 30;

function addUnique(arr: string[], val: string, max = MAX_HISTORY): string[] {
  return [...arr.filter(x => x !== val), val].slice(-max);
}

// ── Store shape ───────────────────────────────────────────────────────────────

interface IntelligenceStore extends CommerceIntelligence {
  _hydrated: boolean;
}

// ── Store definition ──────────────────────────────────────────────────────────

export const useIntelligenceStore = create<IntelligenceStore>()(
  persist(
    (set) => ({
      signals:   { ...EMPTY_SIGNALS, sessionStart: Date.now() },
      trending:  [],
      _hydrated: false,

      // ── Signal trackers ───────────────────────────────────────────────────

      trackProductView: (p: Product) =>
        set(state => ({
          signals: {
            ...state.signals,
            viewedProductIds: addUnique(state.signals.viewedProductIds, p.id),
            viewedCategoryIds: p.categoryId
              ? addUnique(state.signals.viewedCategoryIds, p.categoryId)
              : state.signals.viewedCategoryIds,
            viewedBrands: p.brand
              ? addUnique(state.signals.viewedBrands, p.brand)
              : state.signals.viewedBrands,
          },
        })),

      trackCategoryView: (categoryId: string) =>
        set(state => ({
          signals: {
            ...state.signals,
            viewedCategoryIds: addUnique(state.signals.viewedCategoryIds, categoryId),
          },
        })),

      trackBrandView: (brand: string) =>
        set(state => ({
          signals: {
            ...state.signals,
            viewedBrands: addUnique(state.signals.viewedBrands, brand),
          },
        })),

      trackAddToCart: (p: Product) =>
        set(state => ({
          signals: {
            ...state.signals,
            cartProductIds: addUnique(state.signals.cartProductIds, p.id),
            cartCategoryIds: p.categoryId
              ? addUnique(state.signals.cartCategoryIds, p.categoryId)
              : state.signals.cartCategoryIds,
            cartBrands: p.brand
              ? addUnique(state.signals.cartBrands, p.brand)
              : state.signals.cartBrands,
          },
        })),

      // ── Server seed ───────────────────────────────────────────────────────

      seedTrending: (ids: string[]) => set({ trending: ids }),
    }),
    {
      name: 'remo-intelligence-v1',
      storage: createJSONStorage(() =>
        // SSR-safe: provide a no-op storage on the server
        typeof window !== 'undefined'
          ? sessionStorage
          : {
              getItem:    () => null,
              setItem:    () => {},
              removeItem: () => {},
            }
      ),
      // Only persist signals + trending; _hydrated is runtime-only
      partialize: (state) => ({
        signals:  state.signals,
        trending: state.trending,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) state._hydrated = true;
      },
    }
  )
);

// ── Granular selectors (memoisation-friendly) ─────────────────────────────────

export const useSignals  = (): UserSignals => useIntelligenceStore(s => s.signals);
export const useTrending = (): string[]    => useIntelligenceStore(s => s.trending);

export const useTrackProductView  = () => useIntelligenceStore(s => s.trackProductView);
export const useTrackCategoryView = () => useIntelligenceStore(s => s.trackCategoryView);
export const useTrackBrandView    = () => useIntelligenceStore(s => s.trackBrandView);
export const useTrackAddToCart    = () => useIntelligenceStore(s => s.trackAddToCart);
