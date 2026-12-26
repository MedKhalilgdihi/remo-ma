/**
 * lib/performance/cache.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Tagged unstable_cache layer for Remo.ma.
 *
 * WHY:
 *  1. Per-entity cache tags  -> revalidateTag('product-123') on WC webhook
 *  2. Shared cache across layouts + pages
 *  3. Explicit TTLs per data type
 *
 * USAGE:
 *  import { cachedBestSellers } from '@/lib/performance/cache';
 *  const products = await cachedBestSellers(12);
 *
 * INVALIDATION via /api/revalidate webhook:
 *  revalidateTag('products')            // all product lists
 *  revalidateTag('product-coque-iphone') // specific product
 *  revalidateTag('categories')           // category tree
 */

import 'server-only';
import { unstable_cache } from 'next/cache';
import {
  getBestSellers,
  getNewArrivals,
  getOnSaleProducts,
  getFeaturedProducts,
  getCategories,
  getCategoryBySlug,
  getSubcategoriesByParent,
  getProductsByCategory,
  getProducts,
} from '@/lib/woocommerce.server';
import { MAX_CATALOG_PAGES } from '@/lib/catalog/limits';
import type { Product, Category } from '@/types';

// ── TTL constants ─────────────────────────────────────────────────────────────

const TTL = {
  PRODUCTS:    120,   // 2 min
  PRODUCT:     300,   // 5 min
  CATEGORIES:  3600,  // 1 hr
  FLASH_DEALS: 60,    // 1 min
} as const;

// ── Cache tag builders ────────────────────────────────────────────────────────

export const TAGS = {
  products:   'products',
  categories: 'categories',
  flashDeals: 'flash-deals',
  product:    (slug: string) => `product-${slug}`,
  category:   (slug: string) => `category-${slug}`,
} as const;

// ── Cached product sources ────────────────────────────────────────────────────

export const cachedBestSellers = unstable_cache(
  (limit: number = 12) => getBestSellers(limit),
  ['best-sellers'],
  { revalidate: TTL.PRODUCTS, tags: [TAGS.products] },
);

export const cachedNewArrivals = unstable_cache(
  (limit: number = 12) => getNewArrivals(limit),
  ['new-arrivals'],
  { revalidate: TTL.PRODUCTS, tags: [TAGS.products] },
);

export const cachedOnSale = unstable_cache(
  (limit: number = 12) => getOnSaleProducts(limit),
  ['on-sale'],
  { revalidate: TTL.FLASH_DEALS, tags: [TAGS.products, TAGS.flashDeals] },
);

export const cachedFeatured = unstable_cache(
  (limit: number = 12) => getFeaturedProducts(limit),
  ['featured'],
  { revalidate: TTL.PRODUCTS, tags: [TAGS.products] },
);

export const cachedProductsByCategory = unstable_cache(
  (categoryId: number, limit: number = 12) =>
    getProductsByCategory(categoryId, { per_page: limit, status: 'publish' }),
  ['products-by-category'],
  { revalidate: TTL.PRODUCTS, tags: [TAGS.products] },
);

export const cachedProductsByTag = unstable_cache(
  (tag: string, limit: number = 12) =>
    getProducts({ tag, per_page: limit, status: 'publish' }),
  ['products-by-tag'],
  { revalidate: TTL.PRODUCTS, tags: [TAGS.products] },
);

// ── Cached categories ─────────────────────────────────────────────────────────

export const cachedCategories = unstable_cache(
  (limit: number = 20) =>
    getCategories(
      { per_page: limit, parent: 0, orderby: 'count', order: 'desc', hide_empty: false },
      { revalidate: TTL.CATEGORIES },
    ),
  ['categories'],
  { revalidate: TTL.CATEGORIES, tags: [TAGS.categories] },
);

export const cachedCategoryBySlug = unstable_cache(
  (slug: string) => getCategoryBySlug(slug),
  ['category-by-slug'],
  { revalidate: TTL.CATEGORIES, tags: [TAGS.categories] },
);

export const cachedSubcategories = unstable_cache(
  (parentId: number) => getSubcategoriesByParent(parentId),
  ['subcategories'],
  { revalidate: TTL.CATEGORIES, tags: [TAGS.categories] },
);

// ── Slug lists for generateStaticParams ──────────────────────────────────────

export const cachedAllProductSlugs = unstable_cache(
  async (): Promise<string[]> => {
    // Paginate ALL products — not just page 1.
    // per_page = 50 to stay under Next.js ISR 2 MB data-cache limit per fetch.
    const PER_PAGE = 50;
    const allSlugs: string[] = [];
    let page = 1;

    while (page <= MAX_CATALOG_PAGES) {
      const batch = await getProducts(
        { per_page: PER_PAGE, page, status: 'publish', orderby: 'date', order: 'desc' },
        { revalidate: TTL.CATEGORIES },
      );
      if (!batch.length) break;
      allSlugs.push(...batch.map((p: Product) => p.slug));
      if (batch.length < PER_PAGE) break;
      page++;
    }

    return allSlugs;
  },
  ['all-product-slugs'],
  { revalidate: TTL.CATEGORIES, tags: [TAGS.products] },
);

export const cachedAllCategorySlugs = unstable_cache(
  async (): Promise<string[]> => {
    // Fetch ALL categories (not just parent:0) so subcategory pages are pre-built too
    const cats = await getCategories(
      { per_page: 100, hide_empty: true },
      { revalidate: TTL.CATEGORIES },
    );
    return (cats as Category[]).map((c) => c.slug);
  },
  ['all-category-slugs'],
  { revalidate: TTL.CATEGORIES, tags: [TAGS.categories] },
);
