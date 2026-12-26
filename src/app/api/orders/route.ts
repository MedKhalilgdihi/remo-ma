/**
 * REMO.MA — Order Creation API Route
 * POST /api/orders
 *
 * Receives checkout form data + cart items from the client,
 * creates a WooCommerce order via the REST API (server-side, secrets never exposed),
 * and returns the created order number.
 *
 * Security:
 *  - WC_CONSUMER_KEY / WC_CONSUMER_SECRET are never sent to the browser.
 *  - Basic input validation is performed before hitting WooCommerce.
 *  - Rate limiting should be added via middleware for production.
 */

import 'server-only';
import { NextRequest, NextResponse } from 'next/server';
import { orderShippingFee } from '@/lib/geo/facts';
import { regionForCity } from '@/lib/geo/checkout-cities';
import { SECOND_ITEM_OFFER, secondItemFeeName, secondItemOffer } from '@/lib/offers/second-item';
import { getOfferPrices } from '@/lib/woocommerce.server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// ─── Types ──────────────────────────────────────────────────────────────────

export interface CheckoutFormData {
  // Customer info
  fullName: string;
  phone: string;
  email?: string;
  // Shipping address
  addressLine1: string;
  addressLine2?: string;
  city: string;
  /** Derived from the city by checkout (lib/geo/checkout-cities.ts) */
  region?: string;
  postalCode?: string;
  // Payment: cash on delivery is the only method (owner, 2026-12-12)
  paymentMethod: 'cod';
  // Order
  notes?: string;
  /** No longer sent (promo codes removed 2026-12-13); ignored if present. */
  couponCode?: string;
}

export interface CheckoutCartItem {
  productId: string;
  sku: string;
  productName: string; // localized display name
  quantity: number;
  unitPrice: number;
}

export interface CheckoutPayload {
  formData: CheckoutFormData;
  items: CheckoutCartItem[];
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
}

export interface CreateOrderResponse {
  success: true;
  orderId: string;
  orderNumber: string;
  total: number;
}

export interface CreateOrderError {
  success: false;
  error: string;
}

// ─── WooCommerce helpers ─────────────────────────────────────────────────────

const API_BASE = (process.env.WC_API_URL ?? '').replace(/\/$/, '');
const CK       = process.env.WC_CONSUMER_KEY    ?? '';
const CS       = process.env.WC_CONSUMER_SECRET ?? '';

function getAuthHeader(): string {
  return `Basic ${Buffer.from(`${CK}:${CS}`).toString('base64')}`;
}

/**
 * "2nd item" offer as a negative fee, computed from the live WooCommerce prices
 * (never from the amounts the browser sends). It is part of the create request:
 * WooCommerce sends the e-mails while it creates the order. A failed price
 * lookup fails the order, like a failed creation: charging the full price after
 * showing a discount would be worse than asking the customer to try again.
 */
async function offerFeeLines(items: CheckoutCartItem[]) {
  const units = items.reduce((sum, i) => sum + i.quantity, 0);
  if (SECOND_ITEM_OFFER.percent <= 0 || units < 2) return [];

  const prices = await getOfferPrices([...new Set(items.map(i => parseInt(i.productId, 10)))]);
  const { discount } = secondItemOffer(items.map(i => {
    const product = prices.get(parseInt(i.productId, 10));
    return { unitPrice: product?.price ?? 0, quantity: i.quantity, eligible: !!product?.eligible };
  }));
  return discount > 0
    ? [{ name: secondItemFeeName(), total: (-discount).toFixed(2), tax_status: 'none' }]
    : [];
}

