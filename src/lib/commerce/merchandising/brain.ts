/**
 * lib/commerce/merchandising/brain.ts — The Merchandising Brain
 * ─────────────────────────────────────────────────────────────────────────────
 * The single intelligent orchestrator that ties all merchandising modules into
 * one coherent, context-aware system.
 *
 * Usage — server components, RSC, API routes:
 *
 *   const brain = new MerchandisingBrain(products, { trendingIds });
 *   const result = brain.process('homepage-grid');
 *   // result.ranked   → ordered products
 *   // result.trust    → trust items for this context
 *   // result.urgencyMap → urgency per product ID
 *   // result.badgeMap   → badge per product ID
 *
 * Usage — convenience, no class:
 *
 *   const ranked = merchandiseProducts(products, 'homepage-flash', { trendingIds });
 *   const badge  = getPromotionBadge(product, { trendingIds });
 *   const trust  = getTrustConfig('checkout-reassurance');
 *
 * Pure logic — no React, no hooks, importable in RSC and client components.
 */

import type { Product }                 from '@/types';
import type {
  MerchandisingContext,
  MerchandisingResult,
  RankingOptions,
} from './types';

import { rankProducts }               from './ranking';
import { getTrustConfig }             from './trust';
import { buildUrgencyMap }            from './urgency';
import { buildBadgeMap }              from './promotions';
import { getRecommendations }         from './recommendations';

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
} from './types';

// ── Brain options ─────────────────────────────────────────────────────────────

export interface BrainOptions {
  trendingIds?: string[];
  /** Rank limit — applied after scoring (default: no limit) */
  maxItems?:    number;
  /** Override default degradeOOS behaviour */
  degradeOOS?:  boolean;
}

// ── MerchandisingBrain class ──────────────────────────────────────────────────

/**
 * Stateless orchestrator — instantiate with a product pool + options,
 * then call `process(context)` to get the full merchandising output.
 *
 * Designed to be instantiated once per request in a Server Component,
 * then passed down as plain data (MerchandisingResult) to Client Components.
 */
export class MerchandisingBrain {
  private readonly products:    Product[];
  private readonly trendingIds: string[];
  private readonly maxItems:    number | undefined;
  private readonly degradeOOS:  boolean;

  constructor(products: Product[], options: BrainOptions = {}) {
    this.products    = products;
    this.trendingIds = options.trendingIds ?? [];
    this.maxItems    = options.maxItems;
    this.degradeOOS  = options.degradeOOS ?? true;
  }

  /**
   * Run the full merchandising pipeline for a given context.
   * Returns a MerchandisingResult ready for the renderer.
   */
  process(
    context:    MerchandisingContext,
    rankOptions?: Partial<RankingOptions>,
  ): MerchandisingResult {
    const products = this.products;

    // 1. Rank
    const ranked = rankProducts(products, {
      context,
      trendingIds: this.trendingIds,
      maxItems:    this.maxItems,
      degradeOOS:  this.degradeOOS,
      ...rankOptions,
    });

    // 2. Trust config
    const trust = getTrustConfig(context);

    // 3. Urgency map
    const urgencyMap = buildUrgencyMap(products, {
      trendingIds: this.trendingIds,
      dealsOnly:   context === 'homepage-flash',
    });

    // 4. Badge map
    const badgeMap = buildBadgeMap(products, {
      trendingIds: this.trendingIds,
      dealsOnly:   context === 'homepage-flash',
    });

    return { ranked, trust, urgencyMap, badgeMap };
  }

  /**
   * Get recommendations for a focal product.
   * Searches across the full catalogue passed to the brain.
   */
  recommend(
    anchor:  Product,
    options?: Parameters<typeof getRecommendations>[2],
  ) {
    return getRecommendations(anchor, this.products, {
      trendingIds: this.trendingIds,
      ...options,
    });
  }
}

// ── Functional API (no-class convenience layer) ───────────────────────────────

/**
 * Rank and badge products for a context in one call.
 * Preferred for simple sections that don't need the full Brain.
 */
export function merchandiseProducts(
  products:    Product[],
  context:     MerchandisingContext,
  options:     BrainOptions = {},
): MerchandisingResult {
  return new MerchandisingBrain(products, options).process(context);
}
