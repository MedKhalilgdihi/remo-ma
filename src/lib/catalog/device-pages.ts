/**
 * lib/catalog/device-pages.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Which /compatibilite/{device} pages are indexed, from a list of products the
 * caller already fetched (sitemap.xml, llms.txt). Same graph and same rule as
 * the pages themselves (lib/catalog/device-index.ts): a model counts when
 * MIN_PRODUCTS_TO_INDEX in-stock products name it in their French title.
 *
 * Until Dec 2026 this listed the six hand-picked devices of
 * lib/knowledge/EntityGraph; every model of the catalogue now has a page.
 */

import { buildDeviceIndex, indexableDevices, type CatalogRow, type DeviceEntry, type DeviceIndex } from './device-index';
import type { Product } from '@/types';

export function rowsFromProducts(products: readonly Product[]): CatalogRow[] {
  return products
    .filter(p => !!p.slug)
    .map(p => ({
      id:      p.id,
      name:    p.name.fr,
      slug:    p.slug,
      price:   p.price,
      inStock: p.status !== 'out_of_stock',
    }));
}

export function deviceIndexFromProducts(products: readonly Product[]): DeviceIndex {
  return buildDeviceIndex(rowsFromProducts(products));
}

/** Device pages to list (indexed ones), most products first. */
export function devicesWithProducts(products: readonly Product[]): DeviceEntry[] {
  return indexableDevices(deviceIndexFromProducts(products));
}
