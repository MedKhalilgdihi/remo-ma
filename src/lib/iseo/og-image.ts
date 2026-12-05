/**
 * REMO.MA -- ISEO OpenGraph & Social Image Builder
 *
 * Generates optimised OG/Twitter/Pinterest image metadata for:
 * - Product pages (product photo with price and brand)
 * - Category pages (category hero image)
 * - Brand taxonomy pages (brand logo/hero)
 * - Homepage / fallback (site OG image)
 *
 * Dimension strategy:
 *   OG primary:    1200 x 630  (Facebook, LinkedIn, WhatsApp)
 *   Twitter card:  1200 x 628  (summary_large_image)
 *   Pinterest:     1000 x 1500 (2:3 vertical — higher engagement)
 *   Square:        1200 x 1200 (Instagram, iMessage)
 *
 * Pinterest best practices:
 *   - 2:3 ratio preferred
 *   - Include text overlay mentioning price (done via OG description)
 *   - Rich Pins enabled via product schema
 *   - og:price:amount and og:price:currency meta tags
 */

import type { Product, Category } from '@/types';
import type { ResolvedEntity } from '@/lib/taxonomy/types';
import { buildOgAlt, buildCategoryAlt, buildTaxonomyAlt } from './alt-text';

const BASE_URL   = 'https://remo.ma';
const DEFAULT_OG = `${BASE_URL}/og/default.jpg`;  // static fallback

// ---- Types ------------------------------------------------------------------

export interface OgImageMeta {
  url:    string;
  width:  number;
  height: number;
  alt:    string;
  type?:  string;
}

export interface SocialImageSet {
  primary:   OgImageMeta;    // 1200x630 — OG default
  square?:   OgImageMeta;    // 1200x1200 — Instagram / iMessage
  pinterest?: OgImageMeta;   // 1000x1500 — Pinterest
}

export interface ProductSocialMeta {
  images:        OgImageMeta[];        // for Next.js openGraph.images
  twitterImages: OgImageMeta[];        // for Next.js twitter.images
  articleTags?:  string[];             // og:article:tag equivalents
  // Pinterest Rich Pin signals (product type)
  productMeta: {
    price:    number;
    currency: string;
    availability: 'in stock' | 'out of stock';
    condition: 'new';
    retailerItemId: string;
  };
}

// ---- Helpers ----------------------------------------------------------------

/**
 * Pick the best product image for social sharing.
 * Prefers the first image (main shot). Falls back to default OG.
 */
function pickProductImage(product: Product): string {
  return product.images[0]?.url ?? DEFAULT_OG;
}

/**
 * Build a resized image URL — for WooCommerce images, append size hints.
 * WooCommerce generates thumbnails at standard sizes automatically.
 * We request the largest available and let Next.js/OG image optimize.
 */
function buildSizedUrl(url: string, width: number, _height: number): string {
  // WooCommerce thumbnails: replace -WxH suffix or add size query
  // e.g. image-300x300.jpg -> image-1200x1200.jpg (if available)
  // For safety, use the original URL (WC serves original for large sizes)
  const cleaned = url.replace(/-\d+x\d+\./, '.');
  return cleaned || url;
}

// ---- Product social meta ---------------------------------------------------

/**
 * Build complete social image metadata for a product page.
 */
export function buildProductSocialMeta(
  product: Product,
  locale: 'fr' | 'ar' = 'fr',
): ProductSocialMeta {
  const imageUrl = pickProductImage(product);
  const alt      = buildOgAlt(product, locale);

  // Primary OG (1200x630)
  const primary: OgImageMeta = {
    url:    buildSizedUrl(imageUrl, 1200, 630),
    width:  1200,
    height: 630,
    alt,
    type:   'image/jpeg',
  };

  // Square (1200x1200) — use original product image as-is (usually square)
  const square: OgImageMeta = {
    url:    imageUrl,
    width:  1200,
    height: 1200,
    alt,
    type:   'image/jpeg',
  };

  return {
    images:        [primary, square],
    twitterImages: [primary],
    articleTags:   [
      product.brand ?? '',
      product.category?.name.fr ?? '',
      'Maroc',
      'livraison Maroc',
    ].filter(Boolean),
    productMeta: {
      price:          product.price,
      currency:       'MAD',
      availability:   product.stock > 0 ? 'in stock' : 'out of stock',
      condition:      'new',
      retailerItemId: product.sku,
    },
  };
}

// ---- Category social meta --------------------------------------------------

export function buildCategorySocialMeta(
  category: Category,
  locale: 'fr' | 'ar' = 'fr',
): OgImageMeta[] {
  const url = category.imageUrl || DEFAULT_OG;
  const alt = buildCategoryAlt(category, locale);
  return [
    { url, width: 1200, height: 630, alt, type: 'image/jpeg' },
    { url, width: 1200, height: 1200, alt, type: 'image/jpeg' },
  ];
}

// ---- Taxonomy social meta --------------------------------------------------

export function buildTaxonomySocialMeta(
  entity: ResolvedEntity,
  imageUrl: string | null,
  locale: 'fr' | 'ar' = 'fr',
): OgImageMeta[] {
  const url = imageUrl || DEFAULT_OG;
  const alt = buildTaxonomyAlt(entity, locale);
  return [
    { url, width: 1200, height: 630, alt, type: 'image/jpeg' },
  ];
}

// ---- Pinterest meta helpers ------------------------------------------------

/**
 * Build Pinterest-specific meta tags as a key-value map.
 * These are injected as <meta> tags in the page <head>.
 */
export function buildPinterestMeta(product: Product): Record<string, string> {
  const image = pickProductImage(product);
  return {
    // Pinterest Rich Pins product data
    'og:type':              'product',
    'product:price:amount': String(product.price),
    'product:price:currency': 'MAD',
    'product:availability':  product.stock > 0 ? 'in stock' : 'out of stock',
    'product:condition':      'new',
    'product:retailer_item_id': product.sku,
    // Pinterest image pin
    'pinterest:description':  `${product.name.fr} | ${product.price} MAD au Maroc | Remo.ma`,
    'pinterest:media':        image,
  };
}

// ---- Twitter card helpers --------------------------------------------------

/**
 * Build the Twitter card metadata object for Next.js Metadata API.
 */
export function buildTwitterCardMeta(
  product: Product,
  locale: 'fr' | 'ar' = 'fr',
) {
  const image = pickProductImage(product);
  const name  = locale === 'ar' ? product.name.ar : product.name.fr;

  return {
    card:        'summary_large_image' as const,
    title:       `${name} | Remo.ma`,
    description: locale === 'ar'
      ? `${product.price} درهم - التوصيل لجميع مدن المغرب`
      : `${product.price} MAD - Livraison partout au Maroc`,
    images: [{
      url:    image,
      width:  1200,
      height: 628,
      alt:    buildOgAlt(product, locale),
    }],
    site:    '@remo_ma',
    creator: '@remo_ma',
  };
}

// ---- Default site OG image -------------------------------------------------

export function buildDefaultOgImages(locale: 'fr' | 'ar' = 'fr'): OgImageMeta[] {
  const alt = locale === 'ar'
    ? 'Remo.ma - تسوق الإلكترونيات والهواتف بأفضل الأسعار في المغرب'
    : 'Remo.ma - Shopping électronique et smartphones aux meilleurs prix au Maroc';

  return [
    { url: DEFAULT_OG, width: 1200, height: 630, alt, type: 'image/jpeg' },
  ];
}
