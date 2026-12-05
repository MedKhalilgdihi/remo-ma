/**
 * GET /llms-full.txt — full-text companion of /llms.txt: store facts,
 * shipping table, store FAQ (FR + AR), categories, cities, best sellers,
 * and the complete text of every buying guide and comparison.
 * Static, regenerated hourly (ISR).
 */

import { buildLlmsFullTxt } from '@/lib/geo/llms';

export const dynamic    = 'force-static';
export const revalidate = 3600;

export async function GET() {
  const body = await buildLlmsFullTxt();
  return new Response(body, {
    headers: {
      'Content-Type':  'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
      'X-Robots-Tag':  'noindex',
    },
  });
}
