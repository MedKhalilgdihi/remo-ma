/**
 * lib/commerce/merchandising/promotions.ts — Unified promotion badge system
 * ─────────────────────────────────────────────────────────────────────────────
 * Single source of truth for product badge logic across the site.
 *
 * Previously duplicated in:
 *  - ProductCard (discount badge + new badge + trending badge)
 *  - SwipeProductRail / MiniCard (full badge logic again)
 *  - RankedProductGrid (rank badges)
 *  - FlashDeals (deal badge)
 *  - SpotlightSection (featured badge)
 *
 * Now: every card calls `getPromotionBadge(product, options)` and gets
 * a ready-to-render `PromotionBadge | null`. One badge per product —
 * the highest-priority one wins.
 *
 * Badge priority (highest wins):
 *  1. sold-out    — OOS products (overrides everything)
 *  2. discount    — discount ≥ MIN_DISCOUNT_PCT (strong commercial signal)
 *  3. trending    — in trendingIds (social proof)
 *  4. bestseller  — isBestSeller (sales authority)
 *  5. limited     — low stock + no discount (scarcity)
 *  6. deal        — any discount < MIN_DISCOUNT_PCT (mild deal)
 *  7. new         — isNew (freshness)
 *  8. null        — no badge
 *
 * Pure functions — no I/O, no side effects.
 */

import type { Product }        from '@/types';
import type { PromotionBadge } from './types';

// ── Thresholds ────────────────────────────────────────────────────────────────

const BADGE = {
  /** Minimum discount to show the discount badge (vs a generic "deal" badge) */
  MIN_DISCOUNT_PCT:  10,
  /** Discount level that triggers gradient + animation (fire deal) */
  HOT_DEAL_PCT:      30,
  /** Stock level that triggers the "limited" badge */
  LIMITED_STOCK:      5,
} as const;

// ── Badge definitions ─────────────────────────────────────────────────────────

const BADGES: Record<string, (data?: number) => PromotionBadge> = {
  soldOut: () => ({
    type:    'sold-out',
    labelFr: 'Epuise',
    labelAr: 'نفذ المخزون',
    color:   '#FFFFFF',
    bg:      'rgba(0,0,0,0.65)',
  }),

  discount: (pct = 0) => ({
    type:        'discount',
    labelFr:     `-${pct}%`,
    labelAr:     `${pct}% خصم-`,
    discountPct: pct,
    color:       '#FFFFFF',
    bg:          pct >= BADGE.HOT_DEAL_PCT ? 'linear-gradient(135deg,#E63946,#ff6b35)' : '#E63946',
    gradient:    pct >= BADGE.HOT_DEAL_PCT,
  }),

  trending: () => ({
    type:    'trending',
    labelFr: 'Tendance',
    labelAr: 'رائج',
    color:   '#FFFFFF',
    bg:      'linear-gradient(135deg,#E63946,#ff6b35)',
    gradient: true,
  }),

  bestseller: () => ({
    type:    'bestseller',
    labelFr: 'Best-seller',
    labelAr: 'الأكثر مبيعاً',
    color:   '#FFFFFF',
    bg:      '#2D9A60',
  }),

  limited: (stock = 0) => ({
    type:    'limited',
    labelFr: stock === 1 ? 'Derniere piece' : `${stock} restants`,
    labelAr: stock === 1 ? 'آخر قطعة' : `${stock} فقط`,
    color:   '#92400E',
    bg:      '#FEF3C7',
  }),

  deal: (pct = 0) => ({
    type:        'deal',
    labelFr:     `-${pct}%`,
    labelAr:     `${pct}% خصم-`,
    discountPct: pct,
    color:       '#FFFFFF',
    bg:          '#F97316',
  }),

  newArrival: () => ({
    type:    'new',
    labelFr: 'Nouveau',
    labelAr: 'جديد',
    color:   '#FFFFFF',
    bg:      '#2D9A60',
  }),
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function discountPct(p: Product): number {
  if (!p.originalPrice || p.originalPrice <= p.price) return 0;
  return Math.round((1 - p.price / p.originalPrice) * 100);
}

function stockCount(p: Product): number {
  return typeof p.stock === 'number' ? p.stock : 999;
}

// ── Main API ──────────────────────────────────────────────────────────────────

export interface BadgeOptions {
  trendingIds?: string[];
  /** If true, suppress trending/bestseller badges (e.g. in flash-deals) */
  dealsOnly?:   boolean;
  /** Minimum discount % to show badge (overrides default) */
  minDiscount?: number;
}

/**
 * Get the single highest-priority promotion badge for a product.
 * Returns null if no badge applies.
 *
 * @param product - The product to evaluate
 * @param options - Optional context overrides
 */
export function getPromotionBadge(
  product: Product,
  options: BadgeOptions = {},
): PromotionBadge | null {
  const {
    trendingIds  = [],
    dealsOnly    = false,
    minDiscount  = BADGE.MIN_DISCOUNT_PCT,
  } = options;

  // 1. Sold-out (always shown)
  if (product.status === 'out_of_stock' || stockCount(product) <= 0) {
    return BADGES.soldOut();
  }

  const disc  = discountPct(product);
  const stock = stockCount(product);

  // 2. Discount badge (strong commercial signal)
  if (disc >= minDiscount) {
    return BADGES.discount(disc);
  }

  if (dealsOnly) {
    // In deals-only context: skip social badges, check deal + limited
    if (disc > 0) return BADGES.deal(disc);
    return null;
  }

  // 3. Trending (social momentum)
  if (trendingIds.includes(product.id)) {
    return BADGES.trending();
  }

  // 4. Best-seller (sales authority)
  if (product.isBestSeller) {
    return BADGES.bestseller();
  }

  // 5. Limited stock (scarcity)
  if (stock > 0 && stock <= BADGE.LIMITED_STOCK) {
    return BADGES.limited(stock);
  }

  // 6. Mild deal
  if (disc > 0) {
    return BADGES.deal(disc);
  }

  // 7. New arrival
  if (product.isNew) {
    return BADGES.newArrival();
  }

  return null;
}

/**
 * Batch-compute badges for a product list.
 * Returns a Map<productId, PromotionBadge | null> for O(1) lookup.
 */
export function buildBadgeMap(
  products: Product[],
  options:  BadgeOptions = {},
): Map<string, PromotionBadge | null> {
  const map = new Map<string, PromotionBadge | null>();
  for (const p of products) {
    map.set(p.id, getPromotionBadge(p, options));
  }
  return map;
}
