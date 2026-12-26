import type { MetadataRoute } from 'next';
import { getCategories, getProducts } from '@/lib/woocommerce.server';
import { CITY_SLUGS } from '@/lib/lso/cities';
import { getAllGuides } from '@/lib/eeat/guides';
import { getAllComparisons } from '@/lib/eeat/comparisons';
import { devicesWithProducts as devicePagesWithProducts } from '@/lib/catalog/device-pages';
import { MAX_CATALOG_PAGES } from '@/lib/catalog/limits';
import { MIN_PRODUCTS_TO_INDEX } from '@/lib/catalog/device-index';
import { IS_BUILD_PHASE } from '@/lib/build-flags';

// Only URLs that answer 200, are indexable and hold real content belong here
// (indexing audit, Dec 2026). Left out on purpose:
//  - /brand/… taxonomy pages (≈236 URLs): most hold no product and answer
//    noindex — "Submitted URL marked noindex" in Search Console. They stay
//    reachable; each page decides its own robots tag.
//  - /collection/… campaign pages (Ramadan, Black Friday, smartphones…):
//    linked from nowhere, no products, noindex.
//  - /guide and /comparer while no guide or comparison is published.
//  - device pages (/compatibilite/…) with fewer than MIN_PRODUCTS_TO_INDEX
//    in-stock products (noindex: the product page answers better).

const BASE    = 'https://remo.ma';
const LOCALES = ['fr', 'ar'] as const;

// Regenerated at most every 10 minutes, so a file written by a build that could
// not reach WooCommerce (5 s timeout, no retry) is replaced soon after the
// deploy. The WooCommerce answers stay cached for an hour: no extra API load.
export const revalidate = 600;

/**
 * WooCommerce did not answer. During the build: list what we have, a deploy
 * must not fail for this. On the live site: throw, so Next.js keeps serving
 * the last complete file and tries again, instead of publishing a sitemap
 * without its products for Google to read (23 Dec 2026: 74 URLs out of 2,100).
 */
function duringBuildOnly<T>(fallback: T): (err: unknown) => T {
  return err => {
    if (IS_BUILD_PHASE) return fallback;
    throw err;
  };
}

type Entry = MetadataRoute.Sitemap[number];

/**
 * next-intl runs with localePrefix: 'always' (src/middleware.ts), so EVERY
 * public URL carries its locale. The previous version emitted "/product/x"
 * (no prefix) for French, i.e. URLs that redirect — wasted crawl budget for
 * Googlebot and Bingbot (whose index grounds Copilot answers) and
 * non-canonical URLs for AI crawlers.
 */
function url(locale: string, path: string): string {
  return `${BASE}/${locale}${path}`;
}

function alternates(path: string): Record<string, string> {
  return {
    ...Object.fromEntries(LOCALES.map(l => [l, url(l, path)])),
    'x-default': url('fr', path),
  };
}

/**
 * One entry per locale (FR + AR), each carrying the full hreflang set, so
 * Arabic pages are discovered directly — Arabic AI answers need them indexed.
 */
function localized(path: string, base: Omit<Entry, 'url' | 'alternates'> = {}): Entry[] {
  const languages = alternates(path);
  return LOCALES.map(locale => ({
    ...base,
    url: url(locale, path),
    alternates: { languages },
  }));
}

