/**
 * lib/commerce/merchandising/urgency.ts — Unified urgency signal system
 * ─────────────────────────────────────────────────────────────────────────────
 * Single source of truth for ALL urgency signals across the site.
 *
 * Previously scattered across:
 *  - ProductCard (local badge logic for low-stock, discount)
 *  - SwipeProductRail / MiniCard (duplicated badge logic)
 *  - FlashDeals (its own countdown + badge)
 *  - StickyBuyBar (no urgency shown at all)
 *  - RankedProductGrid (no urgency)
 *
 * Now: all components call `getUrgencySignal(product, { trendingIds })` and
 * receive a ready-to-render `UrgencySignal | null`.
 *
 * Priority order (highest wins — only one signal shown at a time):
 *  1. VERY_LOW_STOCK  — stock === 1  (critical scarcity)
 *  2. LOW_STOCK       — stock 2–5    (urgency)
 *  3. DEAL_PRESSURE   — discount ≥ 25% (deal urgency)
 *  4. TRENDING        — in trendingIds (social proof)
 *  5. NEW_ARRIVAL     — isNew (freshness)
 *  6. null            — no signal
 *
 * Pure functions — no I/O, no side effects.
 */

import type { Product }       from '@/types';
import type { UrgencySignal } from './types';

// ── Thresholds ────────────────────────────────────────────────────────────────

const URGENCY = {
  VERY_LOW_STOCK:    1,   // stock === 1
  LOW_STOCK:         5,   // stock 2–5
  DEAL_THRESHOLD:   25,   // discount ≥ 25%
} as const;

// ── Signal definitions ─────────────────────────────────────────────────────────

const SIGNALS = {
  VERY_LOW_STOCK: (stock: number): UrgencySignal => ({
    type:      'very-low-stock',
    intensity: 'high',
    labelFr:   'Derniere piece !',
    labelAr:   'آخر قطعة !',
    color:     '#DC2626',
    bgColor:   '#FEF2F2',
    animated:  true,
    stock,
  } as UrgencySignal),

  LOW_STOCK: (stock: number): UrgencySignal => ({
    type:      'low-stock',
    intensity: 'medium',
    labelFr:   `Plus que ${stock} en stock`,
    labelAr:   `آخر ${stock} قطع في المخزون`,
    color:     '#D97706',
    bgColor:   '#FFFBEB',
    animated:  false,
    stock,
  } as UrgencySignal & { stock: number }),

  DEAL_PRESSURE: (pct: number): UrgencySignal => ({
    type:      'deal-pressure',
    intensity: pct >= 40 ? 'high' : 'medium',
    labelFr:   `Offre limitee -${pct}%`,
    labelAr:   `عرض محدود -${pct}%`,
    color: 'var(--color-primary)',
    bgColor:   '#FEF0F1',
    animated:  false,
  }),

  TRENDING: (): UrgencySignal => ({
    type:      'trending',
    intensity: 'medium',
    labelFr:   'Article tendance',
    labelAr:   'منتج رائج',
    color:     '#7C3AED',
    bgColor:   '#F5F3FF',
    animated:  false,
  }),

  NEW_ARRIVAL: (): UrgencySignal => ({
    type:      'new-arrival',
    intensity: 'low',
    labelFr:   'Nouveaute',
    labelAr:   'وصل حديثاً',
    color:     '#2D9A60',
    bgColor:   '#F0FAF5',
    animated:  false,
  }),
} as const;

// ── Helpers ───────────────────────────────────────────────────────────────────

function discountPct(p: Product): number {
  if (!p.originalPrice || p.originalPrice <= p.price) return 0;
  return Math.round((1 - p.price / p.originalPrice) * 100);
}

function currentStock(p: Product): number | null {
  if (typeof p.stock !== 'number') return null;
  return p.stock;
}

// ── Main API ──────────────────────────────────────────────────────────────────

export interface UrgencyOptions {
  trendingIds?: string[];
  /** If true, suppress new-arrival and trending signals (e.g. in flash-deals context) */
  dealsOnly?:   boolean;
}

/**
 * Get the highest-priority urgency signal for a product.
 * Returns null if no urgency applies.
 *
 * @param product    - The product to evaluate
 * @param options    - Optional trending IDs and context overrides
 */
export function getUrgencySignal(
  product: Product,
  options: UrgencyOptions = {},
): UrgencySignal | null {
  const { trendingIds = [], dealsOnly = false } = options;

  // Skip sold-out products — "Sold out" is a promotion badge, not an urgency signal
  if (product.status === 'out_of_stock') return null;

  const stock = currentStock(product);

  // Priority 1 — Very low stock (1 item left)
  if (stock !== null && stock === URGENCY.VERY_LOW_STOCK) {
    return SIGNALS.VERY_LOW_STOCK(stock);
  }

  // Priority 2 — Low stock (2–5 items)
  if (stock !== null && stock > 0 && stock <= URGENCY.LOW_STOCK) {
    return SIGNALS.LOW_STOCK(stock);
  }

  // Priority 3 — Strong deal pressure
  const disc = discountPct(product);
  if (disc >= URGENCY.DEAL_THRESHOLD) {
    return SIGNALS.DEAL_PRESSURE(disc);
  }

  if (dealsOnly) return null;

  // Priority 4 — Trending (social proof)
  if (trendingIds.includes(product.id)) {
    return SIGNALS.TRENDING();
  }

  // Priority 5 — New arrival
  if (product.isNew) {
    return SIGNALS.NEW_ARRIVAL();
  }

  return null;
}

/**
 * Batch-compute urgency signals for a list of products.
 * Returns a Map<productId, UrgencySignal | null> for O(1) lookup in render.
 */
export function buildUrgencyMap(
  products: Product[],
  options:  UrgencyOptions = {},
): Map<string, UrgencySignal | null> {
  const map = new Map<string, UrgencySignal | null>();
  for (const p of products) {
    map.set(p.id, getUrgencySignal(p, options));
  }
  return map;
}

/**
 * Get only products that have an urgency signal of at least `minIntensity`.
 * Useful for populating "urgent" slots in flash-deals sections.
 */
export function filterUrgent(
  products: Product[],
  options:  UrgencyOptions & { minIntensity?: 'low' | 'medium' | 'high' } = {},
): Product[] {
  const intensityRank = { low: 0, medium: 1, high: 2 };
  const min = intensityRank[options.minIntensity ?? 'low'];
  return products.filter(p => {
    const sig = getUrgencySignal(p, options);
    if (!sig) return false;
    return intensityRank[sig.intensity] >= min;
  });
}
