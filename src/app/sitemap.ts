import type { MetadataRoute } from 'next';
import { getCategories, getProducts } from '@/lib/woocommerce.server';
import { toNextSitemapEntries } from '@/lib/taxonomy';
import { CITY_SLUGS } from '@/lib/lso/cities';
import { getAllGuides } from '@/lib/eeat/guides';
import { getAllComparisons } from '@/lib/eeat/comparisons';
import { getAllCampaigns } from '@/lib/smo/campaigns';
import { DEVICE_ENTITIES } from '@/lib/knowledge/EntityGraph';

const BASE    = 'https://remo.ma';
const LOCALES = ['fr', 'ar'] as const;

// Regenerate hourly. Without this the sitemap is frozen at build time — and
// if WooCommerce was unreachable during the build, it would list no products
// or categories until the next deploy.
export const revalidate = 3600;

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

  while (page <= 20) {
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

  // ── Static pages ──────────────────────────────────────────────────────────
  // lastModified only where it is true: product-driven pages change with the
  // catalogue (≈ now); editorial hubs use their latest article date; purely
  // static pages omit it rather than claiming a fake "today".
  entries.push(...localized('',             { lastModified: now, changeFrequency: 'daily',   priority: 1.0 }));
  entries.push(...localized('/deals',       { lastModified: now, changeFrequency: 'daily',   priority: 0.9 }));
  entries.push(...localized('/guide',       { lastModified: latestDate(guides.map(g => g.updatedAt)), changeFrequency: 'weekly', priority: 0.85 }));
  entries.push(...localized('/comparer',    { lastModified: latestDate(comparisons.map(c => c.updatedAt)), changeFrequency: 'weekly', priority: 0.85 }));
  entries.push(...localized('/compatibilite', { changeFrequency: 'weekly',  priority: 0.8 }));
  entries.push(...localized('/a-propos',    { changeFrequency: 'monthly', priority: 0.7 }));
  entries.push(...localized('/livraison',   { changeFrequency: 'monthly', priority: 0.75 }));
  entries.push(...localized('/track-order', { changeFrequency: 'yearly',  priority: 0.3 }));
  entries.push(...localized('/confidentialite', { changeFrequency: 'yearly', priority: 0.2 }));
  entries.push(...localized('/plan-du-site', { lastModified: now, changeFrequency: 'daily', priority: 0.4 }));
  // /search and /wishlist are intentionally excluded: internal search results
  // and per-user lists are not indexable content.

  // ── Categories ────────────────────────────────────────────────────────────
  try {
    const categories = await getCategories({ per_page: 100 }, { revalidate: 3600 });

    // Empty categories are thin pages ("Aucun produit trouvé"): listing them
    // wastes crawl budget and signals low quality. A category counts as
    // non-empty if it, or any of its sub-categories, holds products — so
    // parent hubs whose products sit in sub-categories are kept.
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
      if (own === undefined || own > 0) return true; // unknown count: keep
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
  } catch {
    // WooCommerce unreachable at build time - skip gracefully
  }

  // ── Products (all, paginated) — real modification date + images ──────────
  try {
    const products = await fetchAllProducts();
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
  } catch {
    // WooCommerce unreachable at build time - skip gracefully
  }

  // ── Taxonomy: brands, series, devices (already locale-prefixed) ───────────
  for (const e of toNextSitemapEntries()) {
    entries.push(e as Entry);
  }

  // ── GEO: device compatibility pages (EntityGraph) ─────────────────────────
  for (const device of DEVICE_ENTITIES) {
    entries.push(...localized(`/compatibilite/${device.id}`, {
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

  // ── SMO: campaign collection pages ────────────────────────────────────────
  entries.push(...localized('/collection', { lastModified: now, changeFrequency: 'weekly', priority: 0.8 }));
  for (const campaign of getAllCampaigns()) {
    entries.push(...localized(`/collection/${campaign.slug}`, {
      lastModified:    now,
      changeFrequency: 'weekly',
      priority:        campaign.priority,
    }));
  }

  return entries;
}
