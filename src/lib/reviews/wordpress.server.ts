/**
 * Verified reviews — calls to the "Remo Avis vérifiés" plugin (SERVER ONLY).
 *
 * wc-remo/v1 is authenticated by WooCommerce with the API key the site
 * already uses. The browser never talks to WordPress directly.
 */

import 'server-only';

import { unstable_cache } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { log } from '@/lib/logger';
import { REVIEW_ERROR_STATUS, reviewErrorFrom } from './reviews';
import type { ReviewErrorCode } from './types';

const API_BASE = (process.env.WC_API_URL ?? '').replace(/\/$/, '');
const PLUGIN_BASE = API_BASE.replace(/\/wc\/v\d+$/, '/wc-remo/v1');
const AUTH = `Basic ${Buffer.from(
  `${process.env.WC_CONSUMER_KEY ?? ''}:${process.env.WC_CONSUMER_SECRET ?? ''}`,
).toString('base64')}`;

/**
 * Is the plugin installed and active? The invitations to review are shown
 * only then, so the site and the plugin can be deployed in any order. The
 * answer (yes or no) is kept 10 minutes: one light request, not one per page.
 *
 * `t` makes each address new: LiteSpeed on api.remo.ma caches this public
 * route, 404 included, and would keep answering "not installed" after the
 * plugin is activated.
 */
export const reviewsAreOpen = unstable_cache(
  async (): Promise<boolean> => {
    if (!API_BASE) return false;
    try {
      const res = await fetch(`${PLUGIN_BASE}?t=${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(5_000) });
      return res.ok;
    } catch {
      return false;
    }
  },
  ['reviews-plugin-active'],
  { revalidate: 600 },
);

export type PluginResult<T> = { ok: true; data: T } | { ok: false; error: ReviewErrorCode };

export async function callReviewsPlugin<T>(
  path: '/reviews' | '/reviews/check',
  body: FormData | Record<string, unknown>,
  timeoutMs: number,
): Promise<PluginResult<T>> {
  if (!API_BASE) return { ok: false, error: 'unavailable' };
  const isForm = body instanceof FormData;
  try {
    const res = await fetch(`${PLUGIN_BASE}${path}`, {
      method:  'POST',
      headers: { Authorization: AUTH, ...(isForm ? {} : { 'Content-Type': 'application/json' }) },
      body:    isForm ? body : JSON.stringify(body),
      cache:   'no-store',
      signal:  AbortSignal.timeout(timeoutMs),
    });
    const data = await res.json().catch(() => null) as (T & { code?: string }) | null;
    if (res.ok && data) return { ok: true, data };
    const error = reviewErrorFrom(data?.code);
    // rest_no_route = the plugin is not installed or not active
    if (error === 'unavailable') log.error('reviews', 'Plugin call failed', { path, status: res.status, code: data?.code });
    return { ok: false, error };
  } catch (err) {
    log.error('reviews', 'Plugin unreachable', { path, error: err instanceof Error ? err.message : String(err) });
    return { ok: false, error: 'unavailable' };
  }
}

export function reviewErrorResponse(error: ReviewErrorCode) {
  return NextResponse.json({ error }, { status: REVIEW_ERROR_STATUS[error] });
}

// ── Attempt limit per visitor (the plugin also limits per order) ─────────────

const WINDOW_MS    = 10 * 60 * 1000;
const MAX_ATTEMPTS = 20;
const attempts     = new Map<string, { count: number; resetAt: number }>();

export function tooManyAttempts(req: NextRequest): boolean {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || req.headers.get('x-real-ip')
    || 'unknown';
  const now = Date.now();
  if (attempts.size > 5000) {
    for (const [k, v] of attempts) if (v.resetAt <= now) attempts.delete(k);
  }
  const entry = attempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_ATTEMPTS;
}