async function createWCOrder(payload: CheckoutPayload): Promise<{ id: number; number: string; total: string }> {
  const { formData, items } = payload;

  // Delivery fee decided here, never trusted from the browser: city fee,
  // or free from FREE_SHIPPING_THRESHOLD (same rule as cart and checkout).
  // WooCommerce prices the line items itself from product_id.
  const itemsSubtotal = items.reduce(
    (sum, i) => sum + (Number(i.unitPrice) || 0) * (Number(i.quantity) || 0), 0,
  );
  const shippingCost = orderShippingFee(formData.city, itemsSubtotal);

  // Split full name (WC uses first/last name separately)
  const nameParts   = formData.fullName.trim().split(/\s+/);
  const firstName   = nameParts[0] ?? '';
  const lastName    = nameParts.slice(1).join(' ') || '-';

  // Payment: always cash on delivery. Card payment is not offered, so even a
  // legacy 'card' value from a checkout page opened before the update is
  // recorded as COD (the order is paid in cash at delivery either way).
  const paymentId    = 'cod';
  const paymentTitle = 'Paiement à la livraison';

  // Build line items — WC identifies products by their numeric id
  const lineItems = items.map(item => ({
    product_id: parseInt(item.productId, 10),
    quantity:   item.quantity,
  }));

  // Build shipping address
  const shippingAddress = {
    first_name: firstName,
    last_name:  lastName,
    address_1:  formData.addressLine1,
    address_2:  formData.addressLine2 ?? '',
    city:       formData.city,
    state:      formData.region || regionForCity(formData.city),
    postcode:   formData.postalCode ?? '',
    country:    'MA',
    phone:      formData.phone,
  };

  // An empty e-mail makes WooCommerce refuse the whole order: left out instead
  const email = formData.email?.trim();
  const billingAddress = { ...shippingAddress, ...(email ? { email } : {}) };

  const orderBody: Record<string, unknown> = {
    payment_method:       paymentId,
    payment_method_title: paymentTitle,
    set_paid:             false,
    // Cash on delivery: « En cours », as WooCommerce's own checkout does. With
    // 'pending' the shop gets no new-order e-mail and the stock never goes down.
    status:               'processing',
    billing:              billingAddress,
    shipping:             shippingAddress,
    line_items:           lineItems,
    shipping_lines: shippingCost > 0
      ? [{ method_id: 'flat_rate', method_title: 'Livraison standard', total: String(shippingCost) }]
      : [{ method_id: 'free_shipping', method_title: 'Livraison gratuite', total: '0' }],
    fee_lines:            await offerFeeLines(items),
    customer_note:        formData.notes ?? '',
  };

  const res = await fetch(`${API_BASE}/orders`, {
    method:  'POST',
    headers: {
      'Authorization': getAuthHeader(),
      'Content-Type':  'application/json',
    },
    body: JSON.stringify(orderBody),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => 'Unknown WooCommerce error');
    throw new Error(`WooCommerce order creation failed (${res.status}): ${errText}`);
  }

  const order = await res.json();
  return { id: order.id, number: String(order.number), total: order.total };
}

// ─── Input validation ────────────────────────────────────────────────────────

function validatePayload(body: unknown): body is CheckoutPayload {
  if (!body || typeof body !== 'object') return false;
  const b = body as Record<string, unknown>;
  const fd = b.formData as Record<string, unknown> | undefined;
  if (!fd) return false;

  const required = ['fullName', 'phone', 'addressLine1', 'city', 'paymentMethod'];
  for (const field of required) {
    if (!fd[field] || typeof fd[field] !== 'string' || !(fd[field] as string).trim()) {
      return false;
    }
  }

  // 'card' is still accepted from checkout pages loaded before COD-only, and recorded as COD.
  if (!['cod', 'card'].includes(fd.paymentMethod as string)) return false;
  if (!Array.isArray(b.items) || (b.items as unknown[]).length === 0)      return false;
  for (const it of b.items as unknown[]) {
    const i = it as Record<string, unknown> | null;
    if (!i || !/^\d+$/.test(String(i.productId ?? ''))) return false;
    if (typeof i.quantity !== 'number' || !Number.isInteger(i.quantity) || i.quantity < 1 || i.quantity > 99) return false;
  }
  if (typeof b.total !== 'number' || b.total <= 0)                         return false;

  // Phone: Moroccan format — 06/07 + 8 digits, optional +212 prefix
  const phone = (fd.phone as string).replace(/[\s\-\.]/g, '');
  const phoneRe = /^(\+212|00212|0)[67]\d{8}$/;
  if (!phoneRe.test(phone)) return false;

  return true;
}

// ─── Route handler ───────────────────────────────────────────────────────────

export async function POST(req: NextRequest): Promise<NextResponse<CreateOrderResponse | CreateOrderError>> {
  // Guard: WC credentials must be configured
  if (!API_BASE || !CK || !CS) {
    console.error('[orders] WooCommerce credentials not configured');
    return NextResponse.json(
      { success: false, error: 'Service temporairement indisponible. Réessayez dans quelques instants.' },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Données invalides.' }, { status: 400 });
  }

  if (!validatePayload(body)) {
    return NextResponse.json(
      { success: false, error: 'Veuillez vérifier tous les champs obligatoires.' },
      { status: 422 }
    );
  }

  try {
    const order = await createWCOrder(body);

    // Price verification: log discrepancy between client total and WC total.
    // Sprint 3: log only (don't block). Future sprint: enforce server-side pricing.
    const wcTotal = parseFloat(order.total);
    const clientTotal = body.total;
    if (Math.abs(wcTotal - clientTotal) > 1) {
      console.warn(
        `[orders] PRICE DISCREPANCY: order=${order.number} client=${clientTotal} wc=${wcTotal} diff=${Math.abs(wcTotal - clientTotal).toFixed(2)}`
      );
    }

    return NextResponse.json({
      success:     true,
      orderId:     String(order.id),
      orderNumber: order.number,
      total:       wcTotal || body.total,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[orders] Failed to create WooCommerce order:', message);
    return NextResponse.json(
      { success: false, error: 'Une erreur est survenue lors de la création de votre commande.' },
      { status: 500 }
    );
  }
}
