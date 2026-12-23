/**
 * "WooCommerce says it does not exist" and "WooCommerce did not answer" must
 * stay different: only the first one may become a 404 page.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

function answer(status: number, body: unknown) {
  return vi.fn(async () => new Response(JSON.stringify(body), { status }));
}

async function load() {
  vi.resetModules();
  vi.stubEnv('WC_API_URL', 'https://api.example.test/wp-json/wc/v3');
  return import('../woocommerce.server');
}

/** Resolves with the result or the error, skipping the pauses between retries. */
async function settle<T>(call: Promise<T>): Promise<T | Error> {
  const outcome = call.catch((err: Error) => err);
  await vi.runAllTimersAsync();
  return outcome;
}

describe('looking up one product or category', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('is null for an unknown slug', async () => {
    vi.stubGlobal('fetch', answer(200, []));
    const { getProduct, getCategoryBySlug } = await load();
    expect(await settle(getProduct('inconnu'))).toBeNull();
    expect(await settle(getCategoryBySlug('inconnue'))).toBeNull();
  });

  it('is null for an unknown product ID (WooCommerce 404)', async () => {
    const fetch = answer(404, { code: 'woocommerce_rest_product_invalid_id' });
    vi.stubGlobal('fetch', fetch);
    const { getProduct } = await load();
    expect(await settle(getProduct(999999))).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1);   // a clear answer is not asked again
  });

  it.each([429, 500, 503, 403])('throws when WooCommerce answers %i', async status => {
    vi.stubGlobal('fetch', answer(status, {}));
    const { getProduct, getCategoryBySlug } = await load();
    expect(await settle(getProduct('coque-x'))).toMatchObject({ status });
    expect(await settle(getCategoryBySlug('coques-x'))).toMatchObject({ status });
  });

  it('throws when WooCommerce is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('fetch failed'); }));
    const { getProduct } = await load();
    expect(await settle(getProduct('coque-x'))).toMatchObject({ message: 'fetch failed' });
  });
});
