/**
 * lib/catalog/legacy-brand.server.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * legacyBrandTarget (lib/catalog/legacy-brand.ts) on the live catalogue. When
 * WooCommerce is unreachable the index and the categories are empty: no
 * redirect is sent (a permanent redirect must never come from an outage).
 */

import 'server-only';
import { getCategories } from '@/lib/woocommerce.server';
import type { Category } from '@/types';
import { getDeviceIndex } from './device-index.server';
import { legacyBrandTarget, type LegacyBrandPage } from './legacy-brand';

export async function getLegacyBrandTarget(page: LegacyBrandPage, locale: string): Promise<string | null> {
  const [index, categories] = await Promise.all([
    getDeviceIndex(),
    getCategories({ per_page: 100 }, { revalidate: 3600 }).catch(() => [] as Category[]),
  ]);
  // A device page is only ruled out when the index is really there
  if (page.device && index.devices.length === 0) return null;
  return legacyBrandTarget(page, locale, index, categories);
}
