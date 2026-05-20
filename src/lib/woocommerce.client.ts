/**
 * REMO.MA — WooCommerce Client-Safe Helpers
 *
 * This module is safe to import in Client Components ('use client').
 * It reads ONLY NEXT_PUBLIC_* environment variables, which are inlined
 * at build time and intentionally exposed to the browser.
 *
 * It never reads WC_API_URL, WC_CONSUMER_KEY, or WC_CONSUMER_SECRET.
 *
 * Usage (in Client Components):
 *   import { getAddToCartUrl, addToCart, formatWCPrice } from '@/lib/woocommerce.client';
 *
 * For server-side data fetching, use '@/lib/woocommerce.server' instead.
 */

const SITE_URL   = (process.env.NEXT_PUBLIC_SITE_URL   ?? '').replace(/\/$/, '');
const STORE_BASE = `${SITE_URL}/wp-json/wc/store/v1`;

// ── URL helpers ───────────────────────────────────────────────────────────────

/** Build a WooCommerce add-to-cart URL (page-reload fallback). */
export function getAddToCartUrl(productId: string | number, quantity = 1): string {
  return `${SITE_URL}/?add-to-cart=${productId}&quantity=${quantity}`;
}

/** Resolve the cart page URL from env or fall back to /cart. */
export function getCartUrl(): string {
  return process.env.NEXT_PUBLIC_CART_URL ?? `${SITE_URL}/cart`;
}

/** Resolve the checkout page URL from env or fall back to /checkout. */
export function getCheckoutUrl(): string {
  return process.env.NEXT_PUBLIC_CHECKOUT_URL ?? `${SITE_URL}/checkout`;
}

// ── Cart — WooCommerce Store API (cookie-based, AJAX) ─────────────────────────
// These calls go directly from the browser to your WordPress site.
// WooCommerce must allow CORS from the Next.js domain.

/** Add a product (or variation) to the cart via the Store API.
 *  Requires WooCommerce CORS configured for the Next.js origin. */
export async function addToCart(
  productId: number,
  quantity = 1,
  variationId?: number
): Promise<Response> {
  const body: Record<string, unknown> = { id: productId, quantity };
  if (variationId) {
    body.variation = [{ attribute: 'pa_variation', value: String(variationId) }];
  }

  return fetch(`${STORE_BASE}/cart/add-item`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    credentials: 'include', // send WC session cookie
    body: JSON.stringify(body),
  });
}

/** Fetch the current cart state from the Store API. */
export async function getCart(): Promise<Response> {
  return fetch(`${STORE_BASE}/cart`, {
    headers: { Accept: 'application/json' },
    credentials: 'include',
  });
}

// ── Formatting helpers ────────────────────────────────────────────────────────

/** Format a WooCommerce price string to MAD display format. */
export function formatWCPrice(price: string): string {
  const num = parseFloat(price);
  if (isNaN(num)) return price;
  return (
    new Intl.NumberFormat('fr-MA', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(num) + ' DH'
  );
}

/** Calculate the discount percentage between a regular price and a sale price. */
export function wcDiscountPercent(regular: string, sale: string): number {
  const r = parseFloat(regular);
  const s = parseFloat(sale);
  if (!r || !s || s >= r) return 0;
  return Math.round(((r - s) / r) * 100);
}
