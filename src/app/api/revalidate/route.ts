/**
 * /api/revalidate — On-Demand ISR Revalidation
 *
 * Called by WooCommerce Webhooks when:
 *   - A product is created / updated / deleted
 *   - A category is created / updated
 *
 * Two modes:
 *   1. GET  ?secret=TOKEN&path=/product/slug   → revalidate a specific path
 *   2. POST (WooCommerce webhook body)         → revalidate from webhook data
 *
 * Security: requires REVALIDATION_SECRET env variable to match.
 */

import { NextRequest, NextResponse, after } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { submitToIndexNow, localizedUrls } from '@/lib/geo/indexnow';

const SECRET = process.env.REVALIDATION_SECRET ?? '';

// ── GET — manual revalidation (for testing) ────────────────────────────────
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const secret = searchParams.get('secret');
  const path   = searchParams.get('path');

  if (!SECRET || secret !== SECRET) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }

  try {
    if (path) {
      revalidatePath(path);
      revalidatePath(`/ar${path}`);
    } else {
      // Revalidate everything
      revalidatePath('/', 'layout');
    }

    return NextResponse.json({
      revalidated: true,
      path: path ?? '/',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      { error: 'Revalidation failed', detail: String(err) },
      { status: 500 }
    );
  }
}

// ── POST — WooCommerce Webhook ─────────────────────────────────────────────
export async function POST(req: NextRequest) {
  // WooCommerce sends the secret in header X-WC-Webhook-Secret
  const webhookSecret = req.headers.get('x-wc-webhook-secret') ?? '';
  const querySecret   = new URL(req.url).searchParams.get('secret') ?? '';

  if (!SECRET || (webhookSecret !== SECRET && querySecret !== SECRET)) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }

  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    // Empty body or non-JSON — still revalidate homepage
  }

  const topic   = req.headers.get('x-wc-webhook-topic') ?? '';   // e.g. "product.created"
  const slug    = (body.slug as string) ?? '';
  const catSlug = ((body as Record<string, unknown>)?.categories as Array<{ slug: string }>)?.[0]?.slug ?? '';

  try {
    // ── Tag-based invalidation (precise, hits unstable_cache) ────────────────
    // Always bust the products tag — any product change affects lists
    revalidateTag('products');

    // Bust flash-deals tag on sale/price events
    if (topic.includes('product') && (topic.includes('update') || topic.includes('created'))) {
      revalidateTag('flash-deals');
    }

    // Bust specific product tag for targeted PDP cache invalidation
    if (slug) {
      revalidateTag(`product-${slug}`);
    }

    // Bust category tags on category events
    if (topic.startsWith('product_category') || catSlug) {
      revalidateTag('categories');
      if (catSlug) revalidateTag(`category-${catSlug}`);
    }

    // ── Path-based invalidation (hits page RSC cache) ─────────────────────
    revalidatePath('/', 'layout');
    revalidatePath('/deals');
    revalidatePath('/ar/deals');

    if (slug) {
      revalidatePath(`/product/${slug}`);
      revalidatePath(`/ar/product/${slug}`);
    }

    if (catSlug) {
      revalidatePath(`/category/${catSlug}`);
      revalidatePath(`/ar/category/${catSlug}`);
    }

    if (topic.startsWith('product_category')) {
      revalidatePath('/category/[slug]', 'page');
    }

    // ── GEO: IndexNow ping (Bing → Copilot, Yandex, Seznam, Naver) ──────────
    // Runs after the response is sent (built-in key unless INDEXNOW_KEY is set).
    const changedUrls = [
      ...(slug    ? localizedUrls(`/product/${slug}`)     : []),
      ...(catSlug ? localizedUrls(`/category/${catSlug}`) : []),
    ];
    if (changedUrls.length) {
      after(async () => {
        const result = await submitToIndexNow(changedUrls);
        console.log(`[indexnow] ${changedUrls.length} url(s) →`, result);
      });
    }

    console.log(`[revalidate] topic=${topic} slug=${slug} catSlug=${catSlug} tags=products,${slug ? 'product-'+slug : ''}`)

    return NextResponse.json({
      revalidated: true,
      topic,
      slug,
      catSlug,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      { error: 'Revalidation failed', detail: String(err) },
      { status: 500 }
    );
  }
}
