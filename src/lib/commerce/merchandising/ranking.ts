/**
 * lib/commerce/merchandising/ranking.ts — Unified product ranking engine
 * ─────────────────────────────────────────────────────────────────────────────
 * Single source of truth for how products are ordered in ANY surface.
 *
 * Previously: each section (FlashDeals, RankedProductGrid, ProductSection,
 * CategoryGrid) applied its own sort logic independently. This caused:
 *  - Inconsistent ordering between homepage and category
 *  - Redundant computation
 *  - No single place to improve ranking globally
 *
 * Now: all ranking flows through `rankProducts(products, options)`.
 *
 * Ranking strategies:
 *
 *  merch-score    — Weighted intelligence score (trending 30% + quality 25%
 *                   + freshness 20% + urgency 15% + engagement 10%).
 *                   Best for homepage sections where impressions are precious.
 *
 *  sales-velocity — Sort by estimated purchase frequency.
 *                   Best for "Popular" / category top-of-grid.
 *
 *  deal-depth     — Sort by discount % descending, then by stock urgency.
 *                   Best for flash deals, promotions pages.
 *
 *  freshness      — Sort by isNew + recency signals.
 *                   Best for "New arrivals" sections.
 *
 *  conversion     — Sort by rating × review density.
 *                   Best for search results (most likely to satisfy).
 *
 *  random-seeded  — Deterministic pseudo-random for diversity.
 *                   Best for diversity injection in long grids.
 *
 * Pure functions — no side effects, no I/O.
 */

import type { Product }                          from '@/types';
import type { RankedProduct, RankingOptions, RankingStrategy } from './types';

// ── Default strategy per context ──────────────────────────────────────────────

const CONTEXT_STRATEGY: Record<string, RankingStrategy> = {
  'homepage-hero':          'merch-score',
  'homepage-grid':          'merch-score',
  'homepage-ranked':        'sales-velocity',
  'homepage-flash':         'deal-depth',
  'category-grid':          'sales-velocity',
  'search-results':         'conversion',
  'pdp-related':            'conversion',
  'pdp-accessories':        'merch-score',
  'cart-upsell':            'conversion',
  'checkout-reassurance':   'merch-score',
};

// ── Scoring helpers ───────────────────────────────────────────────────────────

function clamp(v: number, min = 0, max = 100): number {
  return Math.round(Math.min(max, Math.max(min, v)));
}

/** Compute a heuristic merchandising score (0–100) from raw product fields. */
function heuristicMerchScore(p: Product, trendingIds: string[]): number {
  let score = 0;

  // Trending / social momentum (0–30)
  if (trendingIds.includes(p.id)) score += 30;
  else if (p.isBestSeller)        score += 18;

  // Quality proxy via reviews (0–25)
  const reviews = p.reviewCount ?? 0;
  const rating  = p.rating ?? 0;
  if (reviews > 0 && rating > 0) {
    score += clamp(Math.log2(reviews + 1) * 5 + (rating - 3) * 4, 0, 25);
  }

  // Freshness / new arrival (0–20)
  if (p.isNew) score += 20;

  // Urgency — scarcity + deal (0–15)
  const stock = typeof p.stock === 'number' ? p.stock : 999;
  if (stock > 0 && stock <= 3)  score += 15;
  else if (stock > 0 && stock <= 8) score += 8;

  const disc = p.originalPrice && p.originalPrice > p.price
    ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;
  if (disc >= 30) score += 5;

  // Engagement tie-breaker (0–10)
  if (p.isFeatured) score += 6;
  if (rating >= 4.5) score += 4;

  return clamp(score);
}

/** Discount percentage for a product (0 if not on sale). */
function discountPct(p: Product): number {
  if (!p.originalPrice || p.originalPrice <= p.price) return 0;
  return Math.round((1 - p.price / p.originalPrice) * 100);
}

