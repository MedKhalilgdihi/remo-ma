/**
 * SEO Schema builders — unit tests
 */

import { describe, it, expect } from 'vitest';
import {
  buildProductSchema,
  buildBreadcrumbSchema,
  buildFAQSchema,
  buildOrganizationSchema,
  buildLocalBusinessSchema,
  buildWebSiteSchema,
  buildProductOffersGraph,
  PRODUCT_OFFERS_LIST_MAX,
} from '../schemas';
import type { Product } from '@/types';

describe('buildProductSchema', () => {
  const baseInput = {
    name: 'Coque iPhone 16',
    description: 'Protection premium pour iPhone 16',
    images: ['https://remo.ma/img/coque.jpg'],
    sku: 'CQ-IP16-001',
    brand: 'Apple',
    price: 149,
    originalPrice: 199,
    availability: 'InStock' as const,
    url: 'https://remo.ma/fr/product/coque-iphone-16',
    rating: 4.5,
    reviewCount: 12,
    category: 'Coques',
  };

  it('produces valid JSON-LD structure', () => {
    const schema = buildProductSchema(baseInput);
    expect(schema['@context']).toBe('https://schema.org');
    expect(schema['@type']).toBe('Product');
    expect(schema['name']).toBe('Coque iPhone 16');
    expect(schema['sku']).toBe('CQ-IP16-001');
  });

  it('includes offer with correct price', () => {
    const schema = buildProductSchema(baseInput);
    const offers = schema['offers'] as Record<string, unknown>;
    expect(offers['@type']).toBe('Offer');
    expect(offers['price']).toBe('149.00');
    expect(offers['priceCurrency']).toBe('MAD');
  });

  it('includes shipping details for Morocco', () => {
    const schema = buildProductSchema(baseInput);
    const offers = schema['offers'] as Record<string, unknown>;
    const shipping = offers['shippingDetails'] as Record<string, unknown>;
    expect(shipping).toBeDefined();
    const dest = shipping['shippingDestination'] as Record<string, unknown>;
    expect(dest['addressCountry']).toBe('MA');
  });

  it('includes return policy of 7 days', () => {
    const schema = buildProductSchema(baseInput);
    const offers = schema['offers'] as Record<string, unknown>;
    const returnPolicy = offers['hasMerchantReturnPolicy'] as Record<string, unknown>;
    expect(returnPolicy['merchantReturnDays']).toBe(7);
  });

  it('includes aggregateRating when review data exists', () => {
    const schema = buildProductSchema(baseInput);
    const rating = schema['aggregateRating'] as Record<string, unknown>;
    expect(rating).toBeDefined();
    expect(rating['ratingValue']).toBe('4.5');
    expect(rating['reviewCount']).toBe(12);
  });

  it('omits aggregateRating when no reviews', () => {
    const schema = buildProductSchema({ ...baseInput, rating: undefined, reviewCount: 0 });
    expect(schema['aggregateRating']).toBeUndefined();
  });

  it('handles price=0 gracefully (variable products)', () => {
    const schema = buildProductSchema({ ...baseInput, price: 0 });
    const offers = schema['offers'] as Record<string, unknown>;
    expect(offers['price']).toBeUndefined(); // Should omit, not emit "0.00"
  });

  it('includes brand as Brand schema', () => {
    const schema = buildProductSchema(baseInput);
    const brand = schema['brand'] as Record<string, unknown>;
    expect(brand['@type']).toBe('Brand');
    expect(brand['name']).toBe('Apple');
  });

  it('omits brand when not provided', () => {
    const schema = buildProductSchema({ ...baseInput, brand: undefined });
    expect(schema['brand']).toBeUndefined();
  });
});

describe('buildBreadcrumbSchema', () => {
  it('builds correct breadcrumb list', () => {
    const schema = buildBreadcrumbSchema([
      { name: 'Accueil', url: 'https://remo.ma/fr' },
      { name: 'Coques', url: 'https://remo.ma/fr/category/coques' },
      { name: 'Coque iPhone 16' },
    ]);
    expect(schema['@type']).toBe('BreadcrumbList');
    const items = schema['itemListElement'] as Array<Record<string, unknown>>;
    expect(items).toHaveLength(3);
    expect(items[0]['position']).toBe(1);
    expect(items[2]['item']).toBeUndefined(); // Last item has no URL
  });
});

describe('buildFAQSchema', () => {
  it('produces FAQPage with inLanguage', () => {
    const schema = buildFAQSchema(
      [{ question: 'Q?', answer: 'A.' }],
      'ar'
    );
    expect(schema['@type']).toBe('FAQPage');
    expect(schema['inLanguage']).toBe('ar');
  });

  it('defaults to French', () => {
    const schema = buildFAQSchema([{ question: 'Q?', answer: 'A.' }]);
    expect(schema['inLanguage']).toBe('fr');
  });
});

