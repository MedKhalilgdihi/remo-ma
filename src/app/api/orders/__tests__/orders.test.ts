/** What /api/orders sends to WooCommerce. */

import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

let POST: typeof import('../route').POST;
beforeAll(async () => {
  vi.stubEnv('WC_API_URL', 'https://api.example.com/wp-json/wc/v3');
  vi.stubEnv('WC_CONSUMER_KEY', 'ck');
  vi.stubEnv('WC_CONSUMER_SECRET', 'cs');
  ({ POST } = await import('../route'));
});
afterEach(() => vi.unstubAllGlobals());

async function orderSent(form: Record<string, string>) {
  const fetch = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(
    async () => Response.json({ id: 7, number: '7', total: '129.00' }, { status: 201 }));
  vi.stubGlobal('fetch', fetch);
  const res = await POST(new NextRequest('https://example.com/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      formData: { fullName: 'Sara Alaoui', phone: '0612345678', addressLine1: '12 rue X', city: 'Rabat', paymentMethod: 'cod', ...form },
      items: [{ productId: '13', quantity: 1, unitPrice: 100 }],
      subtotal: 100, shippingCost: 0, discount: 0, total: 129,
    }),
  }));
  expect(res.status).toBe(200);
  return JSON.parse(String(fetch.mock.calls[0][1].body));
}

it('leaves out an empty e-mail: WooCommerce refuses the order otherwise', async () => {
  expect((await orderSent({})).billing).not.toHaveProperty('email');
  expect((await orderSent({ email: ' ' })).billing).not.toHaveProperty('email');
  expect((await orderSent({ email: 'sara@example.com' })).billing.email).toBe('sara@example.com');
});

it('creates cash-on-delivery orders as processing and unpaid', async () => {
  expect(await orderSent({})).toMatchObject({ payment_method: 'cod', status: 'processing', set_paid: false });
});
