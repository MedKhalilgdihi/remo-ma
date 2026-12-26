/** The "2nd item" offer on the order /api/orders sends to WooCommerce. */

import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { SECOND_ITEM_OFFER } from '@/lib/offers/second-item';

const CATALOGUE = [
  { id: 13, price: '45',  categories: [{ id: 1, name: 'Coques iPhone', slug: 'coques-iphone' }] },
  { id: 14, price: '79',  categories: [{ id: 2, name: 'Pochette Honor', slug: 'pochette-honor' }] },
  { id: 15, price: '199', categories: [{ id: 3, name: 'Chargeurs', slug: 'chargeurs-rapides' }] },
];
const off = (mad: number) => (-mad * SECOND_ITEM_OFFER.percent / 100).toFixed(2);

let POST: typeof import('../route').POST;
beforeAll(async () => {
  vi.stubEnv('WC_API_URL', 'https://api.example.com/wp-json/wc/v3');
  vi.stubEnv('WC_CONSUMER_KEY', 'ck');
  vi.stubEnv('WC_CONSUMER_SECRET', 'cs');
  ({ POST } = await import('../route'));
});
afterEach(() => vi.unstubAllGlobals());

async function send(items: Array<{ productId: string; quantity: number; unitPrice: number }>, catalogue: () => Response) {
  const fetch = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(async (url) =>
    url.includes('/products') ? catalogue() : Response.json({ id: 7, number: '7', total: '91.00' }, { status: 201 }));
  vi.stubGlobal('fetch', fetch);
  const res = await POST(new NextRequest('https://example.com/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      formData: { fullName: 'Sara Alaoui', phone: '0612345678', addressLine1: '12 rue X', city: 'Rabat', paymentMethod: 'cod' },
      items, subtotal: 90, shippingCost: 10, discount: 9999, total: 91,
    }),
  }));
  const created = fetch.mock.calls.find(([url]) => url.endsWith('/orders'));
  const lookups = fetch.mock.calls.filter(([url]) => url.includes('/products'));
  return { status: res.status, order: created && JSON.parse(String(created[1]?.body)), lookups: lookups.length };
}

const live = () => Response.json(CATALOGUE);

it('records the discount as a negative fee, in the create request', async () => {
  const { order } = await send([{ productId: '13', quantity: 2, unitPrice: 45 }], live);
  expect(order.fee_lines).toEqual([expect.objectContaining({ total: off(90), tax_status: 'none' })]);
  expect(order.line_items).toEqual([{ product_id: 13, quantity: 2 }]);
});

it('takes the percentage off all eligible items of an odd order', async () => {
  const { order } = await send([
    { productId: '13', quantity: 2, unitPrice: 45 }, { productId: '14', quantity: 1, unitPrice: 79 },
    { productId: '15', quantity: 1, unitPrice: 199 },
  ], live);
  expect(order.fee_lines[0].total).toBe(off(169));
});

it('uses WooCommerce prices, never the ones the browser sends', async () => {
  const { order } = await send([
    { productId: '13', quantity: 1, unitPrice: 4500 }, { productId: '14', quantity: 1, unitPrice: 7900 },
  ], live);
  expect(order.fee_lines[0].total).toBe(off(124));
});

it('gives nothing for one item or for products outside the offer', async () => {
  const single = await send([{ productId: '13', quantity: 1, unitPrice: 45 }], live);
  expect(single.order.fee_lines).toEqual([]);
  expect(single.lookups).toBe(0);
  const mixed = await send([
    { productId: '13', quantity: 1, unitPrice: 45 }, { productId: '15', quantity: 1, unitPrice: 199 },
  ], live);
  expect(mixed.order.fee_lines).toEqual([]);
});

it('does not create a full-price order when the prices cannot be read', async () => {
  const { status, order } = await send(
    [{ productId: '13', quantity: 2, unitPrice: 45 }], () => new Response('no', { status: 403 }));
  expect(status).toBe(500);
  expect(order).toBeUndefined();
});
