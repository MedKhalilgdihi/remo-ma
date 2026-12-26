/**
 * lib/build-flags.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Switches that only change what happens while `next build` runs.
 */

/**
 * Prerender the catalogue pages (products, brands, devices, categories,
 * collections, compatibility) at build time?
 *
 * Off by default. Every one of those pages calls WooCommerce, and
 * `next build` renders hundreds of them in parallel: api.remo.ma (shared
 * hosting) cannot answer that many requests at once, they time out and the
 * build fails. The home, product and phone-model pages are made on their first
 * visit and stored from then on (`revalidate` in each page.tsx); the pages
 * with filters are rendered on each request. The build on the owner's PC has
 * no WooCommerce keys at all, so it could only store empty pages.
 *
 * Set PRERENDER_CATALOG=1 to prerender them again.
 */
export const PRERENDER_CATALOG = process.env.PRERENDER_CATALOG === '1';

/**
 * True while `next build` runs: Next.js sets NEXT_PHASE during the build,
 * including static generation. Only used to fail fast on slow API calls —
 * never relied on for correctness.
 */
export const IS_BUILD_PHASE = process.env.NEXT_PHASE === 'phase-production-build';
