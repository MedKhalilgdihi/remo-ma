import { NextRequest } from 'next/server';
import { searchProducts, getTopLevelCategories } from '@/lib/woocommerce.server';
import type { SearchResults } from '@/lib/search/useSearchState';
import { resolveCompatibilitySearch } from '@/lib/compatibility';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const q      = searchParams.get('q') ?? '';
  const locale = searchParams.get('locale') ?? 'fr';
  const limit  = Math.min(parseInt(searchParams.get('limit') ?? '6', 10), 12);

  if (q.length < 2) {
    return Response.json({ products: [], categories: [] } satisfies SearchResults);
  }

  const isAr = locale === 'ar';
  const qLow = q.toLowerCase();

  const [rawProducts, allCategories] = await Promise.all([
    searchProducts(q, { per_page: limit }).catch(() => []),
    getTopLevelCategories(24).catch(() => []),
  ]);

  // Filter categories by name match
  const matchedCats = allCategories
    .filter(c =>
      (c.name.fr ?? '').toLowerCase().includes(qLow) ||
      (c.name.ar ?? '').includes(q)
    )
    .slice(0, 3);

  const products = rawProducts.slice(0, limit).map(p => ({
    id:           p.id,
    slug:         p.slug,
    nameFr:       p.name.fr,
    nameAr:       p.name.ar,
    price:        p.price,
    imageUrl:     p.images[0]?.url ?? null,
    categoryName: isAr
      ? (p.category?.name.ar ?? null)
      : (p.category?.name.fr ?? null),
  }));

  const categories = matchedCats.map(c => ({
    id:     c.id,
    slug:   c.slug,
    nameFr: c.name.fr,
    nameAr: c.name.ar,
    count:  c.productCount ?? 0,
  }));

  // Phase 5: compatibility context from EntityGraph
  const compatibilityContext = resolveCompatibilitySearch(q, locale) ?? undefined;

  return Response.json({ products, categories, compatibilityContext } satisfies SearchResults);
}
