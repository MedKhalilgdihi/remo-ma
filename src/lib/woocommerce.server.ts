/**
 * REMO.MA — WooCommerce REST API Client (SERVER ONLY)
 *
 * This module is guarded by 'server-only' — importing it in a Client Component
 * will throw a build-time error, preventing WC_CONSUMER_KEY / WC_CONSUMER_SECRET
 * from ever reaching the browser bundle.
 *
 * Usage (in Server Components, Route Handlers, or server actions):
 *   import { getProducts, getCategories } from '@/lib/woocommerce.server';
 *
 * For Client Components, use '@/lib/woocommerce.client' instead.
 */

import 'server-only';

import type {
  WCProduct,
  WCCategory,
  WCProductsQuery,
  WCCategoriesQuery,
} from '@/types/woocommerce';

import type { Product, Category } from '@/types';

// ── Config ──────────────────────────────────────────────────────────────────
//
// Required .env.local variables:
//   WC_API_URL          — full WooCommerce REST API base, e.g. https://remo.ma/wp-json/wc/v3
//   WC_CONSUMER_KEY     — WooCommerce consumer key  (ck_...)
//   WC_CONSUMER_SECRET  — WooCommerce consumer secret (cs_...)

const API_BASE = (process.env.WC_API_URL ?? '').replace(/\/$/, '');
const CK       = process.env.WC_CONSUMER_KEY    ?? '';
const CS       = process.env.WC_CONSUMER_SECRET ?? '';

if (!API_BASE && process.env.NODE_ENV !== 'test') {
  console.error(
    '[remo.ma] WC_API_URL is not configured.\n' +
    '  Copy .env.local.example → .env.local and fill in your WooCommerce credentials.',
  );
}

// ── Core fetcher ─────────────────────────────────────────────────────────────

type FetchOptions = {
  revalidate?: number | false;
  tags?: string[];
};

async function wcFetch<T>(
  endpoint: string,
  params: Record<string, string | number | boolean | number[]> = {},
  options: FetchOptions = {}
): Promise<T> {
  if (!API_BASE) {
    throw new Error(
      '[remo.ma] WC_API_URL is not set. ' +
      'Copy .env.local.example → .env.local and add your WooCommerce API URL.',
    );
  }

  const auth = Buffer.from(`${CK}:${CS}`).toString('base64');

  // Build query string — arrays become comma-separated values for WC
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) {
      qs.set(key, value.join(','));
    } else {
      qs.set(key, String(value));
    }
  }

  const url = `${API_BASE}${endpoint}${qs.toString() ? `?${qs}` : ''}`;

  // When WC_API_URL uses a bare IP (bypassing public DNS to avoid loop),
  // Hostinger's virtual hosting needs the original Host header to route correctly.
  const wcHost = process.env.WC_HOST ?? new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://remo.ma').hostname;

  const res = await fetch(url, {
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
      Host: wcHost,
    },
    next: {
      revalidate: options.revalidate ?? 300, // 5 min default ISR
      tags: options.tags,
    },
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`WooCommerce API error ${res.status} on ${endpoint}: ${body}`);
  }

  return res.json() as Promise<T>;
}

// ── Media URL Rewriter ────────────────────────────────────────────────────────
//
// When remo.ma DNS points to Vercel, WordPress image URLs like
// https://remo.ma/wp-content/uploads/... become broken (they resolve to Vercel).
// This helper swaps the site host with the API host so images are served
// directly from Hostinger (e.g. api.remo.ma/wp-content/uploads/...).

function rewriteMediaUrl(url: string): string {
  if (!url) return url;
  try {
    const siteHost = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://remo.ma').host;
    const apiHost  = new URL(API_BASE).host;
    if (siteHost && apiHost && siteHost !== apiHost) {
      return url.replace(`//${siteHost}/`, `//${apiHost}/`);
    }
  } catch { /* ignore malformed URLs */ }
  return url;
}

// ── Data Transformers ─────────────────────────────────────────────────────────
// Map WC API shapes → our internal types (decouples UI from API)

