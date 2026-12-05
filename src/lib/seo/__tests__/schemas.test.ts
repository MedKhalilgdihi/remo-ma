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
} from '../schemas';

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
    expect(knowsAbout).toContain('Smartphones');
    expect(knowsAbout).not.toContain('Mode');
    expect(knowsAbout).not.toContain('Sport');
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
});
