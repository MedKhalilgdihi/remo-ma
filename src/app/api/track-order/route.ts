/**
 * GET /api/track-order?id=1042&phone=0612345678
 * GET /api/track-order?id=1042&email=user@example.com
 *
 * Proxy to WooCommerce: fetches order by ID, verifies that the phone number
 * (required at checkout) or the billing email (optional at checkout) matches.
 * Phone is the default: most customers leave the email empty.
 * Returns sanitised order data (no secret keys exposed to client).
 * Simple per-IP limit against guessing (one Node process on Hostinger).
 */

import { NextRequest, NextResponse } from 'next/server';
import { reviewsAreOpen } from '@/lib/reviews/wordpress.server';

// Same credentials as the rest of the app (WC_API_URL / WC_CONSUMER_*), so a
// single set of Vercel variables is enough. WOOCOMMERCE_* remain optional
// overrides for older setups. Base = WC_API_URL without "/wp-json/wc/v3".
const WC_BASE = (
  process.env.WOOCOMMERCE_URL
  || process.env.WC_API_URL?.replace(/\/wp-json\/wc\/v3\/?$/, '')
  || 'https://api.remo.ma'
).replace(/\/$/, '');
const WC_KEY  = process.env.WOOCOMMERCE_KEY    || process.env.WC_CONSUMER_KEY    || '';
const WC_SEC  = process.env.WOOCOMMERCE_SECRET || process.env.WC_CONSUMER_SECRET || '';

/** Moroccan number reduced to its last 9 digits: 0612345678, +212 6 12 34 56 78
 *  and 00212612345678 all give "612345678". '' when it is not a phone number. */
function phoneKey(raw: string | null | undefined): string {
  const digits = String(raw ?? '').replace(/\D/g, '');
  return digits.length >= 9 ? digits.slice(-9) : '';
}

// ── Attempt limit: 10 lookups per 10 minutes per IP ─────────────────────────
const WINDOW_MS    = 10 * 60 * 1000;
const MAX_ATTEMPTS = 10;
const attempts     = new Map<string, { count: number; resetAt: number }>();

function tooManyAttempts(ip: string): boolean {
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

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id    = searchParams.get('id')?.trim().replace(/^#/, '');
  const email = searchParams.get('email')?.trim().toLowerCase() || '';
  const phone = phoneKey(searchParams.get('phone'));

  if (!id || (!email && !phone)) {
    return NextResponse.json({ error: 'Missing id or phone' }, { status: 400 });
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || req.headers.get('x-real-ip')
    || 'unknown';
  if (tooManyAttempts(ip)) {
    return NextResponse.json({ error: 'Too many attempts' }, { status: 429 });
  }

  // Only allow numeric order IDs
  if (!/^\d+$/.test(id)) {
    return NextResponse.json({ error: 'Invalid order ID' }, { status: 400 });
  }

  try {
    const auth = Buffer.from(`${WC_KEY}:${WC_SEC}`).toString('base64');
    const res  = await fetch(`${WC_BASE}/wp-json/wc/v3/orders/${id}`, {
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store', // status must be current; never shared between visitors
    });

    if (!res.ok) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const order = await res.json();

    // Security: the phone (or email) must match the one on the order
    const orderPhones = [order.billing?.phone, order.shipping?.phone].map(phoneKey).filter(Boolean);
    const phoneOk = !!phone && orderPhones.includes(phone);
    const emailOk = !!email && (order.billing?.email ?? '').toLowerCase() === email;
    if (!phoneOk && !emailOk) {
      return NextResponse.json({ error: 'Contact mismatch' }, { status: 403 });
    }

    // Return only what the client needs (no payment data)
    return NextResponse.json({
      id:             order.id,
      number:         order.number,
      status:         order.status,
      // Delivered: the page offers to review the products (/avis)
      can_review:     order.status === 'completed' && await reviewsAreOpen(),
      date_created:   order.date_created,
      total:          order.total,
      shipping_total: order.shipping_total,
      // Offers are negative fees on the order (api/orders)
      discounts:      (order.fee_lines ?? [])
        .map((fee: { total: string }) => parseFloat(fee.total) || 0)
        .filter((amount: number) => amount < 0),
      line_items:     (order.line_items ?? []).map((item: Record<string, unknown>) => ({
        id:       item.id,
        name:     item.name,
        quantity: item.quantity,
        total:    item.total,
        image:    (item.image as { src: string } | null) ?? null,
      })),
      billing: {
        first_name: order.billing?.first_name ?? '',
        last_name:  order.billing?.last_name  ?? '',
        email:      order.billing?.email       ?? '',
        phone:      order.billing?.phone       ?? '',
        city:       order.billing?.city        ?? '',
        address_1:  order.billing?.address_1   ?? '',
      },
      shipping: {
        first_name: order.shipping?.first_name ?? order.billing?.first_name ?? '',
        last_name:  order.shipping?.last_name  ?? order.billing?.last_name  ?? '',
        city:       order.shipping?.city       ?? order.billing?.city       ?? '',
        address_1:  order.shipping?.address_1  ?? order.billing?.address_1  ?? '',
      },
    });
  } catch (err) {
    console.error('[track-order]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
