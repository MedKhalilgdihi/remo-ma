/**
 * WooCommerce server transformers — unit tests
 */

import { describe, it, expect } from 'vitest';
import { transformProduct, transformCategory } from '../woocommerce.server';
import type { WCProduct, WCCategory } from '@/types/woocommerce';

// ── Fixtures ──

const baseWCProduct: WCProduct = {
  id: 42,
  name: 'Coque iPhone 16 Pro Max',
  slug: 'coque-iphone-16-pro-max',
  permalink: 'https://remo.ma/produit/coque-iphone-16-pro-max',
  type: 'simple',
  status: 'publish',
  featured: true,
  description: '<p>Protection premium</p><script>alert("xss")</script>',
  short_description: '<div class="elementor"><strong>Résistante</strong></div>',
  sku: 'CQ-IP16PM-001',
  price: '149',
  regular_price: '199',
  sale_price: '149',
  on_sale: true,
  purchasable: true,
  total_sales: 85,
  stock_status: 'instock',
  stock_quantity: 12,
  manage_stock: true,
  weight: '0.05',
  images: [
    { id: 1, src: 'https://remo.ma/wp-content/uploads/coque.jpg', name: 'coque', alt: 'Coque iPhone' },
  ],
  categories: [{ id: 10, name: 'Coques &amp; Protection', slug: 'coques' }],
  tags: [{ id: 5, name: 'iphone', slug: 'iphone' }],
  attributes: [],
  variations: [],
  average_rating: '4.5',
  rating_count: 23,
  related_ids: [43, 44],
  upsell_ids: [],
  cross_sell_ids: [],
  date_created: new Date().toISOString(),
  date_modified: new Date().toISOString(),
  meta_data: [{ id: 1, key: '_brand', value: 'Apple' }],
};

const baseWCCategory: WCCategory = {
  id: 10,
  name: 'Coques &amp; Protection',
  slug: 'coques',
  parent: 0,
  description: '<p>Protégez votre smartphone</p>',
  display: 'default',
  image: { id: 1, src: 'https://remo.ma/wp-content/uploads/cat.jpg', name: 'cat', alt: 'Coques' },
  menu_order: 2,
  count: 45,
};

// ── Tests ──

describe('transformProduct', () => {
  it('parses price and originalPrice correctly', () => {
    const product = transformProduct(baseWCProduct);
    expect(product.price).toBe(149);
    expect(product.originalPrice).toBe(199);
    expect(product.currency).toBe('MAD');
  });

  it('decodes HTML entities in names', () => {
    const product = transformProduct(baseWCProduct);
    expect(product.category?.name.fr).toBe('Coques & Protection');
    expect(product.category?.name.fr).not.toContain('&amp;');
  });

  it('strips script tags from description (XSS)', () => {
    const product = transformProduct(baseWCProduct);
    expect(product.description.fr).not.toContain('<script>');
    expect(product.description.fr).not.toContain('alert');
    expect(product.description.fr).toContain('Protection premium');
  });

  it('strips Elementor wrapper but keeps inline tags', () => {
    const product = transformProduct(baseWCProduct);
    const sd = product.shortDescription?.fr ?? '';
    expect(sd).not.toContain('elementor');
    expect(sd).toContain('<strong>');
  });

  it('handles missing images gracefully', () => {
    const noImages = { ...baseWCProduct, images: [] };
    const product = transformProduct(noImages);
    expect(product.images).toEqual([]);
  });

  it('handles missing categories gracefully', () => {
    const noCat = { ...baseWCProduct, categories: [] };
    const product = transformProduct(noCat);
    expect(product.category).toBeUndefined();
    expect(product.categoryId).toBe('');
  });

  it('detects best seller from total_sales', () => {
    const product = transformProduct(baseWCProduct);
    expect(product.isBestSeller).toBe(true); // total_sales=85 > 50
  });

  it('extracts brand from meta_data', () => {
    const product = transformProduct(baseWCProduct);
    expect(product.brand).toBe('Apple');
  });

  it('maps stock status correctly', () => {
    const product = transformProduct(baseWCProduct);
    expect(product.status).toBe('active');
    expect(product.stock).toBe(12);

    const oos = transformProduct({ ...baseWCProduct, stock_status: 'outofstock', stock_quantity: 0 });
    expect(oos.status).toBe('out_of_stock');
  });
});

describe('transformCategory', () => {
  it('decodes HTML entities', () => {
    const cat = transformCategory(baseWCCategory);
    expect(cat.name.fr).toBe('Coques & Protection');
  });

  it('maps parent ID correctly', () => {
    const cat = transformCategory(baseWCCategory);
    expect(cat.parentId).toBeUndefined(); // parent=0 → no parent

    const child = transformCategory({ ...baseWCCategory, parent: 5 });
    expect(child.parentId).toBe('5');
  });

  it('preserves product count and sort order', () => {
    const cat = transformCategory(baseWCCategory);
    expect(cat.productCount).toBe(45);
    expect(cat.sortOrder).toBe(2);
  });
});