/** Decode common HTML entities returned by the WooCommerce REST API. */
function decodeEntities(str: string): string {
  return str
    .replace(/&amp;/g,  '&')
    .replace(/&lt;/g,   '<')
    .replace(/&gt;/g,   '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

/**
 * Sanitize WooCommerce description HTML.
 * Keeps only safe inline/block tags (p, ul, ol, li, strong, em, b, i, h3, h4, br, a).
 * Strips everything else (Elementor divs, theme headers, sections, scripts, styles).
 */
function sanitizeDescription(raw: string): string {
  if (!raw) return '';
  const decoded = decodeEntities(raw);

  // Script / style blocks must go first (their content could contain fake tags)
  const noScript = decoded
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');

  // Tags we keep — strip ALL attributes from them (no class, id, style, data-*)
  // This also eliminates Amazon "a-size-base" classes and Elementor inline styles.
  const ALLOWED = /^(p|ul|ol|li|strong|em|b|i|h3|h4|br)$/i;

  const cleaned = noScript.replace(/<(\/?)\s*([a-zA-Z][a-zA-Z0-9]*)[^>]*>/g, (match, slash, tag) => {
    if (ALLOWED.test(tag)) {
      // Re-emit as a clean self-closing or paired tag (no attributes)
      return `<${slash}${tag.toLowerCase()}>`;
    }
    // Block-level elements → newline so text stays readable after stripping
    if (/^(div|section|article|header|footer|nav|aside|figure|figcaption|table|tr|td|th|h[1-6]|span)$/i.test(tag)) {
      return slash ? '\n' : '';
    }
    // Everything else (script, style, svg, …) → drop entirely
    return '';
  });

  // Collapse excessive whitespace / blank lines
  return cleaned.replace(/\n{3,}/g, '\n\n').trim();
}

export function transformProduct(p: WCProduct): Product {
  const price = parseFloat(p.price) || 0;
  const regularPrice = parseFloat(p.regular_price) || 0;

  // Build a lightweight Category from WC's embedded category info on a product.
  // WC only returns { id, name, slug } at this level, so fields like imageUrl,
  // description and productCount are populated with safe defaults.
  const primaryCat = p.categories[0];
  const category = primaryCat
    ? {
        id: String(primaryCat.id),
        slug: primaryCat.slug,
        name: {
          fr: decodeEntities(primaryCat.name),
          ar: decodeEntities(primaryCat.name),
        },
        imageUrl: '',
      }
    : undefined;

  return {
    id: String(p.id),
    slug: p.slug,
    name: { fr: decodeEntities(p.name), ar: decodeEntities(p.name) }, // Override in WC meta_data if AR name exists
    description: { fr: sanitizeDescription(p.description), ar: sanitizeDescription(p.description) },
    shortDescription: { fr: sanitizeDescription(p.short_description), ar: sanitizeDescription(p.short_description) },
    price,
    originalPrice: regularPrice > price ? regularPrice : undefined,
    currency: 'MAD',
    images: p.images.map((img, idx) => ({
      id: String(img.id),
      url: rewriteMediaUrl(img.src),
      alt: decodeEntities(img.alt || p.name),
      position: idx,
    })),
    categoryId: primaryCat ? String(primaryCat.id) : '',
    category,
    brand: p.meta_data.find((m) => m.key === '_brand')?.value as string | undefined,
    sku: p.sku,
    stock: p.stock_quantity ?? (p.stock_status === 'instock' ? 99 : 0),
    status: p.status === 'publish'
      ? p.stock_status === 'instock' ? 'active' : 'out_of_stock'
      : 'inactive',
    rating: parseFloat(p.average_rating) || undefined,
    reviewCount: p.rating_count || undefined,
    isFeatured: p.featured,
    isNew: isRecentlyAdded(p.date_created),
    isBestSeller: p.total_sales > 50,
    weight: parseFloat(p.weight) || undefined,
    tags: p.tags.map((t) => t.slug),
    createdAt: p.date_created,
    updatedAt: p.date_modified,
  };
}

export function transformCategory(c: WCCategory): Category {
  return {
    id: String(c.id),
    slug: c.slug,
    name: { fr: decodeEntities(c.name), ar: decodeEntities(c.name) },
    description: c.description ? { fr: decodeEntities(c.description), ar: decodeEntities(c.description) } : undefined,
    imageUrl: rewriteMediaUrl(c.image?.src ?? ''),
    parentId: c.parent > 0 ? String(c.parent) : undefined,
    productCount: c.count,
    sortOrder: c.menu_order,
  };
}

function isRecentlyAdded(dateCreated: string, days = 30): boolean {
  const created = new Date(dateCreated).getTime();
  const threshold = Date.now() - days * 24 * 60 * 60 * 1000;
  return created > threshold;
}

// ── Products ──────────────────────────────────────────────────────────────────

export async function getProducts(
  query: WCProductsQuery = {},
  options: FetchOptions = {}
): Promise<Product[]> {
  const wc = await wcFetch<WCProduct[]>(
    '/products',
    query as Record<string, string | number | boolean | number[]>,
    options
  );
  return wc.map(transformProduct);
}

export async function getProduct(
  slugOrId: string | number,
  options: FetchOptions = {}
): Promise<Product | null> {
  try {
    if (typeof slugOrId === 'string' && isNaN(Number(slugOrId))) {
      const results = await wcFetch<WCProduct[]>(
        '/products',
        { slug: slugOrId, per_page: 1 },
        options
      );
      return results[0] ? transformProduct(results[0]) : null;
    }
    const p = await wcFetch<WCProduct>(`/products/${slugOrId}`, {}, options);
    return transformProduct(p);
  } catch {
    return null;
  }
}

export async function getFeaturedProducts(
  limit = 8,
  options: FetchOptions = {}
): Promise<Product[]> {
  return getProducts({ featured: true, per_page: limit, status: 'publish' }, options);
}

export async function getOnSaleProducts(
  limit = 8,
  options: FetchOptions = {}
): Promise<Product[]> {
  return getProducts(
    { on_sale: true, per_page: limit, status: 'publish', orderby: 'popularity', order: 'desc' },
    options
  );
}

export async function getNewArrivals(
  limit = 8,
  options: FetchOptions = {}
): Promise<Product[]> {
  return getProducts(
    { per_page: limit, status: 'publish', orderby: 'date', order: 'desc' },
    options
  );
}

export async function getBestSellers(
  limit = 8,
  options: FetchOptions = {}
): Promise<Product[]> {
  return getProducts(
    { per_page: limit, status: 'publish', orderby: 'popularity', order: 'desc' },
    options
  );
}

export async function getProductsByCategory(
  categoryId: string | number,
  query: WCProductsQuery = {},
  options: FetchOptions = {}
): Promise<Product[]> {
  return getProducts(
    { category: String(categoryId), status: 'publish', ...query },
    options
  );
}

export async function getRelatedProducts(
  productId: string | number,
  limit = 6
): Promise<Product[]> {
  try {
    const p = await wcFetch<WCProduct>(`/products/${productId}`);
    if (!p.related_ids?.length) return [];
    return getProducts({ include: p.related_ids.slice(0, limit) });
  } catch {
    return [];
  }
}

export async function searchProducts(
  query: string,
  filters: WCProductsQuery = {}
): Promise<Product[]> {
  return getProducts({ search: query, status: 'publish', per_page: 24, ...filters });
}

// ── Categories ────────────────────────────────────────────────────────────────

export async function getCategories(
  query: WCCategoriesQuery = {},
  options: FetchOptions = {}
): Promise<Category[]> {
  const wc = await wcFetch<WCCategory[]>(
    '/products/categories',
    { hide_empty: true, ...query } as Record<string, string | number | boolean | number[]>,
    { revalidate: 3600, ...options }
  );
  return wc.map(transformCategory);
}

export async function getCategoryBySlug(
  slug: string,
  options: FetchOptions = {}
): Promise<Category | null> {
  try {
    const results = await wcFetch<WCCategory[]>(
      '/products/categories',
      { slug, per_page: 1 },
      { revalidate: 3600, ...options }
    );
    return results[0] ? transformCategory(results[0]) : null;
  } catch {
    return null;
  }
}

export async function getSubcategoriesByParent(
  parentId: string | number,
  options: FetchOptions = {}
): Promise<Category[]> {
  try {
    const results = await wcFetch<WCCategory[]>(
      '/products/categories',
      { parent: String(parentId), hide_empty: true, per_page: 100 },
      { revalidate: 3600, ...options }
    );
    return results.map(transformCategory);
  } catch {
    return [];
  }
}

export async function getTopLevelCategories(
  limit = 12,
  options: FetchOptions = {}
): Promise<Category[]> {
  try {
    const results = await wcFetch<WCCategory[]>(
      '/products/categories',
      { parent: 0, hide_empty: true, per_page: limit, orderby: 'count', order: 'desc' },
      { revalidate: 3600, ...options }
    );
    return results.map(transformCategory);
  } catch {
    return [];
  }
}
