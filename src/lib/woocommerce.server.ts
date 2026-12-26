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
import { categoryNameAr, categoryNameFr, categoryDescription } from '@/lib/catalog/category-copy';
import type { CatalogRow } from '@/lib/catalog/device-index';
import { MAX_CATALOG_PAGES } from '@/lib/catalog/limits';
import { hasArabic, parseQuery, searchRows, type SearchRow } from '@/lib/search/arabic-search';
import { namesFirst } from '@/lib/search/names-first';
import { log, logTimer } from '@/lib/logger';
import { IS_BUILD_PHASE } from '@/lib/build-flags';
import { storeBriefly } from '@/lib/performance/store-briefly';
import { toProductReviews, verifiedRating, type WCReviewRow } from '@/lib/reviews/reviews';
import type { ProductReview } from '@/lib/reviews/types';

// ── Config ──────────────────────────────────────────────────────────────────
//
// Required env variables (set in Vercel dashboard → Settings → Environment Variables):
//   WC_API_URL          — e.g. https://api.remo.ma/wp-json/wc/v3
//   WC_CONSUMER_KEY     — ck_...
//   WC_CONSUMER_SECRET  — cs_...
//   WC_HOST             — hostname override when API_BASE uses bare IP (optional)

const API_BASE = (process.env.WC_API_URL ?? '').replace(/\/$/, '');
const CK       = process.env.WC_CONSUMER_KEY    ?? '';
const CS       = process.env.WC_CONSUMER_SECRET ?? '';

// Warn once at cold-start if credentials are missing
if (!API_BASE && process.env.NODE_ENV !== 'test') {
  log.error('wc:config', 'WC_API_URL is not configured — all API calls will fail', {
    hint: 'Set WC_API_URL in Vercel → Settings → Environment Variables',
  });
}

// ── Host header override ──────────────────────────────────────────────────────
// Only needed when WC_API_URL targets a BARE IP: Hostinger's shared IP then
// needs the site hostname to route the request. With a real hostname such as
// https://api.remo.ma, the URL's own host is the correct Host — forcing
// "remo.ma" there would route API calls to the other WordPress install, or to
// Vercel itself once remo.ma points to Vercel. WC_HOST still forces a value.
const WC_HOST_OVERRIDE: string | undefined = (() => {
  if (process.env.WC_HOST) return process.env.WC_HOST;
  try {
    const host = new URL(API_BASE).hostname;
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
      return new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://remo.ma').hostname;
    }
  } catch {
    // Missing/invalid WC_API_URL — wcFetch throws a clearer error later
  }
  return undefined;
})();

// ── Resilience config ─────────────────────────────────────────────────────────

// During `next build`: one short attempt per request. Pages prerendered at
// build time catch WooCommerce errors and fall back to empty data, and ISR
// refreshes them from the live API after deploy — a slow or saturated API
// must not stall the build.
const FETCH_TIMEOUT_MS  = IS_BUILD_PHASE ? 5_000 : 9_000; // 9 s at runtime
const MAX_RETRIES       = IS_BUILD_PHASE ? 0 : 2;         // runtime: 3 attempts
const RETRY_BASE_MS     = 600;     // exponential back-off: 600 ms, 1200 ms
const RETRYABLE_CODES   = new Set([429, 500, 502, 503, 504]);

// ── Server load (Dec 2026) ────────────────────────────────────────────────────
//
// The main pages are stored for a few minutes (`revalidate` of each page);
// filtered lists and the search are rendered on request. Either way these
// WooCommerce calls run each time a cached answer expires — once per URL and
// per crawler pass. Three settings keep api.remo.ma light:
//
// 1. DEFAULT_REVALIDATE — how long a WooCommerce answer is reused. It was
//    120 s, so nearly every visit by a crawler (which comes back after more
//    than two minutes) refetched every list of the page. Orders are priced
//    by WooCommerce itself from product_id (api/orders), so a price shown up
//    to 10 minutes late can never be charged. The webhook route
//    (api/revalidate, WooCommerce webhook) clears the 'products' and
//    'categories' tags at once when it is configured.
const DEFAULT_REVALIDATE = 600;

