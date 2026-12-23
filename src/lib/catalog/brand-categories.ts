/**
 * lib/catalog/brand-categories.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * The WooCommerce categories of a phone brand ("coques-samsung",
 * "pochette-samsung"…), found from their slug. Used by the device pages and
 * by the redirects of the old /brand pages (lib/catalog/legacy-brand.ts).
 * Pure functions, no I/O — server or client.
 */

import type { Category } from '@/types';

/** Slug fragments of a brand's categories, when they are not just its name. */
const BRAND_CATEGORY_KEYS: Readonly<Record<string, readonly string[]>> = {
  apple:  ['iphone', 'apple', 'ipad'],
  xiaomi: ['xiaomi', 'redmi', 'poco'],
  google: ['google', 'pixel'],
};

/** Real categories of the brand that hold products, biggest first. */
export function brandCategories(brand: string, categories: readonly Category[]): Category[] {
  const name = brand.toLowerCase();
  const keys = BRAND_CATEGORY_KEYS[name] ?? [name];
  return categories
    .filter(c => (c.productCount ?? 0) > 0 && keys.some(k => c.slug.toLowerCase().includes(k)))
    .sort((a, b) => (b.productCount ?? 0) - (a.productCount ?? 0));
}
