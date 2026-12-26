import 'server-only';
import { unstable_cache } from 'next/cache';

/** How long a page made while WooCommerce was failing may be stored. */
export const OUTAGE_PAGE_SECONDS = 30;

const shortLived = unstable_cache(async () => null, ['store-briefly'], { revalidate: OUTAGE_PAGE_SECONDS });

/**
 * Pages are stored for minutes or hours (`revalidate`). Most sections catch a
 * WooCommerce failure and render without their products: stored for an hour,
 * that page would outlive the outage. A page that calls this while rendering
 * is kept 30 seconds at most — Next.js keeps the shortest duration of all the
 * cached reads of a page. No effect on pages rendered on each request.
 */
export async function storeBriefly(): Promise<void> {
  await shortLived().catch(() => null);
}