// 2. PRODUCT_FIELDS — WooCommerce only computes the fields it is asked for
//    (WC_REST_Products_V2_Controller::get_product_data). Without `_fields`
//    every product of every list also cost related_ids (related-product
//    queries, i.e. N+1 per list), price_html, permalink, upsells… that
//    transformProduct never reads, and the answers were 3–4× bigger.
//    Keep this list in step with transformProduct below.
export const PRODUCT_FIELDS = [
  'id', 'name', 'slug', 'status', 'featured',
  'description', 'short_description', 'sku',
  'price', 'regular_price', 'stock_quantity', 'stock_status',
  'total_sales', 'weight',
  'date_created', 'date_modified',
  'categories', 'tags', 'images', 'attributes', 'meta_data',
].join(',');
export const CATEGORY_FIELDS = 'id,name,slug,parent,description,image,count,menu_order';

// 3. Logging — a line per WooCommerce call (cache hits included) filled the
//    Hostinger runtime log (≈13 lines per page view). Only slow calls and
//    errors are logged now.
const SLOW_FETCH_MS = 1_500;

/** Cache tag for an endpoint, so api/revalidate can clear products or categories. */
function cacheTags(endpoint: string): string[] {
  return endpoint.startsWith('/products/categories') ? ['categories']
    : endpoint.startsWith('/products') ? ['products']
    : [];
}

// ── Fetch type ────────────────────────────────────────────────────────────────

type FetchOptions = {
  revalidate?: number | false;
  tags?: string[];
};

/** WooCommerce answered with an error status (a timeout has no status). */
class WooCommerceError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'WooCommerceError';
  }
}

/**
 * For lookups of one product or category: null only when WooCommerce says it
 * does not exist. An outage must stay an error — read as "not found", it told
 * Google that real products were gone (404 and noindex, Search Console, Dec 2026).
 */
function nullIfNotFound(err: unknown): null {
  if (err instanceof WooCommerceError && err.status === 404) return null;
  throw err;
}

// ── Core fetcher with timeout + retry ─────────────────────────────────────────

async function wcFetch<T>(
  endpoint: string,
  params: Record<string, string | number | boolean | number[]> = {},
  options: FetchOptions = {}
): Promise<T> {
  try {
    return await wcRequest<T>(endpoint, params, options);
  } catch (err) {
    // The caller may render without this data: don't keep that page for long
    if (!(err instanceof WooCommerceError && err.status === 404)) await storeBriefly();
    throw err;
  }
}

