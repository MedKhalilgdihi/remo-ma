/**
 * POST /api/reviews/check  { order, phone } | { order, key }
 *
 * Which products of this order can be reviewed. The WordPress plugin decides:
 * the order must belong to the visitor (phone, or key of the personal link)
 * and be delivered. The order number and phone travel in the body, never in
 * the URL (logs, analytics).
 */

import { NextResponse, type NextRequest } from 'next/server';
import { parseIdentity } from '@/lib/reviews/reviews';
import { callReviewsPlugin, reviewErrorResponse, tooManyAttempts } from '@/lib/reviews/wordpress.server';
import { mediaUrl } from '@/lib/woocommerce.server';
import type { ReviewCheckResponse } from '@/lib/reviews/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface PluginCheck {
  order:      number;
  first_name: string;
  items: Array<{ product: number; slug: string; name: string; name_ar: string; image: string; reviewed: boolean }>;
}

export async function POST(req: NextRequest) {
  if (tooManyAttempts(req)) return reviewErrorResponse('too_many');

  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  const identity = body && parseIdentity(body);
  if (!identity) return reviewErrorResponse('invalid');

  const result = await callReviewsPlugin<PluginCheck>('/reviews/check', { ...identity }, 12_000);
  if (!result.ok) return reviewErrorResponse(result.error);

  const { data } = result;
  return NextResponse.json<ReviewCheckResponse>({
    order:     data.order,
    firstName: data.first_name,
    items: data.items.map(i => ({
      product:  i.product,
      slug:     i.slug,
      name:     { fr: i.name, ar: i.name_ar || i.name },
      image:    mediaUrl(i.image),
      reviewed: i.reviewed,
    })),
  });
}