describe('Organization schema', () => {
  it('describes tech/mobile catalog (not fashion/sport)', () => {
    const schema = buildOrganizationSchema('fr');
    const knowsAbout = schema['knowsAbout'] as string[];
    // Every field the shop sells in, and nothing it does not (no phones)
    for (const word of ['coques', 'chargeurs', 'écouteurs', 'supports', 'gaming', 'PC', 'voiture']) {
      expect(knowsAbout.join(' ').toLowerCase()).toContain(word.toLowerCase());
    }
    expect(knowsAbout).not.toContain('Smartphones');
    expect(knowsAbout).not.toContain('Mode');
    expect(knowsAbout).not.toContain('Sport');
  });
});

describe('Organization @type', () => {
  it('names Organization itself (readers that skip subtypes) and keeps OnlineStore', () => {
    const type = buildOrganizationSchema('fr')['@type'];
    expect(type).toEqual(['Organization', 'OnlineStore']);
  });

  it('points contactPoint to the contact page', () => {
    const cp = (buildOrganizationSchema('ar')['contactPoint'] as Record<string, unknown>[])[0];
    expect(cp['url']).toBe('https://remo.ma/ar/contact');
  });
});

describe('buildProductOffersGraph (homepage prices)', () => {
  const make = (slug: string, price: number, status: Product['status'] = 'active'): Product => ({
    id: slug, slug, name: { fr: `Coque ${slug}`, ar: `غطاء ${slug}` }, description: { fr: '', ar: '' },
    price, currency: 'MAD', images: [{ id: 'i', url: `https://api.remo.ma/${slug}.webp`, position: 0 }],
    categoryId: 'c', sku: slug, stock: 1, status, createdAt: '', updatedAt: '',
  } as Product);

  it('returns null when no product has a price', () => {
    expect(buildProductOffersGraph([make('a', 0)], 'fr')).toBeNull();
    expect(buildProductOffersGraph([], 'fr')).toBeNull();
  });

  it('makes one top-level Product per product, each with an Offer in MAD', () => {
    const graph = buildProductOffersGraph([make('a', 45), make('b', 149.5, 'out_of_stock')], 'fr')!;
    expect(graph.products).toHaveLength(2);
    const [a, b] = graph.products as Record<string, Record<string, unknown>>[];
    expect(a['@type']).toBe('Product');
    expect(a['@id']).toBe('https://remo.ma/fr/product/a#product');
    expect(a['offers']).toMatchObject({ '@type': 'Offer', price: '45.00', priceCurrency: 'MAD', availability: 'https://schema.org/InStock' });
    expect(b['offers']).toMatchObject({ price: '149.50', availability: 'https://schema.org/OutOfStock' });
  });

  it('keeps the page order in an ItemList that references the Products by @id', () => {
    const graph = buildProductOffersGraph([make('a', 45), make('b', 99)], 'ar')!;
    const items = graph.list['itemListElement'] as Record<string, unknown>[];
    expect(graph.list['@type']).toBe('ItemList');
    expect(items.map(i => i['item'])).toEqual([
      { '@id': 'https://remo.ma/ar/product/a#product' },
      { '@id': 'https://remo.ma/ar/product/b#product' },
    ]);
  });

  it('drops duplicates and caps the list', () => {
    const many = Array.from({ length: PRODUCT_OFFERS_LIST_MAX + 5 }, (_, i) => make(`p${i}`, 10 + i));
    const graph = buildProductOffersGraph([make('p0', 10), ...many], 'fr')!;
    expect(graph.products).toHaveLength(PRODUCT_OFFERS_LIST_MAX);
    expect(new Set(graph.products.map(p => p['@id'])).size).toBe(PRODUCT_OFFERS_LIST_MAX);
  });
});

describe('LocalBusiness schema', () => {
  it('does NOT have fabricated aggregateRating', () => {
    const schema = buildLocalBusinessSchema('fr');
    expect(schema).not.toHaveProperty('aggregateRating');
  });
});

describe('WebSite schema', () => {
  it('includes SearchAction', () => {
    const schema = buildWebSiteSchema('fr');
    const action = schema['potentialAction'] as Record<string, unknown>;
    expect(action['@type']).toBe('SearchAction');
  });
  it('gives the spoken names of the store (voice search), in both locales', () => {
    expect(buildWebSiteSchema('fr')['alternateName']).toEqual(['ريمو.ما', 'Remo', 'ريمو']);
    expect(buildWebSiteSchema('ar')['alternateName']).toEqual(['Remo.ma', 'Remo', 'ريمو']);
    expect(buildOrganizationSchema('ar')['alternateName']).toEqual(['Remo.ma', 'Remo', 'ريمو']);
  });
});