async function wcRequest<T>(
  endpoint: string,
  params: Record<string, string | number | boolean | number[]>,
  options: FetchOptions,
): Promise<T> {
  if (!API_BASE) {
    throw new Error('[remo.ma] WC_API_URL is not set — check Vercel environment variables');
  }

  const auth = Buffer.from(`${CK}:${CS}`).toString('base64');

  // Build query string — arrays become comma-separated for WC REST API
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    qs.set(key, Array.isArray(value) ? value.join(',') : String(value));
  }

  const url = `${API_BASE}${endpoint}${qs.toString() ? `?${qs}` : ''}`;

  const startedAt = Date.now();
  const done = logTimer('wc:fetch', endpoint);
  let lastError: Error | undefined;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    // Exponential back-off before retries (not before first attempt)
    if (attempt > 0) {
      const delay = RETRY_BASE_MS * Math.pow(2, attempt - 1);
      log.warn('wc:fetch', `Retry ${attempt}/${MAX_RETRIES} after ${delay}ms`, { endpoint, error: lastError?.message });
      await new Promise(r => setTimeout(r, delay));
    }

    const controller = new AbortController();
    const timeoutId  = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          Authorization:  `Basic ${auth}`,
          'Content-Type': 'application/json',
          // Host override only for bare-IP WC_API_URL or explicit WC_HOST (see above)
          ...(WC_HOST_OVERRIDE ? { Host: WC_HOST_OVERRIDE } : {}),
          // NOTE: Do NOT add dynamic values (Date.now(), request IDs, etc.) here.
          // Next.js includes headers in the fetch cache key. A changing header
          // produces a unique cache key on every call, destroying both:
          //  1. Request memoization (deduplication within a single render pass)
          //  2. Data Cache (ISR — responses cached between requests)
          // Removing the dynamic header restores full ISR effectiveness.
        },
        next: {
          revalidate: options.revalidate ?? DEFAULT_REVALIDATE,
          tags: options.tags ?? cacheTags(endpoint),
        },
      });

      clearTimeout(timeoutId);

      if (!res.ok) {
        const body = await res.text().catch(() => '');
        const err  = new WooCommerceError(`WC ${res.status} on ${endpoint}: ${body.slice(0, 200)}`, res.status);

        // Retry only on transient server errors (5xx, 429).
        // 4xx errors are client errors (bad params, auth) — retrying never helps.
        // Throw immediately so callers see the error without delay.
        if (RETRYABLE_CODES.has(res.status) && attempt < MAX_RETRIES) {
          lastError = err;
          continue;
        }

        log.error('wc:fetch', 'API returned non-OK status', {
          endpoint, status: res.status, body: body.slice(0, 200),
        });
        throw err;
      }

      const data = await res.json() as T;
      if (attempt > 0 || Date.now() - startedAt >= SLOW_FETCH_MS) {
        done({ status: res.status, attempt });
      }
      return data;

    } catch (err) {
      clearTimeout(timeoutId);

      // WooCommerce answered, and the retries above are used up: asking again
      // would only delay the page
      if (err instanceof WooCommerceError) throw err;

      if (err instanceof Error && err.name === 'AbortError') {
        lastError = new Error(`WC request timed out after ${FETCH_TIMEOUT_MS}ms: ${endpoint}`);
        log.warn('wc:fetch', 'Request timed out', { endpoint, attempt, timeoutMs: FETCH_TIMEOUT_MS });
        if (attempt < MAX_RETRIES) continue;
        throw lastError;
      }

      // Network error (ECONNREFUSED, DNS failure, etc.) — retry
      lastError = err instanceof Error ? err : new Error(String(err));
      if (attempt < MAX_RETRIES) continue;

      log.error('wc:fetch', 'All retries exhausted', {
        endpoint, attempts: attempt + 1, error: lastError.message,
      });
      throw lastError;
    }
  }

  throw lastError ?? new Error(`wcFetch failed: ${endpoint}`);
}

// ── Media URL Rewriter ────────────────────────────────────────────────────────
//
// When remo.ma DNS points to Vercel, WordPress image URLs like
// https://remo.ma/wp-content/uploads/... become broken (they resolve to Vercel).
// This helper swaps the site host with the API host so images are served
// directly from Hostinger (e.g. api.remo.ma/wp-content/uploads/...).