/** Absolute image URLs that are safe to place in XML without escaping. */
function sitemapImages(urls: string[]): string[] {
  return urls
    .filter(u => /^https?:\/\//.test(u) && !/[&<>"']/.test(u))
    .slice(0, 3);
}

function latestDate(dates: string[]): Date | undefined {
  const times = dates.map(d => new Date(d).getTime()).filter(t => !Number.isNaN(t));
  return times.length ? new Date(Math.max(...times)) : undefined;
}

// Fetch all products via pagination
// PER_PAGE = 50 (not 100) to stay well under Next.js ISR 2 MB cache limit per fetch
async function fetchAllProducts() {
  const PER_PAGE = 50;
  const all: Awaited<ReturnType<typeof getProducts>> = [];
  let page = 1;

  while (page <= MAX_CATALOG_PAGES) {
    const batch = await getProducts(
      { per_page: PER_PAGE, page, status: 'publish', orderby: 'date', order: 'desc' },
      { revalidate: 3600 }
    );
    if (!batch.length) break;
    all.push(...batch);
    if (batch.length < PER_PAGE) break;
    page++;
  }

  return all;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];
  const now     = new Date();

  const guides      = getAllGuides();
  const comparisons = getAllComparisons();

  // Products feed both the product URLs and the device pages below
  const products = await fetchAllProducts()
    .catch(duringBuildOnly<Awaited<ReturnType<typeof fetchAllProducts>>>([]));

  // ── Static pages ──────────────────────────────────────────────────────────
  // lastModified only where it is true: product-driven pages change with the
  // catalogue (≈ now); editorial hubs use their latest article date; purely
  // static pages omit it rather than claiming a fake "today".
  entries.push(...localized('',             { lastModified: now, changeFrequency: 'daily',   priority: 1.0 }));
  entries.push(...localized('/deals',       { lastModified: now, changeFrequency: 'daily',   priority: 0.9 }));
  if (guides.length) {
    entries.push(...localized('/guide',     { lastModified: latestDate(guides.map(g => g.updatedAt)), changeFrequency: 'weekly', priority: 0.85 }));
  }
  if (comparisons.length) {
    entries.push(...localized('/comparer',  { lastModified: latestDate(comparisons.map(c => c.updatedAt)), changeFrequency: 'weekly', priority: 0.85 }));
  }
  entries.push(...localized('/a-propos',    { changeFrequency: 'monthly', priority: 0.7 }));
  entries.push(...localized('/contact',     { changeFrequency: 'monthly', priority: 0.6 }));
  entries.push(...localized('/livraison',   { changeFrequency: 'monthly', priority: 0.75 }));
  entries.push(...localized('/track-order', { changeFrequency: 'yearly',  priority: 0.3 }));
  entries.push(...localized('/confidentialite', { changeFrequency: 'yearly', priority: 0.2 }));
  entries.push(...localized('/conditions-generales', { changeFrequency: 'yearly', priority: 0.2 }));
  entries.push(...localized('/plan-du-site', { lastModified: now, changeFrequency: 'daily', priority: 0.4 }));
  // /search and /wishlist are intentionally excluded: internal search results
  // and per-user lists are not indexable content.

  // ── Categories ────────────────────────────────────────────────────────────
  const categories = await getCategories({ per_page: 100 }, { revalidate: 3600 })
    .catch(duringBuildOnly<Awaited<ReturnType<typeof getCategories>>>([]));

  // Empty categories ("Aucun produit trouvé") and categories of a single
  // product are thin pages, noindex like the small device pages: listing
  // them wastes crawl budget and signals low quality. A category is listed
  // if it, or any of its sub-categories, holds MIN_PRODUCTS_TO_INDEX
  // products — so parent hubs whose products sit in sub-categories are kept.
  const childrenOf = new Map<string, string[]>();
  for (const cat of categories) {
    if (!cat.parentId) continue;
    childrenOf.set(cat.parentId, [...(childrenOf.get(cat.parentId) ?? []), cat.id]);
  }
  const countById = new Map(categories.map(c => [c.id, c.productCount]));
  const hasProducts = (id: string, seen = new Set<string>()): boolean => {
    if (seen.has(id)) return false;
    seen.add(id);
    const own = countById.get(id);
    if (own === undefined || own >= MIN_PRODUCTS_TO_INDEX) return true; // unknown count: keep
    return (childrenOf.get(id) ?? []).some(child => hasProducts(child, seen));
  };

  for (const cat of categories) {
    if (cat.slug === 'uncategorized') continue;
    if (!hasProducts(cat.id)) continue;
    entries.push(...localized(`/category/${cat.slug}`, {
      changeFrequency: 'weekly',
      priority:        cat.parentId ? 0.7 : 0.8,
    }));
  }

  // ── Products (all, paginated) — real modification date + images ──────────
  for (const product of products) {
    if (!product.slug) continue;
    const modified = product.updatedAt ? new Date(product.updatedAt) : undefined;
    entries.push(...localized(`/product/${product.slug}`, {
      lastModified:    modified && !Number.isNaN(modified.getTime()) ? modified : undefined,
      changeFrequency: 'weekly',
      priority:        0.65,
      images:          sitemapImages(product.images.map(img => img.url)),
    }));
  }

  // ── Device pages: models with MIN_PRODUCTS_TO_INDEX in-stock products ─────
  // Same graph and rule as the pages (lib/catalog/device-index.ts): a product
  // counts when its title names the exact model. Other models are noindex.
  const devicesWithProducts = devicePagesWithProducts(products);
  if (devicesWithProducts.length) {
    entries.push(...localized('/compatibilite', { changeFrequency: 'weekly', priority: 0.8 }));
  }
  for (const device of devicesWithProducts) {
    entries.push(...localized(`/compatibilite/${device.key}`, {
      changeFrequency: 'weekly',
      priority:        0.75,
    }));
  }

  // ── LSO: Morocco city delivery pages ──────────────────────────────────────
  for (const citySlug of CITY_SLUGS) {
    entries.push(...localized(`/livraison/${citySlug}`, {
      changeFrequency: 'monthly',
      priority:        0.72,
    }));
  }

  // ── E-E-A-T: buying guides + comparisons (real editorial dates) ───────────
  for (const guide of guides) {
    entries.push(...localized(`/guide/${guide.slug}`, {
      lastModified:    latestDate([guide.updatedAt]),
      changeFrequency: 'monthly',
      priority:        0.82,
    }));
  }
  for (const comp of comparisons) {
    entries.push(...localized(`/comparer/${comp.slug}`, {
      lastModified:    latestDate([comp.updatedAt]),
      changeFrequency: 'monthly',
      priority:        0.8,
    }));
  }

  return entries;
}
