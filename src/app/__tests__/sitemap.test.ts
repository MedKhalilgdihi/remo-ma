import { beforeEach, describe, expect, it, vi } from 'vitest';

const wc = vi.hoisted(() => ({ getProducts: vi.fn(), getCategories: vi.fn() }));
const flags = vi.hoisted(() => ({ IS_BUILD_PHASE: false }));
vi.mock('@/lib/woocommerce.server', () => wc);
vi.mock('@/lib/build-flags', () => flags);

import sitemap from '../sitemap';

const product = {
  id: '1', slug: 'coque-x', name: { fr: 'Coque Samsung Galaxy A16', ar: '' },
  price: 45, status: 'published', images: [], updatedAt: '2026-12-20T10:00:00Z',
};
const category = { id: '7', slug: 'coques-samsung', productCount: 12 };

describe('sitemap.xml when WooCommerce does not answer', () => {
  beforeEach(() => {
    flags.IS_BUILD_PHASE = false;
    wc.getProducts.mockReset().mockResolvedValue([product]);
    wc.getCategories.mockReset().mockResolvedValue([category]);
  });

  it('lists products and categories in both languages', async () => {
    const urls = (await sitemap()).map(e => e.url);
    expect(urls).toContain('https://remo.ma/fr/product/coque-x');
    expect(urls).toContain('https://remo.ma/ar/product/coque-x');
    expect(urls).toContain('https://remo.ma/ar/category/coques-samsung');
  });

  // The shop passed 1,000 products on 25/12/2026 and the oldest ones left the file
  it('lists every product, beyond 1,000', async () => {
    wc.getProducts.mockImplementation(async ({ page, per_page }: { page: number; per_page: number }) =>
      Array.from({ length: 1_027 }, (_, i) => ({ ...product, id: String(i), slug: `coque-${i}` }))
        .slice((page - 1) * per_page, page * per_page));
    const urls = (await sitemap()).map(e => e.url);
    expect(urls.filter(u => u.includes('/fr/product/'))).toHaveLength(1_027);
  });

  // Throwing keeps the last complete file online (ISR)
  it('throws on the live site instead of publishing a file without products', async () => {
    wc.getProducts.mockRejectedValue(new Error('timeout'));
    await expect(sitemap()).rejects.toThrow('timeout');
  });

  it('throws on the live site when the categories are missing', async () => {
    wc.getCategories.mockRejectedValue(new Error('timeout'));
    await expect(sitemap()).rejects.toThrow('timeout');
  });

  it('does not fail the build', async () => {
    flags.IS_BUILD_PHASE = true;
    wc.getProducts.mockRejectedValue(new Error('timeout'));
    wc.getCategories.mockRejectedValue(new Error('timeout'));
    const urls = (await sitemap()).map(e => e.url);
    expect(urls).toContain('https://remo.ma/fr');
    expect(urls.some(u => u.includes('/product/'))).toBe(false);
  });
});
