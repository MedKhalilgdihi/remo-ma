/**
 * lib/catalog/legacy-brand.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Where each old /brand page now lives.
 *
 * The /brand/{brand}/{series|device} pages come from the first version of the
 * site, written for a store that sold phones ("Samsung Galaxy A16 — Prix
 * Maroc 2024"). Nothing links to them since Dec 2026, but Google still shows
 * them, in the place of the page that answers the search:
 *
 *   /fr/brand/samsung/galaxy-a16  competes with  /fr/compatibilite/galaxy-a16
 *   /fr/brand/samsung             competes with  /fr/category/coques-samsung
 *
 * Two pages for one search split their ranking signals, so the old URL
 * answers with a permanent redirect to the page that sells the product.
 * Pure functions, no I/O.
 */

import type { Category } from '@/types';
import type { ProductType } from '@/lib/taxonomy';
import { brandCategories } from './brand-categories';
import { devicePath, type DeviceIndex } from './device-index';
import { primaryModel } from './models';

export interface LegacyBrandPage {
  /** Taxonomy brand name: "Samsung", "Apple" */
  brand:       string;
  /** Series pages and device pages only: phones, tablets, laptops… */
  seriesType?: ProductType;
  /** Device pages only: "Galaxy A16", "iPhone 16 Pro" */
  device?:     string;
}

/** The store sells cases: only phones and tablets have an equivalent page. */
const COVERED_TYPES: readonly ProductType[] = ['smartphone', 'tablet'];
/** Tablet cases have their own category (an iPad case is not an iPhone case). */
const TABLET_CATEGORY = 'coques-tablette';

/**
 * Path of the page that replaces an old /brand page, or null when the store
 * has none (Dell, Galaxy Watch…): that page stays, out of Google.
 *
 * - Device with an in-stock case → its /compatibilite page.
 * - Brand, phone series, or phone without a case → the brand's biggest category.
 * - Tablet series, or tablet without a case → the tablet category.
 */
export function legacyBrandTarget(
  page:       LegacyBrandPage,
  locale:     string,
  index:      DeviceIndex,
  categories: readonly Category[],
): string | null {
  if (page.seriesType && !COVERED_TYPES.includes(page.seriesType)) return null;

  if (page.device) {
    const key    = primaryModel(`${page.brand} ${page.device}`)?.key;
    const device = key ? index.byKey.get(key) : undefined;
    if (device && device.inStock > 0) return devicePath(locale, device.key);
  }

  const category = page.seriesType === 'tablet'
    ? categories.find(c => c.slug === TABLET_CATEGORY && (c.productCount ?? 0) > 0)
    : brandCategories(page.brand, categories)[0];
  return category ? `/${locale}/category/${category.slug}` : null;
}
