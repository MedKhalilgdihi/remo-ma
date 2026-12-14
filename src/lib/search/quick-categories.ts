/**
 * lib/search/quick-categories.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Category chips of the search dropdown, built from the live WooCommerce
 * categories (fetched once in app/[locale]/layout.tsx), so they always point
 * to categories that exist and hold products. Pure — server or client.
 */

import type { Category } from '@/types';
import { shortCategoryName, withProducts } from '@/lib/catalog/phone-brands';
import { SEARCH_CONFIG, type QuickCategory } from './config';

/**
 * Categories that hold products and have no sub-category holding products
 * ("Protection", parent of every case, is left out), biggest first.
 */
export function searchQuickCategories(
  categories: readonly Category[],
  max: number = SEARCH_CONFIG.maxQuickCategories,
): QuickCategory[] {
  const stocked   = withProducts(categories);
  const parentIds = new Set(stocked.map(c => c.parentId).filter(Boolean));

  return stocked
    .filter(c => !parentIds.has(c.id))
    .slice(0, max)
    .map(c => ({
      slug: c.slug,
      fr:   shortCategoryName(c, 'fr'),
      ar:   shortCategoryName(c, 'ar'),
    }));
}