export function mediaUrl(url: string): string {
  if (!url) return url;
  try {
    // ── Host rewrite ───────────────────────────────────────────────────────
    // When remo.ma DNS points to Vercel, WordPress image URLs like
    // https://remo.ma/wp-content/uploads/... resolve to Vercel instead of
    // Hostinger. Swap the site host → API host using simple string replace.
    //
    // IMPORTANT: Do NOT use new URL(url) here — the URL constructor
    // percent-encodes non-ASCII path characters (French/Arabic filenames)
    // and silently skips the host rewrite on malformed/relative URLs.
    // String replace preserves the exact original URL encoding.
    const siteHost = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://remo.ma').host;
    const apiHost  = new URL(API_BASE).host;
    if (siteHost && apiHost && siteHost !== apiHost) {
      return url.replace(`//${siteHost}/`, `//${apiHost}/`);
    }
  } catch { /* ignore malformed env vars */ }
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

  // Extra safety: strip any remaining event handlers or javascript: URIs
  // that could survive the tag-level sanitization (defense in depth)
  const safe = cleaned
    .replace(/\bon\w+\s*=\s*["'][^"']*["']/gi, '')  // onclick="..." etc.
    .replace(/javascript\s*:/gi, '')                   // javascript: URIs
    .replace(/expression\s*\(/gi, '')                  // CSS expression()
    .replace(/vbscript\s*:/gi, '');                     // vbscript: URIs

  // Collapse excessive whitespace / blank lines
  return safe.replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * Image alt text for SEO / Google Images. Many WordPress alts are generic
 * ("Coque", "Coque Iphone 16E"): when the alt is short, the full product
 * name ("Coque Silicone Souple Noir pour iPhone 16e") describes it better.
 */
function usefulAlt(alt: string | undefined, productName: string): string {
  const name  = decodeEntities(productName).trim();
  const clean = decodeEntities(alt ?? '').trim();
  // Same rule as the WordPress catalog tool: a real phrase, not a file name
  const isFileName = !/\s/.test(clean) || /\.(jpe?g|png|webp|gif|avif)$/i.test(clean);
  return clean.length >= 20 && !isFileName ? clean : name;
}

/**
 * Arabic product copy, imported into WooCommerce as custom product meta
 * (CSV columns "Meta: remo_name_ar", "Meta: remo_short_ar", "Meta: remo_desc_ar").
 * REST v3 returns these non-underscore keys in meta_data. Empty → French text.
 */
function arabicMeta(p: Pick<WCProduct, 'meta_data'>, key: 'remo_name_ar' | 'remo_short_ar' | 'remo_desc_ar'): string {
  const value = p.meta_data?.find((m) => m.key === key)?.value;
  return typeof value === 'string' ? value.trim() : '';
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
          fr: categoryNameFr(primaryCat.slug, decodeEntities(primaryCat.name)),
          ar: categoryNameAr(primaryCat.slug, decodeEntities(primaryCat.name)),
        },
        imageUrl: '',
      }
    : undefined;

  // Arabic copy from product meta when the owner has imported it (else French)
  const nameAr  = arabicMeta(p, 'remo_name_ar');
  const shortAr = arabicMeta(p, 'remo_short_ar');
  const descAr  = arabicMeta(p, 'remo_desc_ar');

  return {
    id: String(p.id),
    slug: p.slug,
    name: { fr: decodeEntities(p.name), ar: decodeEntities(nameAr || p.name) },
    description: {
      fr: sanitizeDescription(p.description),
      ar: sanitizeDescription(descAr || p.description),
    },
    shortDescription: {
      fr: sanitizeDescription(p.short_description),
      ar: sanitizeDescription(shortAr || p.short_description),
    },
    price,
    originalPrice: regularPrice > price ? regularPrice : undefined,
    currency: 'MAD',
    images: p.images.map((img, idx) => ({
      id: String(img.id),
      url: mediaUrl(img.src),
      alt: usefulAlt(img.alt, p.name),
      position: idx,
    })),
    categoryId: primaryCat ? String(primaryCat.id) : '',
    category,
    brand: p.meta_data?.find((m) => m.key === '_brand')?.value as string | undefined,
    manufacturer: (p.attributes ?? [])
      .find((a) => /^(marque|brand|fabricant)$/i.test(a.name.trim()))
      ?.options?.[0]?.trim() || undefined,
    sku: p.sku,
    stock: p.stock_quantity ?? (p.stock_status === 'instock' ? 99 : 0),
    status: p.status === 'publish'
      ? p.stock_status === 'instock' ? 'active' : 'out_of_stock'
      : 'inactive',
    // Delivered orders only (meta written by the "Remo Avis vérifiés" plugin).
    // WooCommerce's average_rating also counts reviews without any order.
    ...verifiedRating(p.meta_data),
    isFeatured: p.featured,
    isNew: isRecentlyAdded(p.date_created),
    isBestSeller: p.total_sales > 50,
    salesCount: Number(p.total_sales) || 0,
    weight: parseFloat(p.weight) || undefined,
    tags: p.tags.map((t) => t.slug),
    createdAt: p.date_created,
    updatedAt: p.date_modified,
  };
}

