/**
 * CommerceSignalsEngine.ts — Per-product commerce signal computation
 * ─────────────────────────────────────────────────────────────────────────────
 * Converts raw WooCommerce product attributes into normalised (0–100)
 * commerce signals used for ranking, badging, and AI readiness.
 *
 * Signal dimensions:
 *
 *  salesVelocity    — How fast is this product selling?
 *                     Proxy: isBestSeller flag + reviewCount + rating density
 *
 *  conversionProxy  — How likely is a visitor to buy?
 *                     Proxy: rating × log₂(reviewCount+1), normalised
 *
 *  urgencyScore     — How much scarcity/deal pressure exists?
 *                     Proxy: low stock + discount depth + limited-edition
 *
 *  momentumScore    — Is this product gaining traction?
 *                     Proxy: isNew + trending IDs + isFeatured + isNew
 *
 *  engagementScore  — Combined quality signal (salesVelocity + conversionProxy)
 *                     Used as a stable tiebreaker in ranking.
 *
 * All signals are pure functions of product attributes — no external I/O.
 * Values are rounded integers in [0, 100].
 */

import type { Product } from '@/types';
import type { CommerceSignals, ProductMetadata } from './types';

// ── Internal normalise helper ─────────────────────────────────────────────────

function clamp(value: number, min = 0, max = 100): number {
  return Math.round(Math.min(max, Math.max(min, value)));
}

// ── Sales Velocity ────────────────────────────────────────────────────────────

/**
 * Proxy for sales velocity using available WooCommerce fields.
 *
 * WooCommerce exposes `total_sales` only via the admin API; the transformer
 * therefore maps it to `isBestSeller` (total_sales > 50) and uses `reviewCount`
 * as a secondary proxy (reviews ≈ 5–8% of buyers leave reviews, industry avg).
 *
 * Score breakdown (sums to 100):
 *  isBestSeller     → 40 pts
 *  reviewCount ≥ 10 → up to 30 pts (logarithmic: log₂(count+1) × 7.5)
 *  rating ≥ 4       → up to 20 pts (rating - 3) × 10 for ratings 3–5
 *  stock available  → 10 pts (vs 0 if OOS)
 */
export function computeSalesVelocity(product: Product): number {
  let score = 0;

  if (product.isBestSeller) score += 40;

  const reviews = product.reviewCount ?? 0;
  if (reviews > 0) {
    score += clamp(Math.log2(reviews + 1) * 7.5, 0, 30);
  }

  const rating = product.rating ?? 0;
  if (rating >= 3) {
    score += clamp((rating - 3) * 10, 0, 20);
  }

  if (product.stock > 0) score += 10;

  return clamp(score);
}

// ── Conversion Proxy ──────────────────────────────────────────────────────────

/**
 * Social proof proxy:
 *   conversionProxy = (rating / 5) × log₂(reviewCount + 2) × 15
 *
 * A product with 4.8 stars and 100 reviews scores ~85.
 * A product with 4.0 stars and 10 reviews scores ~44.
 * A product with no reviews scores 0.
 */
export function computeConversionProxy(product: Product): number {
  const rating  = product.rating ?? 0;
  const reviews = product.reviewCount ?? 0;

  if (rating === 0 || reviews === 0) return 0;

  const score = (rating / 5) * Math.log2(reviews + 2) * 15;
  return clamp(score);
}

// ── Urgency Score ─────────────────────────────────────────────────────────────

/**
 * Urgency signals that push customers to act now.
 *
 * Score breakdown (sums to 100):
 *  isLimited (stock ≤ 5)        → 40 pts
 *  stock 6–15 (low stock)       → 20 pts
 *  isStrongDeal (≥30% off)      → 30 pts  (or discountPct / 2 up to 25)
 *  out-of-stock                 → -50 pts (suppress urgency for OOS)
 */
export function computeUrgencyScore(
  product:  Product,
  metadata: ProductMetadata,
): number {
  if (product.stock === 0) return 0;

  let score = 0;

  // Stock scarcity
  if (metadata.isLimited) {
    score += 40;
  } else if (product.stock <= 15) {
    score += 20;
  }

  // Deal depth
  if (metadata.isStrongDeal) {
    score += 30;
  } else if (metadata.discountPct > 0) {
    score += clamp(metadata.discountPct / 2, 0, 25);
  }

  return clamp(score);
}

// ── Momentum Score ────────────────────────────────────────────────────────────

/**
 * Recency and trending signals — "this product is gaining traction".
 *
 * Score breakdown (sums to 100):
 *  isTrending (in trendingIds)  → 40 pts
 *  isNew                        → 30 pts
 *  isFeatured                   → 20 pts
 *  premium tier (prestige)      → 10 pts
 */
export function computeMomentumScore(
  product:     Product,
  metadata:    ProductMetadata,
  trendingIds: Set<string>,
): number {
  let score = 0;

  if (trendingIds.has(product.id)) score += 40;
  if (product.isNew)               score += 30;
  if (product.isFeatured)          score += 20;
  if (metadata.priceTier === 'premium' || metadata.priceTier === 'luxury') score += 10;

  return clamp(score);
}

// ── Engagement Score ──────────────────────────────────────────────────────────

export function computeEngagementScore(
  salesVelocity:   number,
  conversionProxy: number,
): number {
  return clamp(salesVelocity * 0.55 + conversionProxy * 0.45);
}

// ── Main engine ───────────────────────────────────────────────────────────────

/**
 * Compute all commerce signals for a product.
 *
 * @param product     - Transformed WooCommerce product
 * @param metadata    - Pre-computed ProductMetadata from MetadataExtractor
 * @param trendingIds - Set of trending product IDs from trending.server.ts
 */
export function computeCommerceSignals(
  product:     Product,
  metadata:    ProductMetadata,
  trendingIds: Set<string> = new Set(),
): CommerceSignals {
  const salesVelocity    = computeSalesVelocity(product);
  const conversionProxy  = computeConversionProxy(product);
  const urgencyScore     = computeUrgencyScore(product, metadata);
  const momentumScore    = computeMomentumScore(product, metadata, trendingIds);
  const engagementScore  = computeEngagementScore(salesVelocity, conversionProxy);

  return {
    salesVelocity,
    conversionProxy,
    urgencyScore,
    momentumScore,
    engagementScore,
  };
}
