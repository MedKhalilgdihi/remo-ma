import { NextRequest } from 'next/server';
import { searchProducts, getCategories } from '@/lib/woocommerce.server';
import { categoryDisplayName, shortCategoryName, withProducts } from '@/lib/catalog/phone-brands';
import { SEARCH_CONFIG } from '@/lib/search/config';
import { hasArabic, namesMatch } from '@/lib/search/arabic-search';
import type { SearchResults } from '@/lib/search/useSearchState';
import { resolveCompatibilitySearch } from '@/lib/compatibility';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const q      = searchParams.get('q') ?? '';
  const locale = searchParams.get('locale') ?? 'fr';
  // A non-numeric ?limit= gave NaN, sent to WooCommerce as per_page=NaN
  const limit  = Math.min(Math.max(parseInt(searchParams.get('limit') ?? '6', 10) || 6, 1), 12);

  if (q.length < 2) {
    return Response.json({ products: [], categories: [] } satisfies SearchResults);
  }

  const isAr = locale === 'ar';
  const qLow = q.toLowerCase();

  const [rawProducts, allCategories] = await Promise.all([
    searchProducts(q, { per_page: limit }, { typing: true }).catch(() => []),
    // Same request as the layout (cached one hour). Brand categories are
    // sub-categories of "Protection", so top-level ones alone missed them.
    getCategories({ per_page: 100 }, { revalidate: 3600 }).catch(() => []),
  ]);

  // Categories that hold products, matched on every name shown on the site:
  // "redmi" finds "Pochette Xiaomi" through "Coques et pochettes Xiaomi, Redmi et Poco"
  // and "كفر ايفون" finds "أغطية آيفون"
  const matchedCats = withProducts(allCategories)
    .filter(c => {
      const names = [
        c.name.fr, c.name.ar,
        shortCategoryName(c, 'fr'), shortCategoryName(c, 'ar'),
        categoryDisplayName(c.slug, 'fr') ?? '', categoryDisplayName(c.slug, 'ar') ?? '',
      ];
      return names.some(name => name.toLowerCase().includes(qLow))
        || (hasArabic(q) && namesMatch(q, names));
    })
    .slice(0, SEARCH_CONFIG.maxCategories);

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
    nameFr: shortCategoryName(c, 'fr'),
    nameAr: shortCategoryName(c, 'ar'),
    count:  c.productCount ?? 0,
  }));

  // Phase 5: compatibility context from EntityGraph
  const compatibilityContext = resolveCompatibilitySearch(q, locale) ?? undefined;

  return Response.json({ products, categories, compatibilityContext } satisfies SearchResults);
}
