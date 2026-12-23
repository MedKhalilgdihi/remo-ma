/**
 * Verified reviews — pure functions (no network, unit tested).
 */

import type { ProductReview, ReviewErrorCode, ReviewSummary } from './types';

// ── WooCommerce → ProductReview ───────────────────────────────────────────────

/** Row of GET wc/v3/products/reviews; `remo` is added by our WordPress plugin */
export interface WCReviewRow {
  id:           number;
  date_created: string;
  review:       string;
  rating:       number;
  reviewer:     string;
  remo?: {
    delivered?: boolean;
    lang?:      string;
    photos?:    Array<{ url?: string; width?: number; height?: number }>;
  };
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  hellip: '…', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—',
};

/** Review HTML from WordPress (<p>, <br>, entities) → plain text with line breaks */
export function reviewText(html: string): string {
  return html
    .replace(/<br\s*\/?>\s*/gi, '\n')
    .replace(/<\/p>\s*/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&([a-z]+);/gi, (match, name: string) => NAMED_ENTITIES[name.toLowerCase()] ?? match)
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Keeps only reviews proven by a delivered order. Every star rating is kept:
 * hiding the low ones would make the average and the stars in Google false.
 */
export function toProductReviews(
  rows: WCReviewRow[],
  mediaUrl: (url: string) => string = url => url,
): ProductReview[] {
  return rows
    .filter(r => r.remo?.delivered === true && r.rating >= 1 && r.rating <= 5)
    .map(r => ({
      id:         String(r.id),
      authorName: reviewText(r.reviewer ?? ''),
      rating:     Math.round(r.rating),
      body:       reviewText(r.review ?? ''),
      date:       (r.date_created ?? '').split('T')[0],
      lang:       r.remo?.lang === 'ar' ? 'ar' : r.remo?.lang === 'fr' ? 'fr' : undefined,
      photos:     (r.remo?.photos ?? [])
        .filter((p): p is { url: string; width: number; height: number } => !!p.url && !!p.width && !!p.height)
        .map(p => ({ url: mediaUrl(p.url), width: p.width, height: p.height })),
    }));
}

export function summarizeReviews(reviews: ProductReview[]): ReviewSummary | null {
  if (reviews.length === 0) return null;
  const stars: ReviewSummary['stars'] = [0, 0, 0, 0, 0];
  for (const r of reviews) stars[5 - r.rating] += 1;
  const total = reviews.reduce((sum, r) => sum + r.rating, 0);
  return { average: Math.round((total / reviews.length) * 10) / 10, count: reviews.length, stars };
}

/**
 * Average stored on the product by the plugin (product meta
 * `remo_verified_rating`), for lists where the reviews are not loaded.
 */
export function verifiedRating(
  meta: Array<{ key: string; value: unknown }> | undefined,
): { rating?: number; reviewCount?: number } {
  const value = meta?.find(m => m.key === 'remo_verified_rating')?.value as
    { average?: unknown; count?: unknown } | undefined;
  const average = Number(value?.average);
  const count   = Number(value?.count);
  if (!(average >= 1 && average <= 5) || !(count >= 1)) return {};
  return { rating: Math.round(average * 10) / 10, reviewCount: Math.floor(count) };
}

// ── JSON-LD ───────────────────────────────────────────────────────────────────

/**
 * schema.org `review` + `aggregateRating` for the Product node, from the same
 * reviews the page shows (Google: the marked-up reviews must be visible).
 */
export function buildReviewSchema(reviews: ProductReview[], summary: ReviewSummary | null) {
  if (!summary) return {};
  return {
    aggregateRating: {
      '@type':     'AggregateRating',
      ratingValue: summary.average.toFixed(1),
      reviewCount: summary.count,
      bestRating:  '5',
      worstRating: '1',
    },
    review: reviews.slice(0, 10).filter(r => r.authorName).map(r => ({
      '@type':       'Review',
      author:        { '@type': 'Person', name: r.authorName },
      datePublished: r.date,
      reviewRating:  { '@type': 'Rating', ratingValue: String(r.rating), bestRating: '5', worstRating: '1' },
      ...(r.body ? { reviewBody: r.body } : {}),
      ...(r.lang ? { inLanguage: r.lang } : {}),
      ...(r.photos.length ? { image: r.photos.map(p => p.url) } : {}),
    })),
  };
}

// ── Form input ────────────────────────────────────────────────────────────────

export interface ReviewIdentity {
  order: number;
  phone: string;
  key:   string;
}

/** Order number + phone, or order number + key of the personal link */
export function parseIdentity(input: { order?: unknown; phone?: unknown; key?: unknown }): ReviewIdentity | null {
  const order = String(input.order ?? '').trim().replace(/^#/, '');
  const phone = String(input.phone ?? '').trim();
  const key   = String(input.key ?? '').trim();
  if (!/^\d{1,10}$/.test(order) || Number(order) < 1) return null;
  if (key) return /^[0-9a-f]{24}$/.test(key) ? { order: Number(order), phone: '', key } : null;
  if (phone.replace(/\D/g, '').length < 9 || phone.length > 30) return null;
  return { order: Number(order), phone, key: '' };
}

/** Error code of the WordPress plugin → what the form explains */
export function reviewErrorFrom(code: unknown): ReviewErrorCode {
  switch (code) {
    case 'remo_not_found':        return 'not_found';
    case 'remo_not_delivered':    return 'not_delivered';
    case 'remo_not_in_order':     return 'not_in_order';
    case 'remo_already_reviewed': return 'already_reviewed';
    case 'remo_too_many':         return 'too_many';
    case 'remo_photo_upload':
    case 'remo_photo_count':
    case 'remo_photo_size':
    case 'remo_photo_type':       return 'photo';
    case 'rest_invalid_param':
    case 'rest_missing_callback_param': return 'invalid';
    default:                      return 'unavailable';
  }
}

export const REVIEW_ERROR_STATUS: Record<ReviewErrorCode, number> = {
  invalid:          400,
  not_found:        404,
  not_delivered:    409,
  not_in_order:     403,
  already_reviewed: 409,
  photo:            422,
  too_many:         429,
  unavailable:      503,
};
