/**
 * scoring.ts — Affinity scoring engine.
 * ─────────────────────────────────────────────────────────────────────────────
 * Ranks a pool of products against live user signals.
 * Pure function — deterministic given the same inputs.
 *
 * Score dimensions (additive):
 *  Category viewed recently   +40
 *  Brand viewed recently      +30
 *  Category in cart           +25  (complementary intent)
 *  Brand in cart              +20
 *  Best seller                +15
 *  Trending                   +20
 *  New arrival                +10
 *  On sale                    +8
 *  Price proximity (scaled)   +10 max
 *  Tag overlap                +8 per shared tag (max +32)
 *
 *  Already in cart           -100  (suppress duplicates)
 */

import type { Product } from '@/types';
import type { UserSignals, ScoredProduct, RecommendationReason } from '../types';

// ── Weight constants ──────────────────────────────────────────────────────────

const W = {
  CATEGORY_VIEWED:   40,
  BRAND_VIEWED:      30,
  CATEGORY_IN_CART:  25,
  BRAND_IN_CART:     20,
  TRENDING:          20,
  BEST_SELLER:       15,
  NEW_ARRIVAL:       10,
  ON_SALE:            8,
  PRICE_MATCH:       10,
  TAG_OVERLAP:        8,   // per tag, up to MAX_TAG_BONUS
  MAX_TAG_BONUS:     32,
  CART_PENALTY:     100,
} as const;

// Only consider last N items in history to avoid stale signals biasing results
const RECENCY_WINDOW = 20;

// ── Helpers ───────────────────────────────────────────────────────────────────

export function avgPrice(products: Product[]): number {
  if (!products.length) return 0;
  return products.reduce((s, p) => s + p.price, 0) / products.length;
}

function priceProximityBonus(productPrice: number, anchor: number): number {
  if (!anchor || anchor === 0) return 0;
  const ratio = Math.min(productPrice, anchor) / Math.max(productPrice, anchor);
  // Only reward if price is within ~50% of anchor
  return ratio >= 0.5 ? Math.round(W.PRICE_MATCH * ratio) : 0;
}

function tagMatchCount(product: Product, viewedIds: string[], productMap: Map<string, Product>): number {
  if (!product.tags?.length) return 0;
  const productTagSet = new Set(product.tags.map(t => t.toLowerCase()));
  let matches = 0;
  for (const id of viewedIds.slice(-RECENCY_WINDOW)) {
    const viewed = productMap.get(id);
    if (!viewed?.tags) continue;
    for (const tag of viewed.tags) {
      if (productTagSet.has(tag.toLowerCase())) matches++;
    }
  }
  return matches;
}

// ── Main scoring function ─────────────────────────────────────────────────────

export interface ScoringOptions {
  /** Product IDs to exclude from results */
  exclude?:       string[];
  /** Suppress products the user already viewed (default: true) */
  avoidViewed?:   boolean;
  /** Price anchor for proximity scoring (e.g. avg cart price) */
  priceAnchor?:   number;
  /** External trending IDs (receive bonus) */
  trendingIds?:   string[];
  /** Pre-built product lookup map (perf optimisation) */
  productMap?:    Map<string, Product>;
}

export function scoreProducts(
  pool:    Product[],
  signals: UserSignals,
  options: ScoringOptions = {},
): ScoredProduct[] {
  const {
    exclude       = [],
    avoidViewed   = true,
    priceAnchor   = 0,
    trendingIds   = [],
    productMap: externalMap,
  } = options;

  const viewed      = signals.viewedProductIds.slice(-RECENCY_WINDOW);
  const excludeSet  = new Set([...exclude, ...(avoidViewed ? viewed : [])]);
  const categorySet = new Set(signals.viewedCategoryIds.slice(-RECENCY_WINDOW));
  const brandSet    = new Set(signals.viewedBrands.slice(-RECENCY_WINDOW));
  const cartCatSet  = new Set(signals.cartCategoryIds);
  const cartBrandSet= new Set(signals.cartBrands);
  const cartIdSet   = new Set(signals.cartProductIds);
  const trendingSet = new Set(trendingIds);

  // Build product map for tag lookup (reuse external if provided)
  const productMap = externalMap ?? new Map(pool.map(p => [p.id, p]));

  return pool
    .filter(p =>
      p.status === 'active' &&
      p.stock > 0 &&
      !excludeSet.has(p.id)
    )
    .map(p => {
      let score = 0;
      const reasons: RecommendationReason[] = [];

      // Category affinity
      if (categorySet.has(p.categoryId)) {
        score += W.CATEGORY_VIEWED;
        reasons.push('category_interest');
      }
      if (cartCatSet.has(p.categoryId) && !cartIdSet.has(p.id)) {
        score += W.CATEGORY_IN_CART;
      }

      // Brand affinity
      if (p.brand) {
        if (brandSet.has(p.brand)) {
          score += W.BRAND_VIEWED;
          reasons.push('brand_affinity');
        }
        if (cartBrandSet.has(p.brand)) {
          score += W.BRAND_IN_CART;
        }
      }

      // Commerce quality signals
      if (p.isBestSeller) { score += W.BEST_SELLER; reasons.push('best_seller'); }
      if (p.isNew)         { score += W.NEW_ARRIVAL;  reasons.push('new_arrival'); }
      if (p.originalPrice && p.originalPrice > p.price) { score += W.ON_SALE; }
      if (trendingSet.has(p.id)) { score += W.TRENDING; reasons.push('trending'); }

      // Price proximity
      const priceBonus = priceProximityBonus(p.price, priceAnchor);
      if (priceBonus > 0) {
        score += priceBonus;
        reasons.push('price_match');
      }

      // Tag overlap with recently viewed
      const tagMatches = tagMatchCount(p, viewed, productMap);
      if (tagMatches > 0) {
        score += Math.min(tagMatches * W.TAG_OVERLAP, W.MAX_TAG_BONUS);
        if (!reasons.includes('frequently_bought')) reasons.push('frequently_bought');
      }

      // Penalise already-carted
      if (cartIdSet.has(p.id)) score -= W.CART_PENALTY;

      // Fallback label if no strong signal
      if (reasons.length === 0) reasons.push('fallback');

      return { product: p, score, reasons };
    })
    .sort((a, b) => b.score - a.score);
}

/** Return the top-N products from a scored list. */
export function topN(scored: ScoredProduct[], n: number): Product[] {
  return scored.slice(0, n).map(s => s.product);
}
