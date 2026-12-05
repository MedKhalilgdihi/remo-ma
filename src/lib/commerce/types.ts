/**
 * Commerce Intelligence — Shared Types
 * ─────────────────────────────────────────────────────────────────────────────
 * Defines all types used across the recommendation engine, product graph,
 * user signal tracking, and commerce context layer.
 */

import type { Product } from '@/types';

// ── Product Relationship Graph ────────────────────────────────────────────────

export type RelationshipType =
  | 'compatible'         // same brand, different category (ecosystem synergy)
  | 'accessory'          // accessory / peripheral for this product
  | 'frequently_bought'  // commonly purchased together (tag/category overlap)
  | 'setup_completion'   // completes a setup (e.g. mic stand → mic)
  | 'upgrade'            // premium/better version of the same product
  | 'alternative'        // similar product in same category at similar price
  | 'ecosystem';         // part of the same product universe

export interface ProductRelationship {
  sourceId: string;
  targetId: string;
  type:     RelationshipType;
  weight:   number;   // 0–1, higher = stronger relationship
}

// ── Recommendation Scoring ────────────────────────────────────────────────────

export type RecommendationReason =
  | 'ecosystem_match'
  | 'brand_affinity'
  | 'category_interest'
  | 'frequently_bought'
  | 'trending'
  | 'setup_completion'
  | 'new_arrival'
  | 'best_seller'
  | 'price_match'
  | 'cross_sell'
  | 'fallback';

export interface ScoredProduct {
  product: Product;
  score:   number;
  reasons: RecommendationReason[];
}

// ── User Signals ──────────────────────────────────────────────────────────────
// Lightweight behavioural signals — no PII, session-scoped only.

export interface UserSignals {
  viewedProductIds:  string[];  // MRU ordered (most recent last)
  viewedCategoryIds: string[];
  viewedBrands:      string[];
  cartProductIds:    string[];
  cartCategoryIds:   string[];
  cartBrands:        string[];
  sessionStart:      number;    // Unix ms
}

export const EMPTY_SIGNALS: UserSignals = {
  viewedProductIds:  [],
  viewedCategoryIds: [],
  viewedBrands:      [],
  cartProductIds:    [],
  cartCategoryIds:   [],
  cartBrands:        [],
  sessionStart:      0,
};

// ── Smart Bundles ─────────────────────────────────────────────────────────────

export interface SmartBundle {
  anchor:     Product;
  companions: Product[];
  totalPrice: number;
  taglineFr:  string;
  taglineAr:  string;
}

// ── Commerce Intelligence (public interface) ──────────────────────────────────

export interface CommerceIntelligence {
  signals:           UserSignals;
  trending:          string[];          // product IDs from server seed
  trackProductView:  (p: Product) => void;
  trackCategoryView: (categoryId: string) => void;
  trackBrandView:    (brand: string) => void;
  trackAddToCart:    (p: Product) => void;
  seedTrending:      (ids: string[]) => void;
}
