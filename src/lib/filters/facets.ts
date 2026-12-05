/**
 * src/lib/filters/facets.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Facet computation engine — pure functions, zero side-effects.
 *
 * Given a product pool (the full server-fetched set for this category +
 * server-side filters already applied), this module computes:
 *
 *   1. FacetData   — per-option product counts for tags, brands, and on-sale.
 *   2. FacetCompat — which options remain compatible with the *other* active
 *      filters (i.e., toggling them would still yield ≥ 1 result).
 *
 * OR-within-group semantics:
 *   Tags use OR  — products matching ANY selected tag are shown.
 *   Brand uses   single-select exact match (one brand at a time).
 *
 * Counts are computed from the raw pool (before client-side filtering) so
 * the numbers accurately reflect "how many products in this category have
 * this attribute" rather than how many survive all current active filters.
 */

import type { Product } from '@/types';
import { TAG_FILTERS, BRAND_OPTIONS } from './config';
import type { FilterParams } from './params';

// ── Types ─────────────────────────────────────────────────────────────────────

/** Per-option product counts from the raw pool. */
export interface FacetData {
  /** tagSlug → number of products in pool that carry this tag */
  tagCounts:   Record<string, number>;
  /** brand (case-insensitive key) → count */
  brandCounts: Record<string, number>;
  /** products in pool where originalPrice > price */
  saleCount:   number;
  /** total products in pool */
  totalInPool: number;
}

/** Which filter options would still produce ≥ 1 result given current filters. */
export interface FacetCompat {
  /** Set of tag slugs that are compatible with current brand (and price/sale) filter */
  tags:   Set<string>;
  /** Set of brand values (original case) that are compatible with current tag+price/sale filter */
  brands: Set<string>;
  /** Whether "on sale" would produce results with current brand + tag filters */
  onSale: boolean;
}

// ── computeFacetData ──────────────────────────────────────────────────────────

/**
 * Count occurrences of each filterable attribute across the product pool.
 * This uses the full pool (price/sale/sort already applied server-side).
 */
export function computeFacetData(pool: Product[]): FacetData {
  const tagCounts:   Record<string, number> = {};
  const brandCounts: Record<string, number> = {};
  let   saleCount = 0;

  for (const p of pool) {
    // On-sale: has an original price higher than current price
    if (p.originalPrice && p.originalPrice > p.price) saleCount++;

    // Brand — normalise to lowercase key
    if (p.brand) {
      const key = p.brand.toLowerCase();
      brandCounts[key] = (brandCounts[key] ?? 0) + 1;
    }

    // Tags
    for (const tag of p.tags ?? []) {
      tagCounts[tag] = (tagCounts[tag] ?? 0) + 1;
    }
  }

  return { tagCounts, brandCounts, saleCount, totalInPool: pool.length };
}

// ── computeFacetCompat ────────────────────────────────────────────────────────

/**
 * Determine which filter options remain compatible with currently active filters.
 *
 * A tag option T is compatible if the brand-filtered pool contains ≥ 1 product
 * that has tag T (since tags are OR-within-group, adding T never removes existing
 * results — but a brand constraint can make certain tags unreachable).
 *
 * A brand option B is compatible if the tag-filtered pool contains ≥ 1 product
 * from brand B.
 *
 * On-sale is compatible if the brand+tag-filtered pool contains ≥ 1 on-sale product.
 */
export function computeFacetCompat(pool: Product[], filters: FilterParams): FacetCompat {
  // Pool already has price/sale applied server-side.
  // We compute compat from the server pool only — client filters (brand/tags) are tested.

  // ── Brand-filtered sub-pool (for tag compat) ──────────────────────────────
  const brandPool = filters.brand
    ? pool.filter(p => p.brand?.toLowerCase() === filters.brand!.toLowerCase())
    : pool;

  // ── Tag-filtered sub-pool (for brand compat) — OR logic ──────────────────
  const tagPool = filters.tags.length > 0
    ? pool.filter(p => filters.tags.some(t => (p.tags ?? []).includes(t)))
    : pool;

  // ── Compatible tags ───────────────────────────────────────────────────────
  const compatTags = new Set<string>();
  for (const tf of TAG_FILTERS) {
    if (brandPool.some(p => (p.tags ?? []).includes(tf.tagSlug))) {
      compatTags.add(tf.tagSlug);
    }
  }

  // ── Compatible brands ─────────────────────────────────────────────────────
  const compatBrands = new Set<string>();
  for (const b of BRAND_OPTIONS) {
    if (tagPool.some(p => p.brand?.toLowerCase() === b.value.toLowerCase())) {
      compatBrands.add(b.value);
    }
  }

  // ── On-sale compat ────────────────────────────────────────────────────────
  // Check the intersection: brand AND tags
  const combinedPool = pool.filter(p => {
    const matchesBrand = !filters.brand || p.brand?.toLowerCase() === filters.brand.toLowerCase();
    const matchesTags  = filters.tags.length === 0
      || filters.tags.some(t => (p.tags ?? []).includes(t));
    return matchesBrand && matchesTags;
  });
  const onSaleCompat = combinedPool.some(p => p.originalPrice && p.originalPrice > p.price);

  return { tags: compatTags, brands: compatBrands, onSale: onSaleCompat };
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Format a count badge: "14" up to 99, "99+" above. */
export function formatCount(n: number): string {
  if (n === 0) return '0';
  if (n > 99)  return '99+';
  return String(n);
}

/**
 * Describe the active filter combination in human-readable form.
 * Used in empty-state messaging to explain why results are 0.
 */
export function describeActiveFilters(
  filters: FilterParams,
  isRTL: boolean,
): string {
  const parts: string[] = [];

  if (filters.brand) parts.push(filters.brand);

  if (filters.tags.length > 0) {
    const tagLabels = filters.tags.map(slug => {
      const tf = TAG_FILTERS.find(t => t.tagSlug === slug);
      return tf ? (isRTL ? tf.ar : tf.fr) : slug;
    });
    parts.push(tagLabels.join(isRTL ? ' أو ' : ' ou '));
  }

  if (filters.onSale)  parts.push(isRTL ? 'عروض' : 'En promo');
  if (filters.minPrice != null || filters.maxPrice != null) {
    parts.push(`${filters.minPrice ?? 0}–${filters.maxPrice ?? '∞'} DH`);
  }

  return parts.join(isRTL ? ' + ' : ' + ');
}
