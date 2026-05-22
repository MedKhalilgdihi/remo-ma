/**
 * homepage.server.ts
 * ─────────────────────────────────────────────────────────────
 * Fetches all data needed for the homepage based on the config.
 * Called once per request in page.tsx.
 * ─────────────────────────────────────────────────────────────
 */
import 'server-only';
import {
  getProducts,
  getTopLevelCategories,
  getOnSaleProducts,
  getNewArrivals,
  getBestSellers,
  getFeaturedProducts,
  getProductsByCategory,
  getCategoryBySlug,
} from '@/lib/woocommerce.server';
import type { HomepageSection, ProductSource } from '@/config/homepage.config';
import type { Product, Category } from '@/types';

// ── Resolve a ProductSource string into a Product array ──────────────────────

export async function resolveProductSource(
  source: ProductSource,
  limit = 12,
): Promise<Product[]> {
  try {
    if (source === 'best-sellers') return await getBestSellers(limit);
    if (source === 'new-arrivals') return await getNewArrivals(limit);
    if (source === 'on-sale')      return await getOnSaleProducts(limit);
    if (source === 'featured')     return await getFeaturedProducts(limit);

    if (source.startsWith('category:')) {
      const slug = source.slice('category:'.length);
      const cat  = await getCategoryBySlug(slug);
      if (!cat) return [];
      return await getProductsByCategory(cat.id, { per_page: limit, status: 'publish' });
    }

    if (source.startsWith('tag:')) {
      const tag = source.slice('tag:'.length);
      return await getProducts({ tag, per_page: limit, status: 'publish' });
    }

    if (source.startsWith('ids:')) {
      const ids = source
        .slice('ids:'.length)
        .split(',')
        .map((s) => parseInt(s.trim(), 10))
        .filter(Boolean);
      if (!ids.length) return [];
      return await getProducts({ include: ids });
    }
  } catch (err) {
    console.error(`[homepage] Failed to resolve source "${source}":`, err);
  }
  return [];
}

// ── Collect all unique sources across sections ────────────────────────────────

function collectSources(
  sections: HomepageSection[],
): Map<ProductSource, number> {
  const map = new Map<ProductSource, number>();

  for (const section of sections) {
    if (section.enabled === false) continue;

    if ('source' in section && section.source) {
      const src = section.source as ProductSource;
      // Only product-grid sections expose a `limit`. featured-product and
      // curated-collection don't, so we fall back to a sensible default.
      const requested =
        'limit' in section && typeof section.limit === 'number'
          ? section.limit
          : 12;
      map.set(src, Math.max(map.get(src) ?? 0, requested));
    }

    // flash-deals always needs 'on-sale'
    if (section.type === 'flash-deals') {
      const lim = section.limit ?? 12;
      map.set('on-sale', Math.max(map.get('on-sale') ?? 0, lim));
    }
  }

  return map;
}

// ── Homepage data shape ───────────────────────────────────────────────────────

export interface HomepageData {
  categories:  Category[];
  productsMap: Record<string, Product[]>;
}

// ── Main fetch function ───────────────────────────────────────────────────────

export async function fetchHomepageData(
  sections: HomepageSection[],
): Promise<HomepageData> {
  const sourceMap = collectSources(sections);

  // Fetch categories + all product sources in parallel
  const [categories, ...sourceResults] = await Promise.all([
    getTopLevelCategories(12),
    ...[...sourceMap.entries()].map(([source, limit]) =>
      resolveProductSource(source, limit).then(
        (products) => [source, products] as const,
      ),
    ),
  ]);

  const productsMap = Object.fromEntries(sourceResults) as Record<string, Product[]>;

  return { categories, productsMap };
}
