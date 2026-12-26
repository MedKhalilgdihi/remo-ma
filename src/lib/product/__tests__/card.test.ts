import { describe, expect, it } from 'vitest';
import { toCardProduct } from '../card';
import type { Product } from '@/types';

const product: Product = {
  id: '1', slug: 'coque', name: { fr: 'Coque', ar: 'غطاء' },
  description: { fr: '<p>Longue description</p>', ar: '' },
  price: 45, originalPrice: undefined, currency: 'MAD',
  images: Array.from({ length: 9 }, (_, i) => ({ id: String(i), url: `https://api.remo.ma/${i}.jpg`, position: i })),
  categoryId: '10', sku: 'A1', stock: 0, status: 'active',
  tags: [], isFeatured: false, isNew: true, salesCount: 0, rating: undefined,
  createdAt: '2026-05-01', updatedAt: '2026-12-01',
};

describe('toCardProduct', () => {
  const card = toCardProduct(product);

  it('keeps what cards, cart and filters read', () => {
    expect(card).toMatchObject({ id: '1', slug: 'coque', price: 45, sku: 'A1', categoryId: '10', stock: 0, isNew: true, salesCount: 0 });
    expect(card.images).toHaveLength(6);
  });

  it('leaves out what only makes the page heavier', () => {
    for (const key of ['originalPrice', 'rating', 'tags', 'isFeatured']) expect(card).not.toHaveProperty(key);
    expect(JSON.stringify(card)).not.toContain('Longue description');
  });
});
