/**
 * GET /api/recommendations/[productId]
 * ─────────────────────────────────────────────────────────────────────────────
 * Server-side recommendation engine endpoint.
 *
 * Replaces the raw WooCommerce `related_ids` fetch on PDPs with
 * intelligence-scored results from the existing scoring + ecosystem + bundle
 * engines.
 *
 * Query params:
 *   limit  — max results (default 8, max 16)
 *   locale — 'fr' | 'ar'
 *   bundle — 'true' to include bundle suggestion (default true)
 *
 * Response:
 * {
 *   recommendations: ScoredProduct[],
 *   bundle: SmartBundle | null,
 *   ecosystem: { id, nameFr, nameAr } | null,
 * }
 *
 * Cache: s-maxage=300 (5 min ISR-aligned), stale-while-revalidate=600
 */

import { NextResponse } from 'next/server';
import {
  getProduct,
  getProducts,
  getRelatedProducts,
} from '@/lib/woocommerce.server';
import { scoreProducts }      from '@/lib/commerce/recommendations/scoring';
import { getEcosystemProducts, getBrandEcosystem } from '@/lib/commerce/recommendations/ecosystem';
import { buildBundle }        from '@/lib/commerce/recommendations/bundles';
import { getEntityGraphJsonLd, inferDeviceFromProduct, getDeviceEcosystem } from '@/lib/knowledge';
import type { UserSignals }   from '@/lib/commerce/types';

void getEntityGraphJsonLd;

export const runtime = 'nodejs';

// ── Neutral signals (no user session on server) ────────────────────────────

const NEUTRAL_SIGNALS: UserSignals = {
  viewedProductIds:  [],
  viewedCategoryIds: [],
  viewedBrands:      [],
  cartProductIds:    [],
  cartCategoryIds:   [],
  cartBrands:        [],
  sessionStart:      Date.now(),
};

export async function GET(
  request: Request,
  { params }: { params: Promise<{ productId: string }> },
) {
  const { productId } = await params;
  const { searchParams } = new URL(request.url);
  const limit     = Math.min(parseInt(searchParams.get('limit') ?? '8', 10), 16);
  const withBundle = searchParams.get('bundle') !== 'false';

  // ── 1. Fetch anchor product ────────────────────────────────────────────────
  const anchor = await getProduct(productId).catch(() => null);
  if (!anchor) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }

  // ── 2. Fetch candidate pool ────────────────────────────────────────────────
  // Strategy: same category + brand + related_ids (deduplicated)
  const [categoryPool, brandPool, relatedPool] = await Promise.allSettled([
    anchor.categoryId
      ? getProducts({ category: anchor.categoryId, per_page: 20, status: 'publish' })
      : Promise.resolve([]),
    anchor.brand
      ? getProducts({ tag: anchor.brand, per_page: 20, status: 'publish' })
      : Promise.resolve([]),
    getRelatedProducts(anchor.id, 12),
  ]);

  const poolIds = new Set<string>();
  const pool: typeof relatedPool extends PromiseFulfilledResult<infer T> ? T : never[] = [];
  void pool;

  const allProducts: Awaited<ReturnType<typeof getProducts>> = [];
  for (const result of [categoryPool, brandPool, relatedPool]) {
    if (result.status === 'fulfilled') {
      for (const p of result.value) {
        if (!poolIds.has(p.id) && p.id !== anchor.id) {
          poolIds.add(p.id);
          allProducts.push(p);
        }
      }
    }
  }

  // ── 3. Build enriched user signals from anchor ─────────────────────────────
  const signals: UserSignals = {
    ...NEUTRAL_SIGNALS,
    viewedProductIds:  [anchor.id],
    viewedCategoryIds: anchor.categoryId ? [anchor.categoryId] : [],
    viewedBrands:      anchor.brand      ? [anchor.brand]      : [],
  };

  // ── 4. Score pool ──────────────────────────────────────────────────────────
  const scored = scoreProducts(allProducts, signals, { exclude: [], trendingIds: [] }).slice(0, limit);

  // ── 5. Ecosystem products (via entity graph) ───────────────────────────────
  const ecosystemProducts = getEcosystemProducts(anchor, allProducts, 4);
  const brandEco          = anchor.brand ? getBrandEcosystem(anchor, allProducts) : [];

  // Merge ecosystem into scored (dedup, mark them)
  const scoredIds = new Set(scored.map(s => s.product.id));
  for (const ep of [...ecosystemProducts, ...brandEco]) {
    if (!scoredIds.has(ep.id) && scored.length < limit) {
      scored.push({ product: ep, score: 30, reasons: ['ecosystem_match'] });
      scoredIds.add(ep.id);
    }
  }

  // ── 6. Bundle (optional) ───────────────────────────────────────────────────
  const bundle = withBundle ? buildBundle(anchor, allProducts, 3) : null;

  // ── 7. Entity-level ecosystem metadata ────────────────────────────────────
  const deviceEntity = inferDeviceFromProduct(
    anchor.name.fr,
    anchor.brand?.toLowerCase(),
  );
  const ecosystem = deviceEntity
    ? getDeviceEcosystem(deviceEntity.id) ?? null
    : null;

  return NextResponse.json(
    {
      recommendations: scored,
      bundle,
      ecosystem: ecosystem
        ? { id: ecosystem.id, nameFr: ecosystem.nameFr, nameAr: ecosystem.nameAr }
        : null,
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    },
  );
}
