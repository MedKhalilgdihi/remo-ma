/**
 * lib/commerce — Commerce Intelligence Package
 * ─────────────────────────────────────────────────────────────────────────────
 * Unified barrel exports for the entire commerce intelligence layer.
 *
 * Sub-packages:
 *  - graph/          Product relationship inference engine
 *  - recommendations/ Pure scoring + recommendation utilities
 *  - intelligence/   Client-side Zustand store + React hooks
 *
 * Import conventions:
 *
 *   // Server components (RSC / route handlers) — safe to import all
 *   import { computeTrendingIds } from '@/lib/commerce';
 *   import { inferRelationships }  from '@/lib/commerce';
 *
 *   // Client components — hooks only
 *   import { usePersonalized, useCrossSell } from '@/lib/commerce';
 *
 *   // Types
 *   import type { SmartBundle, UserSignals } from '@/lib/commerce';
 *
 * Note: trending.server.ts is exported separately — it uses `import 'server-only'`
 * and must not be bundled into client code.
 */

// ── Types ─────────────────────────────────────────────────────────────────────

export type {
  RelationshipType,
  ProductRelationship,
  RecommendationReason,
  ScoredProduct,
  UserSignals,
  SmartBundle,
  CommerceIntelligence,
} from './types';

export { EMPTY_SIGNALS } from './types';

// ── Product Graph ─────────────────────────────────────────────────────────────

export {
  inferRelationships,
  buildRelationshipMap,
  getRelated,
} from './graph/ProductGraph';

// NOTE: computeTrendingIds and getViewerCountMap live in
//       './graph/trending.server' — import directly to keep server-only guard.

// ── Recommendation utilities ──────────────────────────────────────────────────

// Ecosystem
export {
  getEcosystemProducts,
  getFrequentlyBought,
  getBrandEcosystem,
  getSetupCompletions,
} from './recommendations/ecosystem';

// Bundles
export {
  buildBundle,
  bestBundle,
  buildBundleSet,
} from './recommendations/bundles';

// Cross-sell
export {
  getCrossSell,
  getMightAlsoNeed,
} from './recommendations/crossSell';

// Scoring
export {
  scoreProducts,
  topN,
  avgPrice,
} from './recommendations/scoring';

// ── Intelligence store (client-only) ─────────────────────────────────────────

export {
  useIntelligenceStore,
  useSignals,
  useTrending,
  useTrackProductView,
  useTrackCategoryView,
  useTrackBrandView,
  useTrackAddToCart,
} from './intelligence/store';

// ── Recommendation hooks (client-only) ───────────────────────────────────────

export {
  usePersonalized,
  useEcosystem,
  useCrossSell,
  useMightAlsoNeed,
  useTrendingProducts,
} from './intelligence/useRecommendations';

// ── Commerce Provider (client component) ─────────────────────────────────────

export { default as CommerceProvider } from './intelligence/CommerceProvider';
