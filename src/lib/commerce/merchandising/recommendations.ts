/**
 * lib/commerce/merchandising/recommendations.ts — Unified recommendation engine
 * ─────────────────────────────────────────────────────────────────────────────
 * Thin orchestration layer over the existing recommendations modules
 * (`lib/commerce/recommendations/`), combined with ranking and urgency logic.
 *
 * Exposes a single `getRecommendations(product, catalogue, options)` function
 * that returns ordered recommendation slots ready for display.
 *
 * Slot types and where they appear:
 *  cross-sell    — PDP: accessories / peripherals below buy box
 *  upsell        — PDP: "Consider upgrading to..." sidebar or modal
 *  ecosystem     — PDP + homepage ecosystem sections
 *  bundle        — Cart: "Frequently bought together"
 *  trending-now  — Homepage: trending within same category
 *
 * Pure functions — no I/O, no side effects.
 * Falls back to heuristic ranking when intelligence data is unavailable.
 */

import type { Product }               from '@/types';
import type { RecommendationSlot, RecommendationType } from './types';
import { rankProducts }               from './ranking';

// ── Slot configuration ────────────────────────────────────────────────────────

interface SlotConfig {
  titleFr:  string;
  titleAr:  string;
  maxItems: number;
}

const SLOT_CONFIG: Record<RecommendationType, SlotConfig> = {
  'cross-sell': {
    titleFr:  'Accessoires compatibles',
    titleAr:  'اكسسوارات متوافقة',
    maxItems: 6,
  },
  'upsell': {
    titleFr:  'Vous pourriez aussi aimer',
    titleAr:  'قد يعجبك أيضاً',
    maxItems: 4,
  },
  'ecosystem': {
    titleFr:  'Complete votre univers',
    titleAr:  'أكمل تجربتك',
    maxItems: 8,
  },
  'bundle': {
    titleFr:  'Souvent achetes ensemble',
    titleAr:  'يُشترى معاً في الغالب',
    maxItems: 3,
  },
  'trending-now': {
    titleFr:  'Tendance en ce moment',
    titleAr:  'الأكثر رواجاً الآن',
    maxItems: 6,
  },
};

// ── Category affinity ─────────────────────────────────────────────────────────

/**
 * Does a product belong to the same category family as the anchor?
 * Uses categoryId (string) from the Product type.
 */
function sameCategory(anchor: Product, candidate: Product): boolean {
  if (!anchor.categoryId || !candidate.categoryId) return false;
  return anchor.categoryId === candidate.categoryId;
}

/**
 * Does a product look like an accessory for the anchor?
 * Heuristic: lower price + same/related category + "accessory" in tags.
 */
function looksLikeAccessory(anchor: Product, candidate: Product): boolean {
  if (candidate.id === anchor.id) return false;
  const candidateIsLower = candidate.price < anchor.price * 0.6;
  const hasAccessoryTag  = (candidate.tags ?? []).some(t =>
    ['accessoire', 'accessory', 'compatible', 'cable', 'etui', 'housse', 'chargeur'].includes(
      t.toLowerCase()
    )
  );
  return candidateIsLower && hasAccessoryTag;
}

/**
 * Does a product look like an upsell for the anchor?
 * Heuristic: higher price in the same category with better reviews.
 */
function looksLikeUpsell(anchor: Product, candidate: Product): boolean {
  if (candidate.id === anchor.id) return false;
  const isBetter  = candidate.price > anchor.price * 1.1;
  const sameFamily = sameCategory(anchor, candidate);
  const betterRating = (candidate.rating ?? 0) >= (anchor.rating ?? 0);
  return isBetter && sameFamily && betterRating;
}

// ── Slot builders ─────────────────────────────────────────────────────────────

function buildCrossSellSlot(
  anchor:    Product,
  catalogue: Product[],
  trendingIds: string[],
): RecommendationSlot {
  const config      = SLOT_CONFIG['cross-sell'];
  const candidates  = catalogue.filter(p => looksLikeAccessory(anchor, p));
  const ranked      = rankProducts(candidates, {
    context:    'pdp-accessories',
    trendingIds,
    maxItems:   config.maxItems,
  });

  return {
    type:     'cross-sell',
    products: ranked.map(r => r.product),
    titleFr:  config.titleFr,
    titleAr:  config.titleAr,
    maxItems: config.maxItems,
  };
}

function buildUpsellSlot(
  anchor:    Product,
  catalogue: Product[],
  trendingIds: string[],
): RecommendationSlot {
  const config     = SLOT_CONFIG['upsell'];
  const candidates = catalogue.filter(p => looksLikeUpsell(anchor, p));
  const ranked     = rankProducts(candidates, {
    context:  'pdp-related',
    trendingIds,
    maxItems: config.maxItems,
    strategy: 'conversion',
  });

  return {
    type:     'upsell',
    products: ranked.map(r => r.product),
    titleFr:  config.titleFr,
    titleAr:  config.titleAr,
    maxItems: config.maxItems,
  };
}

