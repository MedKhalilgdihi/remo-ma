/** The "2nd item" offer on the order /api/orders sends to WooCommerce. */

import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const CATALOGUE = [
  { id: 13, price: '45' },  // case
  { id: 14, price: '79' },  // cover
  { id: 15, price: '199' }, // charger
  { id: 16, price: '29' },  // screen protector, under the 39 DH limit
];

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
  expect(order.fee_lines).toEqual([{ name: 'Offre : -20 % dès 2 articles', total: '-18.00', tax_status: 'none' }]);
  expect(order.line_items).toEqual([{ product_id: 13, quantity: 2 }]);
});

it('covers every department, for odd orders too', async () => {
  const { order } = await send([
    { productId: '13', quantity: 1, unitPrice: 45 }, { productId: '14', quantity: 1, unitPrice: 79 },
    { productId: '15', quantity: 1, unitPrice: 199 },
  ], live);
  expect(order.fee_lines[0].total).toBe('-64.60'); // 20 % of 323
});

it('takes 10 % off an item under 39 DH, 20 % off the others', async () => {
  const { order } = await send([
    { productId: '13', quantity: 1, unitPrice: 45 }, { productId: '16', quantity: 1, unitPrice: 29 },
  ], live);
  expect(order.fee_lines[0]).toMatchObject({ name: 'Offre : -20 % et -10 % dès 2 articles', total: '-11.90' });
});

it('uses WooCommerce prices, never the ones the browser sends', async () => {
  const { order } = await send([
    { productId: '13', quantity: 1, unitPrice: 4500 }, { productId: '16', quantity: 1, unitPrice: 2900 },
  ], live);
  expect(order.fee_lines[0].total).toBe('-11.90');
});

it('gives nothing for one item', async () => {
  const { order, lookups } = await send([{ productId: '13', quantity: 1, unitPrice: 45 }], live);
  expect(order.fee_lines).toEqual([]);
  expect(lookups).toBe(0);
});

it('does not create a full-price order when the prices cannot be read', async () => {
  const { status, order } = await send(
    [{ productId: '13', quantity: 2, unitPrice: 45 }], () => new Response('no', { status: 403 }));
  expect(status).toBe(500);
  expect(order).toBeUndefined();
});
