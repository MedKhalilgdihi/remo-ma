/**
 * lib/commerce/merchandising/types.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Unified type system for the Merchandising Brain.
 *
 * These types are the single source of truth for how the site decides:
 *  - which products rank highest in any given context
 *  - what urgency signals to show (and how loud)
 *  - which trust items appear (and in what order)
 *  - which promotion badge is attached to a product
 *  - what recommendations accompany a product
 *
 * Pure types — no runtime code, importable anywhere (client or server).
 */

import type { Product } from '@/types';

// ── Merchandising context ─────────────────────────────────────────────────────

/**
 * The surface where merchandising logic is being applied.
 * Context drives which trust items appear, ranking weights,
 * and which urgency signals are surfaced.
 */
export type MerchandisingContext =
  | 'homepage-hero'       // Hero banner / flash deals
  | 'homepage-grid'       // Standard product rail / grid
  | 'homepage-ranked'     // "Best sellers" ranked grid
  | 'homepage-flash'      // Flash deals section
  | 'category-grid'       // Category page product grid
  | 'search-results'      // Search results grid
  | 'pdp-related'         // "You might also like" on PDP
  | 'pdp-accessories'     // Ecosystem / accessory suggestions on PDP
  | 'cart-upsell'         // Upsell in cart page
  | 'checkout-reassurance'; // Trust signals shown during checkout

// ── Ranking ───────────────────────────────────────────────────────────────────

/**
 * Options controlling how products are ranked in a given context.
 */
export interface RankingOptions {
  context:       MerchandisingContext;
  trendingIds?:  string[];
  /** Maximum items to return (applied after ranking) */
  maxItems?:     number;
  /** If true, out-of-stock products are moved to the end rather than filtered */
  degradeOOS?:   boolean;
  /** Force a specific ranking strategy (overrides context default) */
  strategy?:     RankingStrategy;
}

/**
 * How products within a collection are ordered.
 * Each context has a default strategy; pass `strategy` to override.
 */
export type RankingStrategy =
  | 'merch-score'    // Full intelligence score (default for homepage)
  | 'sales-velocity' // Sort by estimated sales speed (best for category)
  | 'deal-depth'     // Sort by discount % descending (flash deals)
  | 'freshness'      // Sort by isNew + recency signals (new arrivals)
  | 'conversion'     // Sort by rating × review density (search results)
  | 'random-seeded'; // Deterministic pseudo-random (diversity injection)

/**
 * A product after ranking — augmented with its computed rank and score.
 */
export interface RankedProduct {
  product:      Product;
  score:        number;
  rank:         number;
  /** Whether this product was demoted (e.g. OOS, low trust) */
  isDemoted:    boolean;
}

// ── Urgency signals ───────────────────────────────────────────────────────────

/**
 * Intensity levels drive display:
 *  low    — subtle inline text, no animation
 *  medium — coloured chip, static
 *  high   — pulsing indicator, prominent placement
 */
export type UrgencyIntensity = 'low' | 'medium' | 'high';

export type UrgencyType =
  | 'low-stock'     // "Seulement 3 restants"
  | 'very-low-stock'// "Dernière pièce !"
  | 'trending'      // "Article tendance"
  | 'deal-pressure' // "Remise limitée"
  | 'new-arrival';  // "Nouveau"

/**
 * A resolved urgency signal ready for display.
 * Null = no urgency to show for this product in this context.
 */
export interface UrgencySignal {
  type:       UrgencyType;
  intensity:  UrgencyIntensity;
  labelFr:    string;
  labelAr:    string;
  /** Hex colour for the signal indicator */
  color:      string;
  /** Background tint when used as a chip */
  bgColor:    string;
  /** Whether to pulse/animate the indicator */
  animated:   boolean;
}

// ── Trust ─────────────────────────────────────────────────────────────────────

export type TrustItemKey =
  | 'cod'              // Paiement a la livraison
  | 'fast-delivery'    // Livraison 2-4 jours
  | 'easy-returns'     // Retour 7 jours
  | 'secure-payment'   // Paiement securise
  | 'customer-support' // Support 7j/7
  | 'authentic'        // Produits authentiques
  | 'warranty'         // Garantie constructeur
  | 'reviews';         // Avis verifies

export interface TrustItem {
  key:      TrustItemKey;
  labelFr:  string;
  labelAr:  string;
  /** Lucide icon name (string — resolved at render time) */
  iconName: string;
  color:    string;
  bg:       string;
  /** Display priority — lower = shown first */
  priority: number;
}

export interface TrustConfig {
  /** Ordered trust items for this context */
  items:    TrustItem[];
  /** Suggested display variant for this context */
  variant:  'strip' | 'grid' | 'inline' | 'compact';
}

// ── Promotions / Badges ───────────────────────────────────────────────────────

export type BadgeType =
  | 'discount'   // "-30%"
  | 'new'        // "Nouveau"
  | 'trending'   // "Tendance"
  | 'bestseller' // "Best-seller"
  | 'limited'    // "Stock limite"
  | 'deal'       // "Bon plan"
  | 'sold-out';  // "Epuise"

/**
 * A resolved promotion badge for display on a product card.
 * Only one badge is shown at a time (highest priority wins).
 */
export interface PromotionBadge {
  type:         BadgeType;
  labelFr:      string;
  labelAr:      string;
  /** Discount percentage (only when type === 'discount') */
  discountPct?: number;
  /** Badge text color */
  color:        string;
  /** Badge background color */
  bg:           string;
  /** true = gradient background */
  gradient?:    boolean;
}

// ── Recommendations ───────────────────────────────────────────────────────────

export type RecommendationType =
  | 'cross-sell'    // Accessories for this product
  | 'upsell'        // Better version of this product
  | 'ecosystem'     // Products in the same universe
  | 'bundle'        // "Often bought together"
  | 'trending-now'; // Trending in the same category

export interface RecommendationSlot {
  type:     RecommendationType;
  products: Product[];
  titleFr:  string;
  titleAr:  string;
  /** Max items to surface in the UI */
  maxItems: number;
}

// ── Merchandising Brain output ────────────────────────────────────────────────

/**
 * The full intelligence output the Brain produces for a collection of products.
 * Consumed by sections to drive rendering without each needing its own logic.
 */
export interface MerchandisingResult {
  /** Ranked and scored products */
  ranked:      RankedProduct[];
  /** Context-appropriate trust config */
  trust:       TrustConfig;
  /** Urgency signal per product ID (null = no urgency) */
  urgencyMap:  Map<string, UrgencySignal | null>;
  /** Promotion badge per product ID (null = no badge) */
  badgeMap:    Map<string, PromotionBadge | null>;
}
