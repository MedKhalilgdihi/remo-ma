import { describe, expect, it } from 'vitest';
import {
  buildReviewSchema, parseIdentity, reviewErrorFrom, reviewText, summarizeReviews,
  toProductReviews, verifiedRating, type WCReviewRow,
} from '../reviews';
import { transformProduct } from '@/lib/woocommerce.server';
import type { WCProduct } from '@/types/woocommerce';

const row = (over: Partial<WCReviewRow> = {}): WCReviewRow => ({
  id: 7,
  date_created: '2026-12-20T10:11:12',
  review: '<p>Tr&egrave;s bien<br />\nمزيان &amp; سريع</p>\n',
  rating: 5,
  reviewer: 'Salma',
  remo: { delivered: true, lang: 'ar', photos: [{ url: 'https://remo.ma/a.jpg', width: 800, height: 600 }] },
  ...over,
});

describe('toProductReviews', () => {
  it('drops every review without a delivered order', () => {
    expect(toProductReviews([row({ remo: undefined })])).toEqual([]);
    expect(toProductReviews([row({ remo: { delivered: false } })])).toEqual([]);
    // WooCommerce's own flag (order paid, maybe not delivered) is not a proof
    expect(toProductReviews([{ ...row({ remo: undefined }), verified: true } as WCReviewRow])).toEqual([]);
  });

  it('keeps low ratings and ratings without text', () => {
    const list = toProductReviews([row({ id: 1, rating: 1, review: '' }), row({ id: 2, rating: 3 })]);
    expect(list.map(r => r.rating)).toEqual([1, 3]);
    expect(list[0].body).toBe('');
  });

  it('gives plain text and photos on the API host', () => {
    const [r] = toProductReviews([row()], url => url.replace('remo.ma', 'api.remo.ma'));
    expect(r.body).toBe('Tr&egrave;s bien\nمزيان & سريع');
    expect(r.photos).toEqual([{ url: 'https://api.remo.ma/a.jpg', width: 800, height: 600 }]);
    expect(r).toMatchObject({ id: '7', date: '2026-12-20', lang: 'ar', authorName: 'Salma' });
  });

  it('never returns markup', () => {
    expect(reviewText('<p>a</p><img src=x onerror=alert(1)>b &#8217; &lt;i&gt;')).toBe('a\nb ’ <i>');
  });
});

describe('rating', () => {
  it('averages the reviews shown', () => {
    const reviews = toProductReviews([row({ id: 1, rating: 5 }), row({ id: 2, rating: 4 }), row({ id: 3, rating: 1 })]);
    expect(summarizeReviews(reviews)).toEqual({ average: 3.3, count: 3, stars: [1, 1, 0, 0, 1] });
    expect(summarizeReviews([])).toBeNull();
  });

  it('reads the plugin meta and ignores the WooCommerce average', () => {
    expect(verifiedRating([{ key: 'remo_verified_rating', value: { average: 4.67, count: 3 } }])).toEqual({ rating: 4.7, reviewCount: 3 });
    expect(verifiedRating([{ key: 'remo_verified_rating', value: 'x' }])).toEqual({});
    expect(verifiedRating(undefined)).toEqual({});
    const product = transformProduct({
      id: 1, name: 'Coque', slug: 'coque', status: 'publish', description: '', short_description: '', sku: '',
      price: '45', regular_price: '45', images: [], categories: [], tags: [], attributes: [], meta_data: [],
      date_created: '2026-01-01', date_modified: '2026-01-01', average_rating: '5.00', rating_count: 12,
    } as unknown as WCProduct);
    expect(product.rating).toBeUndefined();
    expect(product.reviewCount).toBeUndefined();
  });

  it('marks up the same figures, and nothing without reviews', () => {
    const reviews = toProductReviews([row(), row({ id: 8, rating: 2, review: '' })]);
    const schema  = buildReviewSchema(reviews, summarizeReviews(reviews));
    expect(schema.aggregateRating).toMatchObject({ ratingValue: '3.5', reviewCount: 2 });
    expect(schema.review).toHaveLength(2);
    expect(schema.review?.[1]).not.toHaveProperty('reviewBody');
    expect(buildReviewSchema([], null)).toEqual({});
  });
});

describe('form input', () => {
  it('accepts order + phone or order + link key', () => {
    expect(parseIdentity({ order: '#1042', phone: '06 12 34 56 78' })).toEqual({ order: 1042, phone: '06 12 34 56 78', key: '' });
    expect(parseIdentity({ order: 1042, key: 'a'.repeat(24) })).toEqual({ order: 1042, phone: '', key: 'a'.repeat(24) });
  });

  it('refuses the rest', () => {
    expect(parseIdentity({ order: '1042' })).toBeNull();
    expect(parseIdentity({ order: '1042', phone: '0612' })).toBeNull();
    expect(parseIdentity({ order: 'abc', phone: '0612345678' })).toBeNull();
    expect(parseIdentity({ order: '1042', key: '../x' })).toBeNull();
  });

  it('never shows a plugin failure as the customer’s mistake', () => {
    expect(reviewErrorFrom('remo_not_delivered')).toBe('not_delivered');
    expect(reviewErrorFrom('rest_no_route')).toBe('unavailable');
    expect(reviewErrorFrom(undefined)).toBe('unavailable');
  });
});