export function transformCategory(c: WCCategory): Category {
  const nameFr = decodeEntities(c.name);
  return {
    id: String(c.id),
    slug: c.slug,
    // WooCommerce has French names and unreviewed descriptions only: the Arabic
    // name, a clearer French one and the reviewed FR/AR copy come from
    // lib/catalog/category-copy.ts
    name: { fr: categoryNameFr(c.slug, nameFr), ar: categoryNameAr(c.slug, nameFr) },
    description: categoryDescription(c.slug, c.description ? decodeEntities(c.description) : ''),
    imageUrl: mediaUrl(c.image?.src ?? ''),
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
    { _fields: PRODUCT_FIELDS, ...query } as Record<string, string | number | boolean | number[]>,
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
        { slug: slugOrId, per_page: 1, _fields: PRODUCT_FIELDS },
        options
      );
      return results[0] ? transformProduct(results[0]) : null;
    }
    const p = await wcFetch<WCProduct>(`/products/${slugOrId}`, { _fields: PRODUCT_FIELDS }, options);
    return transformProduct(p);
  } catch (err) {
    return nullIfNotFound(err);
  }
}

/**
 * Current price of the products of an order, for the "2nd item" offer. Never
 * cached: the discount must match the prices WooCommerce puts on the order at
 * the same moment.
 */
export async function getLivePrices(ids: readonly number[]): Promise<Map<number, number>> {
  const rows = await wcFetch<Pick<WCProduct, 'id' | 'price'>[]>(
    '/products',
    { include: [...ids], per_page: 100, _fields: 'id,price' },
    { revalidate: 0 },
  );
  return new Map(rows.map((p) => [p.id, parseFloat(p.price) || 0]));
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
    // The one request that needs related_ids (WooCommerce computes them only when asked)
    const p = await wcFetch<Pick<WCProduct, 'id' | 'related_ids'>>(`/products/${productId}`, { _fields: 'id,related_ids' });
    if (!p.related_ids?.length) return [];
    return getProducts({ include: p.related_ids.slice(0, limit) });
  } catch {
    return [];
  }
}

export async function searchProducts(
  query: string,
  filters: WCProductsQuery = {},
  /** typing: suggestions for an unfinished query (Arabic search only) */
  { typing = false }: { typing?: boolean } = {},
): Promise<Product[]> {
  if (hasArabic(query)) return searchProductsInArabic(query, filters.per_page ?? 24, typing);
  // As fast for 24 products as for 6, and enough to put the right names first
  const limit    = filters.per_page ?? 24;
  const products = await getProducts({ search: query, status: 'publish', ...filters, per_page: Math.max(limit, 24) });
  return namesFirst(query, products).slice(0, limit);
}

/**
 * WooCommerce never looks at the Arabic names (product meta), so an Arabic
 * query is matched here on every product name (lib/search/arabic-search.ts),
 * then the matching products are loaded, in that order.
 */
async function searchProductsInArabic(query: string, limit: number, typing: boolean): Promise<Product[]> {
  let rows: SearchRow[];
  try {
    rows = await getSearchRows();
  } catch (err) {
    // Without the names, WooCommerce can still find the phone: "ايفون 16" → "iphone 16"
    const { device } = parseQuery(query);
    if (!device) throw err;
    return getProducts({ search: device, status: 'publish', per_page: limit });
  }

  const ids = searchRows(query, rows, { typing }).slice(0, limit).map(row => Number(row.id));
  if (!ids.length) return [];
  const products = await getProducts({ include: ids, status: 'publish', per_page: ids.length });
  const position = new Map(ids.map((id, i) => [String(id), i]));
  return products.sort((a, b) => (position.get(a.id) ?? 0) - (position.get(b.id) ?? 0));
}

let searchRowsInFlight: Promise<SearchRow[]> | undefined;

/**
 * Both names, stock and sales of every published product, for the Arabic
 * search. Cached one hour under its own tag: the product webhook does not
 * clear it, so a search never waits for the whole list again (an old copy is
 * served while the new one loads). Prices and stock shown to the shopper come
 * from the products loaded afterwards.
 */
function getSearchRows(): Promise<SearchRow[]> {
  // One load for all the requests sent while the shopper types
  searchRowsInFlight ??= loadSearchRows().finally(() => { searchRowsInFlight = undefined; });
  return searchRowsInFlight;
}

