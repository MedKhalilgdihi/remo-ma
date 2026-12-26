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
  getCategories,
  getOnSaleProducts,
  getNewArrivals,
  getBestSellers,
  getFeaturedProducts,
  getProductsByCategory,
  getCategoryBySlug,
  getSubcategoriesByParent,
} from '@/lib/woocommerce.server';
import { getDeviceIndex } from '@/lib/catalog/device-index.server';
import { indexableDevices, type DeviceEntry } from '@/lib/catalog/device-index';
import { withProducts } from '@/lib/catalog/phone-brands';
import type { HomepageSection, ProductSource } from '@/config/homepage.config';
import type { Product, Category } from '@/types';

// ── Resolve a ProductSource string into a Product array ──────────────────────

export async function resolveProductSource(
  source: ProductSource,
  limit = 12,
  // Optional pre-resolved category (avoids extra getCategoryBySlug round trip
  // when fetchHomepageData resolves all category: slugs upfront in parallel).
  resolvedCategoryId?: string | number,
): Promise<Product[]> {
  try {
    // Only products that really sold: WooCommerce "popularity" puts the
    // newest products right after them (ties at 0 sales), which filled
    // "Meilleures ventes" with brand-new, never-ordered items. Fewer than 4
    // real best sellers → empty list → the section is not shown.
    if (source === 'best-sellers') {
      const sold = (await getBestSellers(Math.max(limit, 24)))
        .filter(p => (p.salesCount ?? 0) > 0)
        .slice(0, limit);
      return sold.length >= 4 ? sold : [];
    }
    if (source === 'new-arrivals') return await getNewArrivals(limit);
    if (source === 'on-sale')      return await getOnSaleProducts(limit);
    if (source === 'featured')     return await getFeaturedProducts(limit);

    if (source.startsWith('category:')) {
      // If the caller pre-resolved the category id, skip the slug lookup.
      // Otherwise fall back to a sequential resolve (safe but slower).
      const catId = resolvedCategoryId
        ?? (await getCategoryBySlug(source.slice('category:'.length)))?.id;
      if (!catId) return [];
      return await getProductsByCategory(catId, { per_page: limit, status: 'publish' });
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

    // 'under:50' → real prices at or below 50 DH, best sellers first
    if (source.startsWith('under:')) {
      const max = parseInt(source.slice('under:'.length), 10);
      if (!Number.isFinite(max) || max <= 0) return [];
      return await getProducts({
        max_price: String(max),
        per_page:  limit,
        status:    'publish',
        orderby:   'popularity',
        order:     'desc',
      });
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
  categories:      Category[];
  productsMap:     Record<string, Product[]>;
  subcategoriesMap: Record<string, Category[]>;
  /**
   * Best sellers with a photo, keyed by category slug: the departments, then
   * the biggest sub-categories of protection. Photos for the hero slides, the
   * "Tous les rayons" and "Choisissez votre téléphone" tiles and the banners.
   * Imagery only: not de-duplicated.
   */
  showcaseProducts: Record<string, Product[]>;
  /** Biggest real discount among on-sale products (0 when none) */
  maxDiscountPct: number;
  /**
   * Published products, from the listing sitemap.xml and llms.txt use
   * (0 when WooCommerce is unreachable): one number for one fact.
   */
  catalogProducts: number;
  /** Models with the most in-stock products, for links to their page */
  topDevices?: Pick<DeviceEntry, 'key' | 'label'>[];
}

/** How many sub-categories get product photos (tiles show up to 8). */
const SHOWCASE_SUBCATEGORIES = 8;

/** Tiles of « Tous les rayons ». */
const MAX_DEPARTMENTS = 12;
const NOT_DEPARTMENTS = new Set(['marques', 'uncategorized', 'non-classe']);

/** Links to device pages under the model search ("Quelle coque pour votre téléphone ?"). */
const TOP_DEVICES = 12;

// ── Main fetch function ───────────────────────────────────────────────────────

/** Last answer of WooCommerce that had products, since the server started. */
let lastGoodData: HomepageData | null = null;

/**
 * WooCommerce unreachable: the products of the last good answer rather than an
 * empty homepage. wcFetch then has the page stored 30 seconds only
 * (lib/performance/store-briefly.ts), so new prices follow soon after.
 */
export async function fetchHomepageData(sections: HomepageSection[]): Promise<HomepageData> {
  const data = await fetchFromWooCommerce(sections);
  if (Object.values(data.productsMap).some(list => list.length > 0)) {
    lastGoodData = data;
    return data;
  }
  return lastGoodData ?? data;
}

async function fetchFromWooCommerce(
  sections: HomepageSection[],
): Promise<HomepageData> {
  const sourceMap = collectSources(sections);

  // Collect category slugs that need subcategories: subcategories-strip
  // sections, and the hero when its products come from a category (its
  // brand chips are that category's sub-categories). A Set → one fetch each.
  const subcategoryParentSet = new Set<string>();
  for (const section of sections) {
    if (section.enabled === false) continue;
    if (section.type === 'subcategories-strip') {
      subcategoryParentSet.add(section.categorySlug);
    }
    if (section.type === 'hero' && section.source?.startsWith('category:')) {
      subcategoryParentSet.add(section.source.slice('category:'.length));
    }
    if (section.type === 'brand-banners' && section.categorySlug) {
      subcategoryParentSet.add(section.categorySlug);
    }
    if (section.type === 'wide-banner' && section.categorySlug) {
      subcategoryParentSet.add(section.categorySlug);
    }
  }
  const subcategoryParentSlugs = [...subcategoryParentSet];

  // ── Pre-resolve all 'category:' slugs in parallel ───────────────────────────
  // Each 'category:' source previously did 2 sequential fetches (slug lookup
  // then products). By resolving all slugs upfront in one parallel batch, we
  // eliminate the sequential hop and let all product fetches start immediately.
  const sources = [...sourceMap.entries()];
  const categorySlugs = sources
    .filter(([src]) => src.startsWith('category:'))
    .map(([src]) => src.slice('category:'.length));

  const resolvedCategoryIds = new Map<string, string | number>();
  if (categorySlugs.length > 0) {
      const cats = await Promise.all(categorySlugs.map(slug => getCategoryBySlug(slug).catch(() => null)));
    cats.forEach((cat, i) => {
      if (cat) resolvedCategoryIds.set(categorySlugs[i], cat.id);
    });
    }


  // Fetch everything in parallel: categories + products + subcategories
  const [rawCategories, ...rest] = await Promise.all([
    getCategories(
      { per_page: 20, parent: 0, orderby: 'count', order: 'desc', hide_empty: false } as Parameters<typeof getCategories>[0],
      { revalidate: 3600 },
    ).catch(() => [] as import('@/types').Category[]),
    ...sources.map(([source, limit]) => {
      // Pass pre-resolved category id for 'category:' sources → single WC hit
      const preResolvedId = source.startsWith('category:')
        ? resolvedCategoryIds.get(source.slice('category:'.length))
        : undefined;
      return resolveProductSource(source, limit, preResolvedId).then(
        (products) => {
                  return { kind: 'product' as const, source, products };
        },
      );
    }),
    ...subcategoryParentSlugs.map((slug) =>
      getCategoryBySlug(slug)
        .then((cat) => cat ? getSubcategoriesByParent(cat.id) : ([] as Category[]))
        .catch(() => [] as Category[])
        .then((subs) => ({ kind: 'subcategories' as const, slug, subs })),
    ),
  ]);

  // Departments that hold products, biggest first ("Marques" and "Uncategorized" are not departments)
  const categories = withProducts(rawCategories)
    .filter(c => !NOT_DEPARTMENTS.has(c.slug))
    .slice(0, MAX_DEPARTMENTS);

  const productsMap: Record<string, Product[]> = {};
  const subcategoriesMap: Record<string, Category[]> = {};

  for (const entry of rest) {
    if (entry.kind === 'product') {
      productsMap[entry.source] = entry.products;
    } else {
      subcategoriesMap[entry.slug] = entry.subs;
    }
  }

  // ── Showcase photos: best sellers of the departments and biggest sub-categories ──
  // Second (small) round of requests, cached 1 h: 4 products each.
  const showcaseCats = [
    ...categories,
    ...withProducts(Object.values(subcategoriesMap).flat()).slice(0, SHOWCASE_SUBCATEGORIES),
  ];

  const [showcase, deviceIndex] = await Promise.all([
    Promise.all(
      showcaseCats.map(cat =>
        getProductsByCategory(cat.id, { per_page: 4, orderby: 'popularity', order: 'desc' }, { revalidate: 3600 })
          .then(products => [cat.slug, products.filter(p => !!p.images[0]?.url)] as [string, Product[]])
          .catch(() => [cat.slug, [] as Product[]] as [string, Product[]]),
      ),
    ),
    // Same hourly-cached listing as sitemap.xml and llms.txt (never throws)
    getDeviceIndex(),
  ]);
  const showcaseProducts: Record<string, Product[]> = Object.fromEntries(showcase);

  // Biggest real discount (before de-duplication) — for the promo banner
  const maxDiscountPct = (productsMap['on-sale'] ?? []).reduce((max, p) => {
    if (!p.originalPrice || p.originalPrice <= p.price) return max;
    return Math.max(max, Math.round((1 - p.price / p.originalPrice) * 100));
  }, 0);

  // ── Product deduplication ──────────────────────────────────────────────
  // Priority: sections listed first in config claim products first.
  // A product ID shown in Best Sellers will not appear in Promotions, etc.
  const seen = new Set<string>();
  const snap: Record<string, Product[]> = {};
  for (const k of Object.keys(productsMap)) snap[k] = [...productsMap[k]];

  for (const sec of sections) {
    if (sec.enabled === false) continue;
    let sk: string | undefined;
    if ('source' in sec && sec.source) sk = sec.source as string;
    else if (sec.type === 'flash-deals') sk = 'on-sale';
    if (!sk || !snap[sk]) continue;
    const dd = snap[sk].filter(p => !seen.has(p.id));
    for (const p of dd) seen.add(p.id);
    productsMap[sk] = dd;
  }

  return {
    categories, productsMap, subcategoriesMap, showcaseProducts, maxDiscountPct,
    catalogProducts: deviceIndex.totals.products,
    topDevices: indexableDevices(deviceIndex)
      .slice(0, TOP_DEVICES)
      .map(({ key, label }) => ({ key, label })),
  };
}
