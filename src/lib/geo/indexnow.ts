/**
 * lib/geo/indexnow.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * IndexNow — push changed URLs to Bing, Yandex, Seznam, Naver… in seconds
 * instead of waiting for a recrawl. Bing's index grounds Microsoft Copilot,
 * and Bing Webmaster Tools now reports AI citations ("AI Performance",
 * Feb 2026), so fresh prices/stock there matter for AI answers.
 * (No first-party source says IndexNow affects ChatGPT — don't assume it.)
 *
 * Key: an IndexNow key is public by design — it is served in clear at
 * https://remo.ma/indexnow-key.txt (src/app/indexnow-key.txt/route.ts) and
 * only lets someone notify engines about URLs of this host. So a built-in
 * key ships with the code (Dec 2026: INDEXNOW_KEY was never set on Hostinger
 * and every ping was silently skipped). INDEXNOW_KEY, when set, overrides it.
 * Every WooCommerce webhook hitting /api/revalidate pings IndexNow for the
 * changed URLs.
 */

import 'server-only';

const HOST     = 'remo.ma';
const ENDPOINT = 'https://api.indexnow.org/indexnow';

/** Public verification key served at /indexnow-key.txt (see header). */
export const BUILT_IN_INDEXNOW_KEY = '663669bce9d830c9fdd6c4d8b0d588dc';

/** IndexNow keys: 8–128 chars of [a-zA-Z0-9-]. INDEXNOW_KEY overrides the built-in key. */
export function getIndexNowKey(): string | null {
  const key = (process.env.INDEXNOW_KEY ?? '').trim() || BUILT_IN_INDEXNOW_KEY;
  return /^[a-zA-Z0-9-]{8,128}$/.test(key) ? key : null;
}

export interface IndexNowResult {
  ok:       boolean;
  status?:  number;
  skipped?: string;
}

export async function submitToIndexNow(urls: string[]): Promise<IndexNowResult> {
  const key = getIndexNowKey();
  if (!key) return { ok: false, skipped: 'INDEXNOW_KEY not configured' };

  const urlList = Array.from(new Set(urls.filter(u => u.startsWith(`https://${HOST}/`)))).slice(0, 10000);
  if (!urlList.length) return { ok: false, skipped: 'no eligible urls' };

  try {
    const res = await fetch(ENDPOINT, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body:    JSON.stringify({
        host:        HOST,
        key,
        keyLocation: `https://${HOST}/indexnow-key.txt`,
        urlList,
      }),
      cache:   'no-store',
      signal:  AbortSignal.timeout(8000),
    });
    // 200 = accepted, 202 = accepted (key validation pending)
    return { ok: res.ok, status: res.status };
  } catch {
    return { ok: false, skipped: 'network error or timeout' };
  }
}

/** Every public URL variant (FR + AR) for a path like "/product/slug". */
export function localizedUrls(path: string): string[] {
  return ['fr', 'ar'].map(locale => `https://${HOST}/${locale}${path}`);
}
