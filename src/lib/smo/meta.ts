/**
 * SMO — Enhanced Social Meta Builders
 *
 * Augments Next.js Metadata with rich social signals:
 * - Pinterest vertical (2:3) images
 * - TikTok-aware description formatting
 * - Story-format image references
 * - Campaign UTM parameters
 */

import type { Metadata } from 'next';

const BASE_URL = 'https://remo.ma';

export interface PageSMOMeta {
  locale:      string;
  path:        string;         // e.g. '/fr/product/iphone-16'
  title:       string;         // plain title
  description: string;         // max 160 chars, hook-first
  imageUrl?:   string;         // primary OG image
  imageAlt?:   string;
  type?:       'website' | 'product' | 'article';
  keywords?:   string[];
  price?:      number;         // for product Rich Pins
  sku?:        string;
  inStock?:    boolean;
  publishedAt?: string;        // ISO — for articles
  updatedAt?:   string;
  author?:     string;
}

// ── Base social meta builder ──────────────────────────────────────────────────

export function buildSocialMeta(meta: PageSMOMeta): Partial<Metadata> {
  const isAr   = meta.locale === 'ar';
  const absUrl = `${BASE_URL}${meta.path}`;
  const frPath = meta.path.replace(/^\/ar\//, '/fr/').replace(/^\/ar$/, '/fr');
  const arPath = meta.path.replace(/^\/fr\//, '/ar/').replace(/^\/fr$/, '/ar');

  const images = meta.imageUrl
    ? [{
        url:    meta.imageUrl,
        width:  1200,
        height: 630,
        alt:    meta.imageAlt ?? meta.title,
        type:   'image/jpeg' as const,
      }]
    : [];

  const result: Partial<Metadata> = {
    title:       meta.title,
    description: meta.description,
    keywords:    meta.keywords,
    alternates: {
      canonical: meta.path,
      languages: {
        fr: frPath,
        ar: arPath,
      },
    },
    openGraph: {
      title:       meta.title,
      description: meta.description,
      url:         absUrl,
      siteName:    'Remo.ma',
      locale:      isAr ? 'ar_MA' : 'fr_MA',
      type:        (meta.type === 'article' ? 'article' : 'website') as 'website' | 'article',
      images,
    },
    twitter: {
      card:        'summary_large_image',
      site:        '@remo_ma',
      creator:     '@remo_ma',
      title:       meta.title,
      description: meta.description,
      images: meta.imageUrl
        ? [{ url: meta.imageUrl, width: 1200, height: 628, alt: meta.imageAlt ?? meta.title }]
        : [],
    },
  };

  // Product Rich Pins (Pinterest + Facebook Product)
  if (meta.type === 'product' && meta.price !== undefined) {
    result.other = {
      'og:type':                  'product',
      'product:price:amount':     String(meta.price),
      'product:price:currency':   'MAD',
      'product:availability':     meta.inStock !== false ? 'in stock' : 'out of stock',
      'product:condition':        'new',
      ...(meta.sku ? { 'product:retailer_item_id': meta.sku } : {}),
    };
  }

  // Article meta
  if (meta.type === 'article') {
    const og = result.openGraph as Record<string, unknown>;
    if (meta.publishedAt) og['publishedTime'] = meta.publishedAt;
    if (meta.updatedAt)   og['modifiedTime']  = meta.updatedAt;
    if (meta.author)      og['authors']       = [meta.author];
  }

  return result;
}

// ── Campaign UTM builder ──────────────────────────────────────────────────────

export interface UTMParams {
  source:   'instagram' | 'tiktok' | 'facebook' | 'whatsapp' | 'twitter' | 'pinterest' | 'email';
  medium:   'social' | 'story' | 'reel' | 'post' | 'bio' | 'email';
  campaign: string;   // e.g. 'ramadan-2025', 'black-friday'
  content?: string;   // e.g. 'product-card', 'story-swipe'
}

export function buildUTMUrl(baseUrl: string, utm: UTMParams): string {
  const params = new URLSearchParams({
    utm_source:   utm.source,
    utm_medium:   utm.medium,
    utm_campaign: utm.campaign,
    ...(utm.content ? { utm_content: utm.content } : {}),
  });
  const sep = baseUrl.includes('?') ? '&' : '?';
  return `${baseUrl}${sep}${params.toString()}`;
}

// ── Social-optimised description hook builder ─────────────────────────────────

/**
 * Converts a plain description into a social-hook-first format.
 * Puts the most engaging fact first for feeds.
 */
export function buildSocialHook(
  name: string,
  price: number,
  locale: 'fr' | 'ar',
  extras?: { discount?: number; reviewScore?: number },
): string {
  const priceStr = price.toLocaleString(locale === 'ar' ? 'ar-MA' : 'fr-MA');

  if (locale === 'fr') {
    const hook = extras?.discount
      ? `-${extras.discount}% — `
      : extras?.reviewScore
        ? `⭐ ${extras.reviewScore}/5 — `
        : '';
    return `${hook}${name} à ${priceStr} MAD. Livraison rapide partout au Maroc, paiement à la livraison disponible.`;
  }

  const hook = extras?.discount
    ? `خصم ${extras.discount}٪ — `
    : extras?.reviewScore
      ? `⭐ ${extras.reviewScore}/5 — `
      : '';
  return `${hook}${name} بـ${priceStr} درهم. توصيل سريع لجميع مدن المغرب، الدفع عند الاستلام متاح.`;
}
