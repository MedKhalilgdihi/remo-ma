/**
 * lib/geo/indexnow.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * IndexNow — push changed URLs to Bing, Yandex, Seznam, Naver… in seconds
 * instead of waiting for a recrawl. Bing's index grounds Microsoft Copilot,
 * and Bing Webmaster Tools now reports AI citations ("AI Performance",
 * Feb 2026), so fresh prices/stock there matter for AI answers.
 * (No first-party source says IndexNow affects ChatGPT — don't assume it.)
 *
 * Setup (once):
 *   1. Generate a key: 32 random hex chars (e.g. `openssl rand -hex 16`).
 *   2. Vercel → Settings → Environment Variables: INDEXNOW_KEY=<key>.
 *   3. Redeploy. The key is served at https://remo.ma/indexnow-key.txt
 *      (src/app/indexnow-key.txt/route.ts) and every WooCommerce webhook
 *      hitting /api/revalidate pings IndexNow for the changed URLs.
 * Without INDEXNOW_KEY everything here is a silent no-op.
 */

import 'server-only';

const HOST     = 'remo.ma';
const ENDPOINT = 'https://api.indexnow.org/indexnow';

/** IndexNow keys: 8–128 chars of [a-zA-Z0-9-]. */
export function getIndexNowKey(): string | null {
  const key = (process.env.INDEXNOW_KEY ?? '').trim();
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
