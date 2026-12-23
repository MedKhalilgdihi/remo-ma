/**
 * POST /api/reviews  (multipart/form-data)
 *   order + phone | key, product, rating, text, name, lang, photos[] (≤ 4)
 *
 * Passes a review to the WordPress plugin, which checks the order, the
 * delivery and the product again, and saves it as "en attente". Nothing is
 * published before the shop approves it.
 */

import { NextResponse, type NextRequest } from 'next/server';
import { parseIdentity } from '@/lib/reviews/reviews';
import { callReviewsPlugin, reviewErrorResponse, tooManyAttempts } from '@/lib/reviews/wordpress.server';
import { REVIEW_LIMITS } from '@/lib/reviews/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const PHOTO_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BODY    = REVIEW_LIMITS.photos * REVIEW_LIMITS.photoBytes + 64 * 1024;

export async function POST(req: NextRequest) {
  if (tooManyAttempts(req)) return reviewErrorResponse('too_many');
  // Refuse before reading: the whole body is held in memory
  const length = Number(req.headers.get('content-length'));
  if (!(length > 0) || length > MAX_BODY) return reviewErrorResponse('photo');

  const form = await req.formData().catch(() => null);
  if (!form) return reviewErrorResponse('invalid');

  const identity = parseIdentity({ order: form.get('order'), phone: form.get('phone') ?? '', key: form.get('key') ?? '' });
  const product  = Number(form.get('product'));
  const rating   = Number(form.get('rating'));
  if (!identity || !Number.isInteger(product) || product < 1 || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return reviewErrorResponse('invalid');
  }

  const photos = form.getAll('photos').filter((f): f is File => f instanceof File && f.size > 0);
  if (
    photos.length > REVIEW_LIMITS.photos
    || photos.some(f => f.size > REVIEW_LIMITS.photoBytes || !PHOTO_TYPES.has(f.type))
  ) {
    return reviewErrorResponse('photo');
  }

  const out = new FormData();
  out.set('order',   String(identity.order));
  out.set('phone',   identity.phone);
  out.set('key',     identity.key);
  out.set('product', String(product));
  out.set('rating',  String(rating));
  out.set('text',    String(form.get('text') ?? '').slice(0, REVIEW_LIMITS.text));
  out.set('name',    String(form.get('name') ?? '').slice(0, REVIEW_LIMITS.name));
  out.set('lang',    form.get('lang') === 'ar' ? 'ar' : 'fr');
  photos.forEach((photo, i) => out.append('photos[]', photo, `photo-${i + 1}.jpg`));

  const result = await callReviewsPlugin<{ saved: boolean }>('/reviews', out, 45_000);
  if (!result.ok) return reviewErrorResponse(result.error);
  return NextResponse.json({ saved: true }, { status: 201 });
}
