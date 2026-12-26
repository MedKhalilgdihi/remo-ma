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
 * or prefetched inside the shop. For DYNAMIC routes only: it reads the request
 * headers, so a page that calls it can never be stored (static-pages.test.ts).
 *
 * The HTTP status is sent with the first bytes, and loading.tsx sends the
 * skeleton at once: a missing category then answered 200. The layout of
 * category/[slug] waits for the lookup on these requests only, so the status is
 * right (404 missing, 500 outage) and links inside the shop keep their instant
 * skeleton. product/[slug] is stored: its layout always waits for the lookup.
 */
export async function isDirectVisit(): Promise<boolean> {
  return (await headers()).get('sec-fetch-dest') !== 'empty';
}
