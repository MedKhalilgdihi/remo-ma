/**
 * useRecommendations.ts — React hooks for commerce intelligence
 * ─────────────────────────────────────────────────────────────────────────────
 * Combines live user signals from the Zustand store with pure recommendation
 * functions to produce personalised product lists.
 *
 * All hooks are client-only ('use client') — safe to import in any client
 * component. They are memoised to avoid redundant scoring on every render.
 *
 * Available hooks:
 *  - usePersonalized  — signal-weighted picks from a pool (homepage / you-may-like)
 *  - useEcosystem     — ecosystem companions for a given anchor product
 *  - useCrossSell     — complementary products based on current cart
 *  - useMightAlsoNeed — "you might also need" for a single product context
 *  - useTrendingProducts — trending products materialised from IDs + pool
 */
'use client';

import { useMemo }    from 'react';
import type { Product } from '@/types';

import { useSignals, useTrending } from './store';
import { scoreProducts, topN }     from '../recommendations/scoring';
import { getEcosystemProducts }    from '../recommendations/ecosystem';
import { getCrossSell, getMightAlsoNeed } from '../recommendations/crossSell';

// ── usePersonalized ───────────────────────────────────────────────────────────

/**
 * Signal-weighted personalised picks from a product pool.
 * Ideal for "Recommended for you", "Based on your browsing", homepage fills.
 *
 * @param pool    - Full product catalogue slice to score against
 * @param limit   - Max results (default 8)
 * @returns       Sorted product array (highest affinity first)
 */
export function usePersonalized(pool: Product[], limit = 8): Product[] {
  const signals    = useSignals();
  const trendingIds = useTrending();

  return useMemo(() => {
    if (pool.length === 0) return [];

    const scored = scoreProducts(pool, signals, {
      avoidViewed: true,
      trendingIds,
    });

    return topN(scored, limit);
  }, [pool, signals, trendingIds, limit]);
}

// ── useEcosystem ──────────────────────────────────────────────────────────────

/**
 * Ecosystem companions for a given anchor product.
 * Ideal for "Works perfectly with", "Complete your setup" sections on PDP.
 *
 * @param anchor  - The product the user is currently viewing (null-safe)
 * @param pool    - Full product catalogue
 * @param limit   - Max results (default 6)
 */
export function useEcosystem(
  anchor: Product | null,
  pool:   Product[],
  limit = 6,
): Product[] {
  return useMemo(() => {
    if (!anchor || pool.length === 0) return [];
    return getEcosystemProducts(anchor, pool, limit);
  }, [anchor, pool, limit]);
}

// ── useCrossSell ──────────────────────────────────────────────────────────────

/**
 * Cross-sell recommendations based on items currently in the cart.
 * Biases toward cross-category (70%) over same-category (30%).
 * Ideal for cart drawer / checkout upsell strips.
 *
 * @param cartProducts - Products currently in the cart
 * @param pool         - Full product catalogue
 * @param limit        - Max results (default 6)
 */
export function useCrossSell(
  cartProducts: Product[],
  pool:         Product[],
  limit = 6,
): Product[] {
  const signals     = useSignals();
  const trendingIds = useTrending();

  return useMemo(() => {
    if (cartProducts.length === 0 || pool.length === 0) return [];
    return getCrossSell(cartProducts, pool, signals, trendingIds, limit);
  }, [cartProducts, pool, signals, trendingIds, limit]);
}

// ── useMightAlsoNeed ──────────────────────────────────────────────────────────

/**
 * "You might also need" recommendations for a single product context.
 * Uses signal context + graph cross-category bias.
 * Ideal for quick-view modals, PDP sidebar, add-to-cart confirmation.
 *
 * @param anchor  - The product being viewed / just added to cart
 * @param pool    - Full product catalogue
 * @param limit   - Max results (default 4)
 */
export function useMightAlsoNeed(
  anchor: Product | null,
  pool:   Product[],
  limit = 4,
): Product[] {
  const signals     = useSignals();
  const trendingIds = useTrending();

  return useMemo(() => {
    if (!anchor || pool.length === 0) return [];
    return getMightAlsoNeed(anchor, pool, signals, trendingIds, limit);
  }, [anchor, pool, signals, trendingIds, limit]);
}

// ── useTrendingProducts ───────────────────────────────────────────────────────

/**
 * Materialises trending product objects from the trending IDs in the store.
 * IDs are server-computed; this hook resolves them against the client-side pool.
 *
 * @param pool  - Product pool to resolve IDs against
 * @param limit - Max results (default 12)
 */
export function useTrendingProducts(pool: Product[], limit = 12): Product[] {
  const trendingIds = useTrending();

  return useMemo(() => {
    if (trendingIds.length === 0 || pool.length === 0) return [];

    const poolMap = new Map(pool.map(p => [p.id, p]));
    const result: Product[] = [];

    for (const id of trendingIds) {
      if (result.length >= limit) break;
      const p = poolMap.get(id);
      if (p) result.push(p);
    }

    return result;
  }, [trendingIds, pool, limit]);
}
