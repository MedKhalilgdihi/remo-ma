/**
 * ProductEnricher.ts — Product Intelligence Orchestrator (SERVER ONLY)
 * ─────────────────────────────────────────────────────────────────────────────
 * The main entry point for the product intelligence system.
 *
 * Takes a raw array of WooCommerce-transformed Products and returns
 * EnrichedProduct[] — each product augmented with:
 *
 *   _intelligence.metadata   ← brand, price tier, role, tags, flags
 *   _intelligence.signals    ← velocity, urgency, momentum, engagement
 *   _intelligence.merch      ← 0–100 score + tier (hero/featured/regular/clearance)
 *   _intelligence.ecosystems ← detected ecosystem family array
 *
 * Usage (Server Components / Route Handlers / server actions):
 *
 *   import { enrichProducts, getHeroProducts } from
 *     '@/lib/commerce/intelligence/ProductEnricher';
 *
 *   const enriched = enrichProducts(products, { trendingIds });
 *   const heroes   = getHeroProducts(enriched);
 *
 * Architecture:
 *  - Guarded by 'server-only' — importing in a Client Component throws at build
 *  - All sub-engines are pure functions (no I/O)
 *  - Complexity: O(n) per product, O(n²) for relationship graph (separate)
 *  - Safe to call on every request — results can be cached via Next.js `fetch`
 */
import 'server-only';

import type { Product } from '@/types';
import type { EnrichedProduct, MerchandisingTier, EcosystemFamily } from './types';

import { extractMetadata }           from './MetadataExtractor';
import { detectEcosystems } from './EcosystemDetector';
import { computeCommerceSignals }    from './CommerceSignalsEngine';
import { computeMerchandisingScore, sortByMerchandising, filterByTier } from './MerchandisingScorer';

// ── Options ───────────────────────────────────────────────────────────────────

export interface EnrichOptions {
  /**
   * Trending product IDs from computeTrendingIds() in trending.server.ts.
   * When provided, trending products receive a strong momentum bonus.
   */
  trendingIds?: string[];
}

// ── Main enricher ─────────────────────────────────────────────────────────────

/**
 * Enrich a single product with intelligence metadata.
 * Called internally by enrichProducts().
 */
function enrichOne(
  product:     Product,
  trendingSet: Set<string>,
): EnrichedProduct {
  const categorySlug  = product.category?.slug;

  // 1. Ecosystem detection (needed by MetadataExtractor)
  const ecosystems        = detectEcosystems(product, categorySlug);
  const primaryEcosystem  = ecosystems[0] ?? 'unknown';

  // 2. Metadata extraction
  const metadata = extractMetadata(product, categorySlug, primaryEcosystem);

  // 3. Commerce signals
  const signals  = computeCommerceSignals(product, metadata, trendingSet);

  // 4. Merchandising score
  const merch    = computeMerchandisingScore(signals, metadata);

  return {
    ...product,
    _intelligence: {
      metadata,
      signals,
      merch,
      ecosystems,
    },
  };
}

/**
 * Enrich a batch of products with the full intelligence payload.
 *
 * @param products    - Transformed WooCommerce products
 * @param options     - Optional trendingIds for momentum scoring
 * @returns           EnrichedProduct[] — original order preserved
 */
export function enrichProducts(
  products: Product[],
  options:  EnrichOptions = {},
): EnrichedProduct[] {
  const trendingSet = new Set<string>(options.trendingIds ?? []);
  return products.map(p => enrichOne(p, trendingSet));
}

// ── Convenience query helpers ─────────────────────────────────────────────────

/**
 * Return products sorted by merchandising score (highest first).
 */
export function sortByMerch(enriched: EnrichedProduct[]): EnrichedProduct[] {
  return sortByMerchandising(enriched);
}

/**
 * Filter to a specific merchandising tier.
 */
export function getByTier(
  enriched: EnrichedProduct[],
  tier:     MerchandisingTier,
): EnrichedProduct[] {
  return filterByTier(enriched, tier);
}

/**
 * Get hero products (top-tier) — sorted by score, limit N.
 * These are the absolute best products for homepage hero placement.
 */
export function getHeroProducts(
  enriched: EnrichedProduct[],
  limit = 8,
): EnrichedProduct[] {
  return sortByMerchandising(filterByTier(enriched, 'hero')).slice(0, limit);
}

