/**
 * lib/catalog/page-data.server.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * The product or category a page is about, loaded once per request (React
 * cache) for its layout, its metadata and the page itself.
 */

import 'server-only';
import { cache } from 'react';
import { headers } from 'next/headers';
import { getCategoryBySlug, getProduct } from '@/lib/woocommerce.server';

export const loadProduct  = cache((slug: string) => getProduct(slug));
export const loadCategory = cache((slug: string) => getCategoryBySlug(slug));

/**
 * A page opened by its URL (visitor or crawler), as opposed to a link followed
 * or prefetched inside the shop.
 *
 * The HTTP status is sent with the first bytes, and loading.tsx sends the
 * skeleton at once: a missing product then answered 200. The layouts of
 * product/[slug] and category/[slug] wait for the lookup on these requests only,
 * so the status is right (404 missing, 500 outage) and links inside the shop
 * keep their instant skeleton, with no extra API call when prefetched.
 */
export async function isDirectVisit(): Promise<boolean> {
  return (await headers()).get('sec-fetch-dest') !== 'empty';
}
