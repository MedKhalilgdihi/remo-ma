/**
 * lib/commerce/intelligence/index.server.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Server-side barrel for the product intelligence sub-package.
 * Guarded by 'server-only' — safe to import in RSC, Route Handlers, actions.
 *
 * DO NOT import this in Client Components ('use client').
 * For client-side intelligence, use:
 *   - '@/lib/commerce/intelligence/store'
 *   - '@/lib/commerce/intelligence/useRecommendations'
 *   - '@/lib/commerce/intelligence/CommerceProvider'
 */
import 'server-only';

// ── Types ─────────────────────────────────────────────────────────────────────

export type {
  PriceTier,
  ProductRole,
  MerchandisingTier,
  EcosystemFamily,
  ProductMetadata,
  CommerceSignals,
  MerchandisingScore,
  EnrichedProduct,
} from './types';

// ── Metadata Extraction ───────────────────────────────────────────────────────

export {
  extractMetadata,
  extractBrand,
  normalizeTags,
  detectProductRole,
  detectPriceTier,
} from './MetadataExtractor';

// ── Ecosystem Detection ───────────────────────────────────────────────────────

export {
  detectEcosystems,
  detectPrimaryEcosystem,
} from './EcosystemDetector';

// ── Commerce Signals ──────────────────────────────────────────────────────────

export {
  computeCommerceSignals,
  computeSalesVelocity,
  computeConversionProxy,
  computeUrgencyScore,
  computeMomentumScore,
  computeEngagementScore,
} from './CommerceSignalsEngine';

// ── Merchandising Scorer ──────────────────────────────────────────────────────

export {
  computeMerchandisingScore,
  sortByMerchandising,
  filterByTier,
} from './MerchandisingScorer';

// ── Main Enricher (entry point) ───────────────────────────────────────────────

export {
  enrichProducts,
  sortByMerch,
  getByTier,
  getHeroProducts,
  getFeaturedEnriched,
  getByEcosystem,
  getUrgencyProducts,
  getNewArrivalsEnriched,
  getDealProducts,
  getAccessoriesForAnchor,
  computeCatalogueStats,
} from './ProductEnricher';