/**
 * Get featured products — sorted by score, limit N.
 * Used for homepage sections, category top rows, recommendation rails.
 */
export function getFeaturedEnriched(
  enriched: EnrichedProduct[],
  limit = 16,
): EnrichedProduct[] {
  const featured = filterByTier(enriched, 'featured');
  return sortByMerchandising(featured).slice(0, limit);
}

/**
 * Get products for a specific ecosystem family, sorted by merch score.
 */
export function getByEcosystem(
  enriched:  EnrichedProduct[],
  ecosystem: EcosystemFamily,
  limit = 12,
): EnrichedProduct[] {
  return sortByMerchandising(
    enriched.filter(p => p._intelligence.ecosystems.includes(ecosystem))
  ).slice(0, limit);
}

/**
 * Get urgency-flagged products — high urgency score (scarcity + deals).
 * Use for flash-deal banners, "almost gone" sections.
 */
export function getUrgencyProducts(
  enriched:    EnrichedProduct[],
  minUrgency = 50,
  limit = 8,
): EnrichedProduct[] {
  return sortByMerchandising(
    enriched.filter(p => p._intelligence.signals.urgencyScore >= minUrgency)
  ).slice(0, limit);
}

/**
 * Get new arrivals with strong momentum scores.
 * Filters: isNew=true + momentumScore ≥ threshold.
 */
export function getNewArrivalsEnriched(
  enriched:       EnrichedProduct[],
  minMomentum = 30,
  limit = 12,
): EnrichedProduct[] {
  return sortByMerchandising(
    enriched.filter(p =>
      p.isNew &&
      p._intelligence.signals.momentumScore >= minMomentum
    )
  ).slice(0, limit);
}

/**
 * Get top deal products — strong discount + decent quality score.
 * Filters: discountPct ≥ 15 + salesVelocity ≥ 20 (not junk clearance).
 */
export function getDealProducts(
  enriched:      EnrichedProduct[],
  minDiscount = 15,
  limit = 12,
): EnrichedProduct[] {
  return sortByMerchandising(
    enriched.filter(p =>
      p._intelligence.metadata.discountPct >= minDiscount &&
      p._intelligence.signals.salesVelocity >= 20
    )
  ).slice(0, limit);
}

/**
 * Get accessory products for an anchor product's ecosystem.
 * Useful for "Complete your setup" sections.
 */
export function getAccessoriesForAnchor(
  anchor:   EnrichedProduct,
  enriched: EnrichedProduct[],
  limit = 6,
): EnrichedProduct[] {
  const anchorEcosystems = new Set(anchor._intelligence.ecosystems);

  return sortByMerchandising(
    enriched.filter(p =>
      p.id !== anchor.id &&
      p._intelligence.metadata.isAccessory &&
      p._intelligence.ecosystems.some(e => anchorEcosystems.has(e)) &&
      p.stock > 0
    )
  ).slice(0, limit);
}

// ── Stat helpers (AI readiness) ───────────────────────────────────────────────

/**
 * Compute aggregate merchandising stats across all enriched products.
 * Used for analytics, AI feature generation, and admin dashboards.
 */
export function computeCatalogueStats(enriched: EnrichedProduct[]) {
  const total = enriched.length;
  if (total === 0) return null;

  const tiers = {
    hero:      enriched.filter(p => p._intelligence.merch.tier === 'hero').length,
    featured:  enriched.filter(p => p._intelligence.merch.tier === 'featured').length,
    regular:   enriched.filter(p => p._intelligence.merch.tier === 'regular').length,
    clearance: enriched.filter(p => p._intelligence.merch.tier === 'clearance').length,
  };

  const ecosystemCounts = enriched.reduce<Record<string, number>>((acc, p) => {
    for (const eco of p._intelligence.ecosystems) {
      acc[eco] = (acc[eco] ?? 0) + 1;
    }
    return acc;
  }, {});

  const avgMerchScore = Math.round(
    enriched.reduce((s, p) => s + p._intelligence.merch.total, 0) / total
  );

  const accessoryCount = enriched.filter(p => p._intelligence.metadata.isAccessory).length;
  const dealCount      = enriched.filter(p => p._intelligence.metadata.discountPct > 0).length;
  const limitedCount   = enriched.filter(p => p._intelligence.metadata.isLimited).length;

  return {
    total,
    tiers,
    ecosystemCounts,
    avgMerchScore,
    accessoryCount,
    dealCount,
    limitedCount,
  };
}
