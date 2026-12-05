/**
 * lib/commerce/merchandising — The Unified Merchandising Brain
 * ─────────────────────────────────────────────────────────────────────────────
 * Single import point for all merchandising logic.
 *
 * Import from '@/lib/commerce/merchandising' in any server or client file.
 * No 'server-only' guard — all modules are pure TypeScript without I/O.
 *
 * Architecture:
 *
 *  brain.ts          → MerchandisingBrain class + merchandiseProducts()
 *  ranking.ts        → rankProducts(), quickRank()
 *  urgency.ts        → getUrgencySignal(), buildUrgencyMap(), filterUrgent()
 *  trust.ts          → getTrustConfig(), getTrustItem(), getAllTrustItems()
 *  promotions.ts     → getPromotionBadge(), buildBadgeMap()
 *  recommendations.ts → getRecommendations(), getCrossSell(), getTrendingInCategory()
 *  types.ts          → all shared types
 *
 * Quick-start examples:
 *
 *   // Full pipeline (recommended for sections with >10 products):
 *   const brain  = new MerchandisingBrain(products, { trendingIds });
 *   const result = brain.process('homepage-grid');
 *
 *   // Quick rank (lightweight, for small lists):
 *   const ranked = quickRank(products, trendingIds, 12);
 *
 *   // Badge for a single product card:
 *   const badge  = getPromotionBadge(product, { trendingIds });
 *
 *   // Trust config for checkout page:
 *   const trust  = getTrustConfig('checkout-reassurance');
 *
 *   // Urgency signal for a PDP buy bar:
 *   const urgency = getUrgencySignal(product, { trendingIds });
 */

// ── Brain ─────────────────────────────────────────────────────────────────────
export {
  MerchandisingBrain,
  merchandiseProducts,
} from './brain';

// ── Re-export all types from brain (which re-exports from types.ts) ───────────
export type {
  MerchandisingContext,
  MerchandisingResult,
  RankedProduct,
  UrgencySignal,
  UrgencyType,
  UrgencyIntensity,
  PromotionBadge,
  BadgeType,
  TrustConfig,
  TrustItem,
  TrustItemKey,
  RecommendationSlot,
  RecommendationType,
  RankingOptions,
  RankingStrategy,
} from './brain';

// ── Ranking ───────────────────────────────────────────────────────────────────
export { rankProducts, quickRank }          from './ranking';

// ── Urgency ───────────────────────────────────────────────────────────────────
export {
  getUrgencySignal,
  buildUrgencyMap,
  filterUrgent,
}                                            from './urgency';

// ── Trust ─────────────────────────────────────────────────────────────────────
export {
  getTrustConfig,
  getTrustItem,
  getAllTrustItems,
}                                            from './trust';

// ── Promotions ────────────────────────────────────────────────────────────────
export {
  getPromotionBadge,
  buildBadgeMap,
}                                            from './promotions';

// ── Recommendations ───────────────────────────────────────────────────────────
export {
  getRecommendations,
  getCrossSell,
  getTrendingInCategory,
}                                            from './recommendations';
