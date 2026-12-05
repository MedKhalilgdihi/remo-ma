/**
 * analytics.ts — client-side event helpers for GA4 + Meta Pixel
 *
 * Usage (in Client Components):
 *   import { trackAddToCart, trackPurchase } from '@/lib/analytics';
 *
 * All functions are safe to call even if the scripts haven't loaded yet
 * (they check for `window.gtag` / `window.fbq` before calling).
 */

/* ── Type declarations ── */
declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?:  (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

/* ── GA4 helper ── */
function ga(eventName: string, params?: Record<string, unknown>) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, params);
  }
}

/* ── Meta Pixel helper ── */
function fb(eventName: string, params?: Record<string, unknown>) {
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', eventName, params);
  }
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  E-commerce events                                                          */
/* ─────────────────────────────────────────────────────────────────────────── */

export function trackViewProduct(product: { id: string; name: string; price: number; category?: string }) {
  ga('view_item', {
    currency: 'MAD',
    value:    product.price,
    items: [{
      item_id:       product.id,
      item_name:     product.name,
      item_category: product.category ?? '',
      price:         product.price,
    }],
  });
  fb('ViewContent', {
    content_ids:  [product.id],
    content_name: product.name,
    value:        product.price,
    currency:     'MAD',
    content_type: 'product',
  });
}

export function trackAddToCart(product: { id: string; name: string; price: number; quantity?: number }) {
  ga('add_to_cart', {
    currency: 'MAD',
    value:    product.price * (product.quantity ?? 1),
    items: [{
      item_id:   product.id,
      item_name: product.name,
      price:     product.price,
      quantity:  product.quantity ?? 1,
    }],
  });
  fb('AddToCart', {
    content_ids:  [product.id],
    content_name: product.name,
    value:        product.price * (product.quantity ?? 1),
    currency:     'MAD',
    content_type: 'product',
  });
}

export function trackAddToWishlist(product: { id: string; name: string; price: number }) {
  ga('add_to_wishlist', {
    currency: 'MAD',
    value:    product.price,
    items: [{ item_id: product.id, item_name: product.name, price: product.price }],
  });
  fb('AddToWishlist', {
    content_ids:  [product.id],
    content_name: product.name,
    value:        product.price,
    currency:     'MAD',
  });
}

export function trackBeginCheckout(value: number, items: Array<{ id: string; name: string; price: number; quantity: number }>) {
  ga('begin_checkout', {
    currency: 'MAD',
    value,
    items: items.map((i) => ({
      item_id:   i.id,
      item_name: i.name,
      price:     i.price,
      quantity:  i.quantity,
    })),
  });
  fb('InitiateCheckout', {
    value,
    currency: 'MAD',
    num_items: items.reduce((sum, i) => sum + i.quantity, 0),
  });
}

export function trackPurchase(orderId: string, value: number, items: Array<{ id: string; name: string; price: number; quantity: number }>) {
  ga('purchase', {
    transaction_id: orderId,
    currency:       'MAD',
    value,
    items: items.map((i) => ({
      item_id:   i.id,
      item_name: i.name,
      price:     i.price,
      quantity:  i.quantity,
    })),
  });
  fb('Purchase', {
    value,
    currency:     'MAD',
    content_ids:  items.map((i) => i.id),
    content_type: 'product',
  });
}

export function trackSearch(query: string) {
  ga('search', { search_term: query });
  fb('Search', { search_string: query });
}
