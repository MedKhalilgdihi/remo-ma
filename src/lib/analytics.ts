/**
 * analytics.ts — store events for GA4 (through Google Tag Manager) + Meta Pixel
 *
 * The purchase funnel, in order:
 *   view_item         product page or quick view opened
 *   add_to_cart       product added, or its quantity raised (store/cartStore.ts)
 *   remove_from_cart  product removed, or its quantity lowered
 *   view_cart         cart page opened with products in it
 *   begin_checkout    checkout page opened with products in the cart
 *   add_shipping_info city chosen: the customer now sees the delivery fee
 *   add_payment_info  form valid, order sent (cash on delivery)
 *   purchase          order created in WooCommerce
 * plus checkout_error, when the form is refused or the order fails.
 *
 * Events are sent with gtag('event', …), defined by components/analytics/
 * Analytics.tsx. The Google tag of the GTM container (G-MEDRSPC9M7) forwards
 * them to GA4: checked with the real container on 2026-12-23. No GA4 Event tag
 * is needed in GTM, and adding one for these names would count them twice.
 * https://developers.google.com/analytics/devguides/collection/ga4/ecommerce
 *
 * Rules:
 *  - No personal data, ever: no name, phone, email, address or typed text.
 *  - Product names are always the French ones, so a product is one line in
 *    the reports whatever the language of the visitor.
 *  - Safe on the server and before the tags are loaded: events are queued.
 *  - Measuring never breaks the shop: every helper runs inside safely(), so an
 *    odd product in an old saved cart cannot stop an order.
 */

import type { CartItem, Product } from '@/types';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?:  (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

const CURRENCY = 'MAD';

/** Cash on delivery is the only method offered (owner, 2026-12-12). */
const PAYMENT_TYPE = 'cod';

export interface AnalyticsItem {
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
  item_brand?: string;
  item_category?: string;
  item_variant?: string;
}

/** Why a checkout was refused. Never the values the customer typed. */
export type CheckoutErrorType = 'validation' | 'order';

type Params = Record<string, unknown>;

function safely(track: () => void): void {
  if (typeof window === 'undefined') return;
  try {
    track();
  } catch (err) {
    if (process.env.NODE_ENV === 'development') console.warn('[analytics]', err);
  }
}

// ─── Senders ──────────────────────────────────────────────────────────────────

function sendGA(event: string, params: Params): void {
  window.gtag?.('event', event, params);
}

function sendPixel(event: string, params: Params): void {
  window.fbq?.('track', event, params);
}

// ─── Builders ─────────────────────────────────────────────────────────────────

/** 2 decimals: 0.1 + 0.2 must not reach the reports as 0.30000000000000004. */
function money(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function productToItem(product: Product, quantity = 1, price = product.price): AnalyticsItem {
  return {
    item_id:   product.id,
    item_name: product.name.fr,
    price:     money(price),
    quantity,
    ...(product.brand && { item_brand: product.brand }),
    ...(product.category?.name.fr && { item_category: product.category.name.fr }),
  };
}

export function cartItemToItem(item: CartItem, quantity = item.quantity): AnalyticsItem {
  const variant = Object.entries(item.selectedVariants ?? {})
    .map(([groupId, variantId]) => item.product.variantGroups
      ?.find((g) => g.id === groupId)?.variants
      .find((v) => v.id === variantId)?.name.fr)
    .filter(Boolean)
    .join(' / ');
  return {
    ...productToItem(item.product, quantity, item.unitPrice),
    ...(variant && { item_variant: variant }),
  };
}

function itemsValue(items: AnalyticsItem[]): number {
  return money(items.reduce((sum, i) => sum + i.price * i.quantity, 0));
}

function pixelProducts(items: AnalyticsItem[]): Params {
  return {
    content_ids:  items.map((i) => i.item_id),
    content_type: 'product',
    num_items:    items.reduce((sum, i) => sum + i.quantity, 0),
    value:        itemsValue(items),
    currency:     CURRENCY,
  };
}

// ─── Funnel events ────────────────────────────────────────────────────────────

export function trackViewItem(product: Product): void {
  safely(() => {
    const items = [productToItem(product)];
    sendGA('view_item', { currency: CURRENCY, value: itemsValue(items), items });
    sendPixel('ViewContent', pixelProducts(items));
  });
}

export function trackAddToCart(item: CartItem, quantity: number): void {
  safely(() => {
    const items = [cartItemToItem(item, quantity)];
    sendGA('add_to_cart', { currency: CURRENCY, value: itemsValue(items), items });
    sendPixel('AddToCart', pixelProducts(items));
  });
}

export function trackRemoveFromCart(item: CartItem, quantity: number): void {
  safely(() => {
    const items = [cartItemToItem(item, quantity)];
    sendGA('remove_from_cart', { currency: CURRENCY, value: itemsValue(items), items });
  });
}

export function trackViewCart(cart: CartItem[]): void {
  safely(() => {
    const items = cart.map((i) => cartItemToItem(i));
    sendGA('view_cart', { currency: CURRENCY, value: itemsValue(items), items });
  });
}

export function trackBeginCheckout(cart: CartItem[]): void {
  safely(() => {
    const items = cart.map((i) => cartItemToItem(i));
    sendGA('begin_checkout', { currency: CURRENCY, value: itemsValue(items), items });
    sendPixel('InitiateCheckout', pixelProducts(items));
  });
}

/** `shipping` is the fee the customer sees, in MAD (0 = free delivery). */
export function trackShippingInfo(cart: CartItem[], shipping: number): void {
  safely(() => {
    const items = cart.map((i) => cartItemToItem(i));
    sendGA('add_shipping_info', {
      currency: CURRENCY,
      value: itemsValue(items),
      shipping_tier: shipping > 0 ? `${shipping} ${CURRENCY}` : 'gratuite',
      items,
    });
  });
}

export function trackPaymentInfo(cart: CartItem[]): void {
  safely(() => {
    const items = cart.map((i) => cartItemToItem(i));
    sendGA('add_payment_info', {
      currency: CURRENCY, value: itemsValue(items), payment_type: PAYMENT_TYPE, items,
    });
  });
}

/**
 * Order created. Called once by checkout, right after the API confirms it —
 * not from the confirmation page, which can be reloaded or opened again.
 * `total` is the WooCommerce total (it prices the order itself). GA4 expects
 * `value` without the delivery fee, which goes in `shipping`.
 */
export function trackPurchase(order: { number: string; total: number; shipping: number }, cart: CartItem[]): void {
  safely(() => {
    const items = cart.map((i) => cartItemToItem(i));
    const value = money(Math.max(0, order.total - order.shipping));
    sendGA('purchase', {
      transaction_id: order.number,
      currency: CURRENCY,
      value,
      shipping: money(order.shipping),
      payment_type: PAYMENT_TYPE,
      items,
    });
    sendPixel('Purchase', { ...pixelProducts(items), value });
  });
}

/** `fields`: names of the refused form fields ("phone", "citySelect"), never their content. */
export function trackCheckoutError(type: CheckoutErrorType, fields: string[] = []): void {
  safely(() => {
    sendGA('checkout_error', { error_type: type, error_fields: [...fields].sort().join(',') });
  });
}