function buildEcosystemSlot(
  anchor:    Product,
  catalogue: Product[],
  trendingIds: string[],
): RecommendationSlot {
  const config     = SLOT_CONFIG['ecosystem'];
  const candidates = catalogue.filter(
    p => p.id !== anchor.id && sameCategory(anchor, p) && !looksLikeAccessory(anchor, p)
  );
  const ranked = rankProducts(candidates, {
    context:  'pdp-related',
    trendingIds,
    maxItems: config.maxItems,
    strategy: 'merch-score',
  });

  return {
    type:     'ecosystem',
    products: ranked.map(r => r.product),
    titleFr:  config.titleFr,
    titleAr:  config.titleAr,
    maxItems: config.maxItems,
  };
}

function buildBundleSlot(
  anchor:    Product,
  catalogue: Product[],
  trendingIds: string[],
): RecommendationSlot {
  const config     = SLOT_CONFIG['bundle'];
  // Bundle = top cross-sell items (accessories that complete the anchor)
  const candidates = catalogue.filter(p => looksLikeAccessory(anchor, p));
  const ranked     = rankProducts(candidates, {
    context:  'cart-upsell',
    trendingIds,
    maxItems: config.maxItems,
    strategy: 'sales-velocity',
  });

  return {
    type:     'bundle',
    products: ranked.map(r => r.product),
    titleFr:  config.titleFr,
    titleAr:  config.titleAr,
    maxItems: config.maxItems,
  };
}

function buildTrendingSlot(
  anchor:    Product,
  catalogue: Product[],
  trendingIds: string[],
): RecommendationSlot {
  const config     = SLOT_CONFIG['trending-now'];
  const candidates = catalogue.filter(
    p => p.id !== anchor.id && trendingIds.includes(p.id) && sameCategory(anchor, p)
  );
  // Fall back to best-sellers in the same category if not enough trending
  const fallback   = catalogue.filter(
    p => p.id !== anchor.id && p.isBestSeller && sameCategory(anchor, p)
  );
  const pool = candidates.length >= 3 ? candidates : [...candidates, ...fallback];
  const ranked = rankProducts(pool, {
    context:  'homepage-ranked',
    trendingIds,
    maxItems: config.maxItems,
    strategy: 'sales-velocity',
  });

  return {
    type:     'trending-now',
    products: ranked.map(r => r.product),
    titleFr:  config.titleFr,
    titleAr:  config.titleAr,
    maxItems: config.maxItems,
  };
}

// ── Main API ──────────────────────────────────────────────────────────────────

export interface RecommendationOptions {
  /** Which slot types to compute (defaults to all) */
  slots?:      RecommendationType[];
  trendingIds?: string[];
  /** Minimum products for a slot to be included */
  minItems?:   number;
}

/**
 * Get recommendation slots for a product given the full catalogue.
 *
 * @param anchor    - The product being viewed (PDP) or added (cart)
 * @param catalogue - All available products (flat array)
 * @param options   - Slot selection and context options
 * @returns         Ordered recommendation slots (empty slots are excluded)
 */
export function getRecommendations(
  anchor:    Product,
  catalogue: Product[],
  options:   RecommendationOptions = {},
): RecommendationSlot[] {
  const {
    slots       = ['cross-sell', 'upsell', 'ecosystem', 'bundle', 'trending-now'],
    trendingIds = [],
    minItems    = 1,
  } = options;

  const builders: Record<RecommendationType, () => RecommendationSlot> = {
    'cross-sell':    () => buildCrossSellSlot(anchor, catalogue, trendingIds),
    'upsell':        () => buildUpsellSlot(anchor, catalogue, trendingIds),
    'ecosystem':     () => buildEcosystemSlot(anchor, catalogue, trendingIds),
    'bundle':        () => buildBundleSlot(anchor, catalogue, trendingIds),
    'trending-now':  () => buildTrendingSlot(anchor, catalogue, trendingIds),
  };

  return slots
    .map(type => builders[type]())
    .filter(slot => slot.products.length >= minItems);
}

/**
 * Get only cross-sell recommendations (convenience wrapper for PDP).
 */
export function getCrossSell(
  anchor:    Product,
  catalogue: Product[],
  trendingIds: string[] = [],
  maxItems = 6,
): Product[] {
  const slot = buildCrossSellSlot(anchor, catalogue, trendingIds);
  return slot.products.slice(0, maxItems);
}

/**
 * Get trending products in the same category as anchor.
 */
export function getTrendingInCategory(
  anchor:    Product,
  catalogue: Product[],
  trendingIds: string[] = [],
  maxItems = 8,
): Product[] {
  const slot = buildTrendingSlot(anchor, catalogue, trendingIds);
  return slot.products.slice(0, maxItems);
}
