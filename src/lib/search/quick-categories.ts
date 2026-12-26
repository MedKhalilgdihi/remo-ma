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

/** A department with fewer products does not take a chip from a phone brand. */
const MIN_DEPARTMENT = 10;

/**
 * Categories that hold products and have no sub-category holding products
 * ("Protection", parent of every case, is left out). The biggest of each
 * department comes first, so the chips show the whole shop and not eight
 * phone brands; then the next biggest ones.
 */
export function searchQuickCategories(
  categories: readonly Category[],
  max: number = SEARCH_CONFIG.maxQuickCategories,
): QuickCategory[] {
  const stocked   = withProducts(categories);
  const parentIds = new Set(stocked.map(c => c.parentId).filter(Boolean));

  const leaves    = stocked.filter(c => !parentIds.has(c.id));
  const parents   = new Set<string>();
  const leading   = leaves.filter(c => {
    const department = c.parentId || c.id;
    if (parents.has(department) || (c.productCount ?? 0) < MIN_DEPARTMENT) return false;
    parents.add(department);
    return true;
  });

  return [...leading, ...leaves.filter(c => !leading.includes(c))]
    .slice(0, max)
    .map(c => ({
      slug: c.slug,
      fr:   shortCategoryName(c, 'fr'),
      ar:   shortCategoryName(c, 'ar'),
    }));
}