async function loadSearchRows(): Promise<SearchRow[]> {
  type Row = Pick<WCProduct, 'id' | 'name' | 'meta_data'>
    & { stock_status?: string; total_sales?: number | string };
  const PER_PAGE = 100;
  const PARALLEL = 3;   // nine pages one after the other take 15 s on a cold cache
  const rows: SearchRow[] = [];

  for (let first = 1; first <= 30; first += PARALLEL) {
    const batches = await Promise.all(
      Array.from({ length: PARALLEL }, (_, i) => wcFetch<Row[]>(
        '/products',
        {
          per_page: PER_PAGE, page: first + i, status: 'publish', orderby: 'id', order: 'asc',
          _fields: 'id,name,stock_status,total_sales,meta_data', include_meta: 'remo_name_ar',
        },
        { revalidate: 3600, tags: ['search-rows'] },
      )),
    );
    for (const p of batches.flat()) {
      rows.push({
        id:      String(p.id),
        name:    decodeEntities(p.name),
        nameAr:  decodeEntities(arabicMeta(p, 'remo_name_ar')) || undefined,
        inStock: p.stock_status !== 'outofstock',
        sales:   Number(p.total_sales) || 0,
      });
    }
    if (batches.some(batch => batch.length < PER_PAGE)) break;
  }
  return rows;
}

export interface ProductLink {
  id:          string;
  name:        string;
  slug:        string;
  categoryIds: string[];
}

/**
 * Every published product as { name, slug, categories } — a light request
 * (WordPress `_fields`), for the HTML site map. Cached one hour.
 */
export async function getProductLinks(options: FetchOptions = {}): Promise<ProductLink[]> {
  type Row = { id: number; name: string; slug: string; categories?: { id: number }[] };
  const PER_PAGE = 100;
  const all: ProductLink[] = [];

  for (let page = 1; page <= MAX_CATALOG_PAGES; page++) {
    const batch = await wcFetch<Row[]>(
      '/products',
      { per_page: PER_PAGE, page, status: 'publish', orderby: 'title', order: 'asc', _fields: 'id,name,slug,categories' },
      { revalidate: 3600, ...options },
    );
    for (const p of batch) {
      if (!p.slug) continue;
      all.push({
        id:          String(p.id),
        name:        decodeEntities(p.name),
        slug:        p.slug,
        categoryIds: (p.categories ?? []).map(c => String(c.id)),
      });
    }
    if (batch.length < PER_PAGE) break;
  }
  return all;
}

/**
 * Every published product as { id, name, slug, price, stock } — a light
 * request (WordPress `_fields`) for the device index (lib/catalog/
 * device-index.ts): device pages, their hub, the sitemap and llms.txt.
 * Cached one hour.
 */
export async function getCatalogRows(options: FetchOptions = {}): Promise<CatalogRow[]> {
  type Row = { id: number; name: string; slug: string; price?: string; stock_status?: string };
  const PER_PAGE = 100;
  const all: CatalogRow[] = [];

  for (let page = 1; page <= MAX_CATALOG_PAGES; page++) {
    const batch = await wcFetch<Row[]>(
      '/products',
      { per_page: PER_PAGE, page, status: 'publish', orderby: 'id', order: 'asc', _fields: 'id,name,slug,price,stock_status' },
      { revalidate: 3600, ...options },
    );
    for (const p of batch) {
      if (!p.slug) continue;
      all.push({
        id:      String(p.id),
        name:    decodeEntities(p.name),
        slug:    p.slug,
        price:   parseFloat(p.price ?? '') || 0,
        inStock: p.stock_status === 'instock',
      });
    }
    if (batch.length < PER_PAGE) break;
  }
  return all;
}

/**
 * Every published product of one category as { id, name } (best sellers
 * first) — a light request (WordPress `_fields`) used by the phone-model
 * filter of category pages. Cached one hour.
 */
export async function getCategoryProductNames(
  categoryId: string | number,
  options: FetchOptions = {},
): Promise<{ id: string; name: string }[]> {
  type Row = { id: number; name: string };
  const PER_PAGE = 100;
  const all: { id: string; name: string }[] = [];

  for (let page = 1; page <= MAX_CATALOG_PAGES; page++) {
    const batch = await wcFetch<Row[]>(
      '/products',
      { category: String(categoryId), per_page: PER_PAGE, page, status: 'publish', orderby: 'popularity', order: 'desc', _fields: 'id,name' },
      { revalidate: 3600, ...options },
    );
    for (const p of batch) all.push({ id: String(p.id), name: decodeEntities(p.name) });
    if (batch.length < PER_PAGE) break;
  }
  return all;
}

