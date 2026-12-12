/**
 * GET /agents.md — instructions for AI shopping agents (the convention
 * Shopify stores publish at /agents.md; /llms.txt repeats them).
 * Generated from the same sources as the pages (lib/geo/facts + WooCommerce),
 * so it never contradicts them. Describes only what the site really does:
 * public pages, checkout in a browser, cash on delivery, no agent API.
 * Static, regenerated hourly (ISR). Path contains a dot → bypasses the
 * next-intl middleware (see matcher in src/middleware.ts).
 */

import { buildAgentsMd } from '@/lib/geo/llms';

export const dynamic    = 'force-static';
export const revalidate = 3600;

export async function GET() {
  const body = await buildAgentsMd();
  return new Response(body, {
    headers: {
      'Content-Type':  'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
      // Readable by agents, kept out of search results (not a landing page)
      'X-Robots-Tag':  'noindex',
    },
  });
}
