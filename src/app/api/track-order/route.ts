/**
 * GET /api/track-order?id=1042&email=user@example.com
 *
 * Proxy to WooCommerce: fetches order by ID, verifies billing email matches.
 * Returns sanitised order data (no secret keys exposed to client).
 */

import { NextRequest, NextResponse } from 'next/server';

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

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id    = searchParams.get('id')?.trim();
  const email = searchParams.get('email')?.trim().toLowerCase();

  if (!id || !email) {
    return NextResponse.json({ error: 'Missing id or email' }, { status: 400 });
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
      next: { revalidate: 60 }, // cache 1 min
    });

    if (!res.ok) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const order = await res.json();

    // Security: verify billing email matches
    if (order.billing?.email?.toLowerCase() !== email) {
      return NextResponse.json({ error: 'Email mismatch' }, { status: 403 });
    }

    // Return only what the client needs (no payment data)
    return NextResponse.json({
      id:             order.id,
      number:         order.number,
      status:         order.status,
      date_created:   order.date_created,
      total:          order.total,
      shipping_total: order.shipping_total,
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
