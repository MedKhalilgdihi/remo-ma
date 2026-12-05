/**
 * src/lib/filters/params.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Pure utilities for reading and writing filter URL params.
 * All functions are stateless — no React hooks, safe for server components.
 *
 * URL schema:
 *   ?sort=bestsellers
 *   &min=100&max=500
 *   &sale=1
 *   &brand=Samsung
 *   &tags=magsafe,gaming,premium
 *   &page=2
 */

import type { SortOption } from './config';

// ── Parsed filter state ───────────────────────────────────────────────────────

export interface FilterParams {
  sort:      SortOption;
  minPrice?: number;
  maxPrice?: number;
  onSale:    boolean;
  brand?:    string;
  /** Active tag slugs (multi-select) */
  tags:      string[];
  page:      number;
}

// ── Parse from Next.js searchParams ──────────────────────────────────────────

type RawParams = Record<string, string | string[] | undefined>;

function str(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export function parseFilterParams(sp: RawParams): FilterParams {
  const sortRaw = str(sp.sort) ?? 'default';
  const validSorts: SortOption[] = [
    'default', 'price_asc', 'price_desc', 'newest',
    'bestsellers', 'trending', 'premium', 'rating',
  ];
  const sort = (validSorts.includes(sortRaw as SortOption) ? sortRaw : 'default') as SortOption;

  const minRaw = str(sp.min);
  const maxRaw = str(sp.max);
  const minPrice = minRaw ? Math.max(0, Number(minRaw)) : undefined;
  const maxPrice = maxRaw ? Math.max(0, Number(maxRaw)) : undefined;

  const tagsRaw = str(sp.tags) ?? '';
  const tags = tagsRaw
    ? tagsRaw.split(',').map(t => t.trim().toLowerCase()).filter(Boolean)
    : [];

  return {
    sort,
    minPrice:  Number.isFinite(minPrice) ? minPrice : undefined,
    maxPrice:  Number.isFinite(maxPrice) ? maxPrice : undefined,
    onSale:    str(sp.sale) === '1',
    brand:     str(sp.brand) || undefined,
    tags,
    page:      Math.max(1, Number(str(sp.page)) || 1),
  };
}

// ── Build URLSearchParams from filter state ───────────────────────────────────

export function buildFilterParams(
  filters: Partial<FilterParams>,
  base?: URLSearchParams,
): URLSearchParams {
  const p = new URLSearchParams(base?.toString() ?? '');

  if (filters.sort !== undefined) {
    if (filters.sort === 'default') p.delete('sort');
    else p.set('sort', filters.sort);
  }
  if (filters.minPrice !== undefined) {
    if (filters.minPrice > 0) p.set('min', String(filters.minPrice));
    else p.delete('min');
  }
  if (filters.maxPrice !== undefined) {
    if (filters.maxPrice > 0) p.set('max', String(filters.maxPrice));
    else p.delete('max');
  }
  if (filters.onSale !== undefined) {
    if (filters.onSale) p.set('sale', '1');
    else p.delete('sale');
  }
  if (filters.brand !== undefined) {
    if (filters.brand) p.set('brand', filters.brand);
    else p.delete('brand');
  }
  if (filters.tags !== undefined) {
    if (filters.tags.length > 0) p.set('tags', filters.tags.join(','));
    else p.delete('tags');
  }
  if (filters.page !== undefined) {
    if (filters.page > 1) p.set('page', String(filters.page));
    else p.delete('page');
  }

  // Reset page on any filter change
  if (
    filters.sort !== undefined || filters.minPrice !== undefined ||
    filters.maxPrice !== undefined || filters.onSale !== undefined ||
    filters.brand !== undefined || filters.tags !== undefined
  ) {
    p.delete('page');
  }

  return p;
}

// ── Toggle a single tag in the tags array ─────────────────────────────────────

export function toggleTag(tags: string[], slug: string): string[] {
  return tags.includes(slug)
    ? tags.filter(t => t !== slug)
    : [...tags, slug];
}

// ── Count active filters (excluding sort=default and page) ───────────────────

export function countActiveFilters(f: FilterParams): number {
  let count = 0;
  if (f.sort !== 'default') count++;
  if (f.minPrice != null || f.maxPrice != null) count++;
  if (f.onSale) count++;
  if (f.brand) count++;
  count += f.tags.length;
  return count;
}

// ── Check if any filter is active ────────────────────────────────────────────

export function hasActiveFilters(f: FilterParams): boolean {
  return countActiveFilters(f) > 0;
}

// ── Client-side product filtering ─────────────────────────────────────────────
// Applied in ProductGrid after server fetch, for brand and multi-tag.

import type { Product } from '@/types';

export function applyClientFilters(
  products: Product[],
  filters: FilterParams,
): Product[] {
  let result = products;

  // Brand filter — case-insensitive exact match on product.brand
  if (filters.brand) {
    const b = filters.brand.toLowerCase();
    result = result.filter(p => p.brand?.toLowerCase() === b);
  }

  // Tag filter — OR within group: product must have ANY of the selected tags
  if (filters.tags.length > 0) {
    result = result.filter(p =>
      filters.tags.some(tag => (p.tags ?? []).includes(tag))
    );
  }

  return result;
}
