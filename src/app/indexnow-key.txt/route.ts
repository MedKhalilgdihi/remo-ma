/**
 * GET /indexnow-key.txt — IndexNow key verification file.
 * Search engines fetch this to confirm Remo.ma owns the key used in
 * submissions (keyLocation in lib/geo/indexnow.ts). Serves INDEXNOW_KEY when
 * set, otherwise the built-in public key.
 */

import { getIndexNowKey } from '@/lib/geo/indexnow';

export const dynamic = 'force-dynamic';

export function GET() {
  const key = getIndexNowKey();
  if (!key) {
    return new Response('Not found\n', {
      status:  404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
  return new Response(key, {
    headers: {
      'Content-Type':  'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'X-Robots-Tag':  'noindex',
    },
  });
}