// ── Categories ────────────────────────────────────────────────────────────────

export async function getCategories(
  query: WCCategoriesQuery = {},
  options: FetchOptions = {}
): Promise<Category[]> {
  const wc = await wcFetch<WCCategory[]>(
    '/products/categories',
    { hide_empty: false, _fields: CATEGORY_FIELDS, ...query } as Record<string, string | number | boolean | number[]>,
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
      { slug, per_page: 1, _fields: CATEGORY_FIELDS },
      { revalidate: 3600, ...options }
    );
    return results[0] ? transformCategory(results[0]) : null;
  } catch (err) {
    return nullIfNotFound(err);
  }
}

export async function getSubcategoriesByParent(
  parentId: string | number,
  options: FetchOptions = {}
): Promise<Category[]> {
  try {
    const results = await wcFetch<WCCategory[]>(
      '/products/categories',
      { parent: String(parentId), hide_empty: false, per_page: 100, _fields: CATEGORY_FIELDS },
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
      { parent: 0, hide_empty: false, per_page: limit, orderby: 'id', order: 'asc', _fields: CATEGORY_FIELDS },
      { revalidate: 3600, ...options }
    );
    return results.map(transformCategory);
  } catch {
    return [];
  }
}


// ── Product Reviews ───────────────────────────────────────────────────────────

const REVIEW_FIELDS = 'id,date_created,review,rating,reviewer,remo';

/**
 * Published reviews of a product, newest first — only those proven by a
 * delivered order (`remo.delivered`, added by the "Remo Avis vérifiés"
 * WordPress plugin). Without the plugin the list is empty.
 */
export async function getProductReviews(
  productId: string | number,
  options: FetchOptions = {},
): Promise<ProductReview[]> {
  try {
    const rows = await wcFetch<WCReviewRow[]>(
      '/products/reviews',
      {
        product:  String(productId),
        per_page: 100,
        status:   'approved',
        order:    'desc',
        // WC /products/reviews only accepts: date | date_gmt | id
        orderby:  'date',
        _fields:  REVIEW_FIELDS,
      },
      options,
    );
    return toProductReviews(rows, mediaUrl);
  } catch {
    return [];
  }
}

// ── Strategic nav slugs ───────────────────────────────────────────────────────
// Authoritative list of top-navigation categories.
// Used as fallback when WooCommerce parent:0 returns fewer than expected
// (e.g. categories accidentally saved with a non-zero parent in WC admin).
export const STRATEGIC_NAV_SLUGS = [
  'smartphones',
  'protection',
  'charge-connectivite',
  'audio',
  'gaming',
  'tablettes',
  'informatique',
];

/**
 * getNavCategories — the ONLY function to use for top navigation.
 *
 * Two-step strategy:
 * 1. Fetch parent:0 categories (hide_empty: false).
 * 2. If fewer than minExpected return, also fetch each strategic slug
 *    individually — handles categories accidentally set with parent != 0 in WC.
 *
 * Results are merged (no duplicates) and sorted by menu_order.
 */
export async function getNavCategories(
  minExpected = STRATEGIC_NAV_SLUGS.length,
  options: FetchOptions = {}
): Promise<Category[]> {
  const revalidate = options.revalidate ?? 3600;

  // Step 1 — standard top-level fetch
  const topLevel = await getCategories(
    { per_page: 50, parent: 0, orderby: 'id', order: 'asc', hide_empty: false },
    { revalidate }
  ).catch(() => [] as Category[]);

  if (topLevel.length >= minExpected) return topLevel;

  // Step 2 — slug-based fallback
  const bySlug = await Promise.all(
    STRATEGIC_NAV_SLUGS.map((slug) =>
      getCategoryBySlug(slug, { revalidate }).catch(() => null)
    )
  );
  const slugResults = bySlug.filter(Boolean) as Category[];

  const topLevelIds = new Set(topLevel.map((c) => c.id));
  const merged = [
    ...topLevel,
    ...slugResults.filter((c) => !topLevelIds.has(c.id)),
  ];
  merged.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  return merged;
}
