/**
 * MerchandisingScorer.ts — Final merchandising score + placement tier
 * ─────────────────────────────────────────────────────────────────────────────
 * Combines all commerce signals into a single 0–100 merchandising score
 * and assigns a placement tier for homepage section routing.
 *
 * Score dimensions (total 100 pts):
 *  trending    — 30 pts  (momentum score × 0.30)
 *  quality     — 25 pts  (salesVelocity × 0.25)
 *  freshness   — 20 pts  (momentumScore × isNew weight × 0.20)
 *  urgency     — 15 pts  (urgencyScore × 0.15)
 *  engagement  — 10 pts  (engagementScore × 0.10)
 *
 * Placement tiers:
 *  hero      ≥ 78  — Top 5–10 products; homepage hero slots
 *  featured  ≥ 55  — Featured grids, "Trending now", top of category
 *  regular   ≥ 30  — Standard grid positions
 *  clearance  < 30  — Discounted, OOS soon, or low-engagement stock
 *
 * Pure functions — no I/O, no side effects.
 */

import type { CommerceSignals, MerchandisingScore, MerchandisingTier, ProductMetadata } from './types';

// ── Tier thresholds ───────────────────────────────────────────────────────────

const TIER_THRESHOLDS: [MerchandisingTier, number][] = [
  ['hero',      78],
  ['featured',  55],
  ['regular',   30],
  // below 30 → clearance
];

// ── Score weights ─────────────────────────────────────────────────────────────

const WEIGHTS = {
  trending:   0.30,
  quality:    0.25,
  freshness:  0.20,
  urgency:    0.15,
  engagement: 0.10,
} as const;

// ── Helpers ───────────────────────────────────────────────────────────────────

function clamp(v: number): number {
  return Math.round(Math.min(100, Math.max(0, v)));
}

function classifyTier(total: number): MerchandisingTier {
  for (const [tier, threshold] of TIER_THRESHOLDS) {
    if (total >= threshold) return tier;
  }
  return 'clearance';
}

// ── Breakdown components ──────────────────────────────────────────────────────

/**
 * Compute the trending component (0–30).
 * Prioritises the momentumScore and trending flag.
 */
function trendingComponent(signals: CommerceSignals): number {
  return clamp(signals.momentumScore * WEIGHTS.trending);
}

/**
 * Compute the quality component (0–25).
 * Derived from salesVelocity (best proxy for purchase intent).
 */
function qualityComponent(signals: CommerceSignals): number {
  return clamp(signals.salesVelocity * WEIGHTS.quality);
}

/**
 * Compute the freshness component (0–20).
 * Freshness is a blend of momentum and conversion — rewards new + well-received.
 */
function freshnessComponent(signals: CommerceSignals, metadata: ProductMetadata): number {
  // Boost freshness for products that are new AND performing well
  const base  = signals.momentumScore * 0.6 + signals.conversionProxy * 0.4;
  const boost = metadata.isLimited || metadata.isStrongDeal ? 1.15 : 1.0;
  return clamp(base * boost * WEIGHTS.freshness);
}

/**
 * Compute the urgency component (0–15).
 * Directly from urgencyScore — scarcity and deal pressure.
 */
function urgencyComponent(signals: CommerceSignals): number {
  return clamp(signals.urgencyScore * WEIGHTS.urgency);
}

/**
 * Compute the engagement component (0–10).
 * Stable tiebreaker — rewards consistent quality signals.
 */
function engagementComponent(signals: CommerceSignals): number {
  return clamp(signals.engagementScore * WEIGHTS.engagement);
}

// ── Main scorer ───────────────────────────────────────────────────────────────

/**
 * Compute the full merchandising score for a product.
 *
 * @param signals  - Pre-computed CommerceSignals from CommerceSignalsEngine
 * @param metadata - Pre-computed ProductMetadata from MetadataExtractor
 */
export function computeMerchandisingScore(
  signals:  CommerceSignals,
  metadata: ProductMetadata,
): MerchandisingScore {
  const breakdown = {
    trending:   trendingComponent(signals),
    quality:    qualityComponent(signals),
    freshness:  freshnessComponent(signals, metadata),
    urgency:    urgencyComponent(signals),
    engagement: engagementComponent(signals),
  };

  const total = clamp(
    breakdown.trending +
    breakdown.quality  +
    breakdown.freshness +
    breakdown.urgency  +
    breakdown.engagement
  );

  return {
    total,
    tier: classifyTier(total),
    breakdown,
  };
}

// ── Batch sorter ──────────────────────────────────────────────────────────────

/**
 * Sort an array of scored items by merchandising total descending.
 * Generic — works on any structure that has a `.merch.total` field.
 */
export function sortByMerchandising<T extends { _intelligence: { merch: MerchandisingScore } }>(
  items: T[],
): T[] {
  return [...items].sort(
    (a, b) => b._intelligence.merch.total - a._intelligence.merch.total
  );
}

/**
 * Filter items by merchandising tier.
 */
export function filterByTier<T extends { _intelligence: { merch: MerchandisingScore } }>(
  items: T[],
  tier:  MerchandisingTier,
): T[] {
  return items.filter(p => p._intelligence.merch.tier === tier);
}
