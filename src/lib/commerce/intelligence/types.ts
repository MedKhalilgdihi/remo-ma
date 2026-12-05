/**
 * lib/commerce/intelligence/types.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Type definitions for the Product Intelligence enrichment layer.
 *
 * Architecture note:
 *   These types extend the base `Product` shape with computed intelligence
 *   that is derived server-side and attached at data-fetch time.
 *   The `_intelligence` namespace keeps enrichment clearly separated from
 *   the canonical WooCommerce-sourced fields.
 */

import type { Product } from '@/types';

// ── Classification enums ──────────────────────────────────────────────────────

/** Moroccan-market price tiers (MAD thresholds) */
export type PriceTier = 'budget' | 'mid' | 'premium' | 'luxury';

/** Role a product plays within a product graph / ecosystem */
export type ProductRole =
  | 'anchor'      // hero product (phone, laptop, camera)
  | 'accessory'   // peripheral that attaches to an anchor
  | 'upgrade'     // better / newer version of same product type
  | 'companion'   // works well alongside, neither is primary
  | 'standalone'; // no strong ecosystem relationships

/** Merchandising placement tier */
export type MerchandisingTier = 'hero' | 'featured' | 'regular' | 'clearance';

/** High-level product ecosystem universe */
export type EcosystemFamily =
  | 'audio'
  | 'mobile'
  | 'computing'
  | 'wearable'
  | 'beauty'
  | 'fashion'
  | 'gaming'
  | 'home'
  | 'sport'
  | 'baby'
  | 'unknown';

// ── Metadata ──────────────────────────────────────────────────────────────────

/**
 * Extracted and normalised product metadata.
 * Derived from WooCommerce fields, tags, slugs and name patterns.
 */
export interface ProductMetadata {
  /** Normalised brand name — from meta_data, name pattern, or tag inference */
  brand:            string | null;

  /** Price tier (MAD thresholds: budget<200 / mid<800 / premium<3000 / luxury) */
  priceTier:        PriceTier;

  /** Discount percentage — 0 if not on sale */
  discountPct:      number;

  /** Cleaned, deduplicated, lowercased tags */
  normalizedTags:   string[];

  /** Product's primary role in a product graph */
  role:             ProductRole;

  /** Primary ecosystem family */
  ecosystemFamily:  EcosystemFamily;

  /** True if product is classified as an accessory */
  isAccessory:      boolean;

  /** True if stock ≤ 5 (creates urgency signal) */
  isLimited:        boolean;

  /** True if discount ≥ 30% (strong deal signal) */
  isStrongDeal:     boolean;
}

// ── Commerce Signals ──────────────────────────────────────────────────────────

/**
 * Per-product commerce signals — all values normalised to 0–100.
 * These are static (computed at build/request time), not real-time.
 * For real-time signals, use the Zustand intelligence store.
 */
export interface CommerceSignals {
  /**
   * Sales velocity proxy.
   * Derived from: isBestSeller, total_sales (via reviewCount proxy),
   * and rating × review density.
   */
  salesVelocity: number;

  /**
   * Conversion quality proxy.
   * Derived from: rating × log(reviewCount+1), normalised to 0–100.
   * High score = strong social proof.
   */
  conversionProxy: number;

  /**
   * Urgency score.
   * Derived from: low stock + sale depth + limited-edition status.
   * Drives "Only X left!" and countdown copy.
   */
  urgencyScore: number;

  /**
   * Momentum score.
   * Derived from: isNew (recency) + trending seed + featured status.
   * Drives "New arrival" and "Trending" badges.
   */
  momentumScore: number;

  /**
   * Overall engagement quality.
   * Combines: salesVelocity + conversionProxy for a single "quality" number.
   * Used as a tiebreaker in merchandising sorts.
   */
  engagementScore: number;
}

// ── Merchandising Score ───────────────────────────────────────────────────────

/**
 * Final merchandising score combining all intelligence dimensions.
 * Used to rank products for placement in homepage sections,
 * category grids, and recommendation slots.
 */
export interface MerchandisingScore {
  /** 0–100 overall score */
  total: number;

  /** Placement tier derived from total score */
  tier: MerchandisingTier;

  /** Score breakdown for debuggability and future ML features */
  breakdown: {
    trending:   number;   // 0–30
    quality:    number;   // 0–25
    freshness:  number;   // 0–20
    urgency:    number;   // 0–15
    engagement: number;   // 0–10
  };
}

// ── Enriched Product ──────────────────────────────────────────────────────────

/**
 * A `Product` enriched with the full intelligence payload.
 * The `_intelligence` namespace uses a leading underscore to signal
 * "system-computed — do not mutate or send to WooCommerce".
 */
export interface EnrichedProduct extends Product {
  _intelligence: {
    metadata:    ProductMetadata;
    signals:     CommerceSignals;
    merch:       MerchandisingScore;
    /** All ecosystem families this product belongs to */
    ecosystems:  EcosystemFamily[];
  };
}