/** Sales velocity proxy (0–100). */
function salesVelocityScore(p: Product): number {
  let score = 0;
  if (p.isBestSeller) score += 40;
  const reviews = p.reviewCount ?? 0;
  if (reviews > 0) score += clamp(Math.log2(reviews + 1) * 7.5, 0, 30);
  const rating = p.rating ?? 0;
  if (rating >= 3) score += clamp((rating - 3) * 10, 0, 20);
  const stock = typeof p.stock === 'number' ? p.stock : 999;
  if (stock > 0) score += 10;
  return clamp(score);
}

/** Conversion quality score (0–100): rating × review density. */
function conversionScore(p: Product): number {
  const rating  = p.rating ?? 0;
  const reviews = p.reviewCount ?? 0;
  if (rating === 0) return 0;
  return clamp(rating / 5 * Math.log2(reviews + 2) * 15);
}

/** Freshness score: isNew is dominant, then recency signals. */
function freshnessScore(p: Product): number {
  let score = 0;
  if (p.isNew)       score += 60;
  if (p.isFeatured)  score += 20;
  const disc = discountPct(p);
  if (disc > 0 && disc < 20) score += 10; // recent price change
  return clamp(score);
}

/** Deterministic pseudo-random score seeded by product ID. */
function seededScore(p: Product): number {
  let h = 0;
  for (let i = 0; i < p.id.length; i++) {
    h = (h * 31 + p.id.charCodeAt(i)) | 0;
  }
  return Math.abs(h) % 100;
}

// ── Strategy scorers ──────────────────────────────────────────────────────────

function scoreByStrategy(
  p:           Product,
  strategy:    RankingStrategy,
  trendingIds: string[],
): number {
  switch (strategy) {
    case 'merch-score':    return heuristicMerchScore(p, trendingIds);
    case 'sales-velocity': return salesVelocityScore(p);
    case 'deal-depth':     return discountPct(p);
    case 'freshness':      return freshnessScore(p);
    case 'conversion':     return conversionScore(p);
    case 'random-seeded':  return seededScore(p);
    default:               return heuristicMerchScore(p, trendingIds);
  }
}

// ── OOS demotion ──────────────────────────────────────────────────────────────

function isOutOfStock(p: Product): boolean {
  return p.status === 'out_of_stock' ||
    (typeof p.stock === 'number' && p.stock <= 0);
}

// ── Main ranker ───────────────────────────────────────────────────────────────

/**
 * Rank a product collection for a given context.
 *
 * @param products - Raw product array (order irrelevant)
 * @param options  - Ranking context and options
 * @returns        Ordered array of RankedProduct (highest score first)
 */
export function rankProducts(
  products: Product[],
  options:  RankingOptions,
): RankedProduct[] {
  const {
    context,
    trendingIds  = [],
    maxItems,
    degradeOOS   = true,
    strategy: forcedStrategy,
  } = options;

  const strategy = forcedStrategy ?? CONTEXT_STRATEGY[context] ?? 'merch-score';

  // Score every product
  const scored = products.map(p => ({
    product:    p,
    score:      scoreByStrategy(p, strategy, trendingIds),
    isDemoted:  isOutOfStock(p),
  }));

  // Sort: in-stock first (by score desc), then OOS (by score desc)
  if (degradeOOS) {
    scored.sort((a, b) => {
      if (a.isDemoted !== b.isDemoted) return a.isDemoted ? 1 : -1;
      return b.score - a.score;
    });
  } else {
    scored.sort((a, b) => b.score - a.score);
  }

  // Assign ranks and apply maxItems
  const sliced = maxItems ? scored.slice(0, maxItems) : scored;
  return sliced.map((item, i) => ({ ...item, rank: i + 1 }));
}

/**
 * Quick sort — no context needed, just sorts by heuristic merch score.
 * Convenience wrapper for simple cases.
 */
export function quickRank(
  products:    Product[],
  trendingIds: string[] = [],
  maxItems?:   number,
): RankedProduct[] {
  return rankProducts(products, {
    context:    'homepage-grid',
    trendingIds,
    maxItems,
    strategy:   'merch-score',
  });
}
