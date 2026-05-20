import type { MetadataRoute } from 'next';
import { getCategories, getProducts } from '@/lib/woocommerce.server';

const BASE   = 'https://remo.ma';
const LOCALES = ['fr', 'ar'] as const;

// Locale URL helper — 'fr' is the default locale (no prefix needed)
function url(locale: string, path: string): string {
  const prefix = locale === 'fr' ? '' : `/${locale}`;
  return `${BASE}${prefix}${path}`;
}

// Alternate languages block for each locale
function alternates(path: string) {
  return Object.fromEntries(
    LOCALES.map(l => [l, url(l, path)])
  ) as Record<string, string>;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];

  // ── Static pages ──────────────────────────────────────────────────────────
  const staticPaths = ['', '/search'];
  for (const path of staticPaths) {
    entries.push({
      url: url('fr', path) || BASE,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: path === '' ? 1.0 : 0.5,
      alternates: { languages: alternates(path) },
    });
  }

  // ── Categories ────────────────────────────────────────────────────────────
  try {
    const categories = await getCategories({ per_page: 100 }, { revalidate: 3600 });
    for (const cat of categories) {
      const path = `/category/${cat.slug}`;
      entries.push({
        url: url('fr', path),
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: cat.parentId ? 0.7 : 0.8,
        alternates: { languages: alternates(path) },
      });
    }
  } catch {
    // WooCommerce unreachable at build time — skip gracefully
  }

  // ── Products (first 500 for performance) ─────────────────────────────────
  try {
    const products = await getProducts(
      { per_page: 100, page: 1, status: 'publish', orderby: 'date', order: 'desc' },
      { revalidate: 3600 }
    );
    for (const product of products) {
      const path = `/product/${product.slug}`;
      entries.push({
        url: url('fr', path),
        lastModified: product.updatedAt ? new Date(product.updatedAt) : new Date(),
        changeFrequency: 'weekly',
        priority: 0.6,
        alternates: { languages: alternates(path) },
      });
    }
  } catch {
    // WooCommerce unreachable at build time — skip gracefully
  }

  return entries;
}
