/**
 * GET /llms.txt — curated Markdown index of Remo.ma for LLMs and agents
 * (https://llmstxt.org). Generated from the same sources as the pages
 * (WooCommerce + lib/eeat + lib/geo/facts) so it never contradicts them.
 * Static, regenerated hourly (ISR). Path contains a dot → bypasses the
 * next-intl middleware (see matcher in src/middleware.ts).
 */

import { buildLlmsTxt } from '@/lib/geo/llms';

export const dynamic    = 'force-static';
export const revalidate = 3600;

export async function GET() {
  const body = await buildLlmsTxt();
  return new Response(body, {
    headers: {
      'Content-Type':  'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
      // Readable by agents, kept out of search results (not a landing page)
      'X-Robots-Tag':  'noindex',
    },
  });
}
