/**
 * SMO — Share URL Builders
 *
 * Builds platform-specific share URLs for products, guides, and campaigns.
 * Used by ShareButton and WhatsAppShare components.
 */

import { getPublicWhatsAppNumber } from '@/lib/geo/facts';

const BASE_URL = 'https://remo.ma';

export interface ShareTarget {
  url:     string;   // canonical page URL
  title:   string;   // page title / product name
  text?:   string;   // share body (caption)
  image?:  string;   // product image URL (for WhatsApp preview)
}

// ── WhatsApp ──────────────────────────────────────────────────────────────────

export function buildWhatsAppUrl(target: ShareTarget): string {
  const text = [
    target.title,
    target.text ? `\n${target.text}` : '',
    `\n\n🔗 ${target.url}`,
  ].join('').trim();

  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

/**
 * WhatsApp click-to-chat (direct to Remo.ma support)
 */
export function buildWhatsAppSupportUrl(
  locale: string,
  productName?: string,
): string {
  const msg = locale === 'ar'
    ? `مرحباً، أريد الاستفسار عن: ${productName ?? 'منتج'}`
    : `Bonjour, je voudrais me renseigner sur : ${productName ?? 'un produit'}`;

  // Real number only (NEXT_PUBLIC_WHATSAPP_NUMBER). Without one, fall back to
  // the generic WhatsApp share sheet instead of a placeholder number.
  const number = getPublicWhatsAppNumber();
  return number
    ? `https://wa.me/${number}?text=${encodeURIComponent(msg)}`
    : `https://wa.me/?text=${encodeURIComponent(msg)}`;
}

// ── Facebook ──────────────────────────────────────────────────────────────────

export function buildFacebookUrl(pageUrl: string): string {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`;
}

// ── X / Twitter ───────────────────────────────────────────────────────────────

export function buildXUrl(target: ShareTarget, hashtags?: string[]): string {
  const params = new URLSearchParams({
    text: target.title + (target.text ? `\n${target.text}` : ''),
    url:  target.url,
    ...(hashtags?.length ? { hashtags: hashtags.join(',') } : {}),
  });
  return `https://twitter.com/intent/tweet?${params.toString()}`;
}

// ── Pinterest ─────────────────────────────────────────────────────────────────

export function buildPinterestUrl(target: ShareTarget): string {
  const params = new URLSearchParams({
    url:         target.url,
    description: target.title + (target.text ? ` — ${target.text}` : ''),
    ...(target.image ? { media: target.image } : {}),
  });
  return `https://pinterest.com/pin/create/button/?${params.toString()}`;
}

// ── Telegram ──────────────────────────────────────────────────────────────────

export function buildTelegramUrl(target: ShareTarget): string {
  const params = new URLSearchParams({
    url:  target.url,
    text: target.title,
  });
  return `https://t.me/share/url?${params.toString()}`;
}

// ── Product share target builder ──────────────────────────────────────────────

export function buildProductShareTarget(
  product: { name: { fr: string; ar: string }; price: number; slug: string; images: { url: string }[] },
  locale: string,
): ShareTarget {
  const isAr = locale === 'ar';
  const name = isAr ? product.name.ar : product.name.fr;
  const url  = `${BASE_URL}/${locale}/product/${product.slug}`;

  return {
    url,
    title: name,
    text:  isAr
      ? `${product.price.toLocaleString()} درهم — التوصيل لجميع مدن المغرب 🇲🇦`
      : `${product.price.toLocaleString()} MAD — Livraison partout au Maroc 🇲🇦`,
    image: product.images[0]?.url,
  };
}

// ── Guide share target builder ────────────────────────────────────────────────

export function buildGuideShareTarget(
  guide: { title: { fr: string; ar: string }; slug: string; readingTime: number },
  locale: string,
): ShareTarget {
  const isAr = locale === 'ar';
  return {
    url:   `${BASE_URL}/${locale}/guide/${guide.slug}`,
    title: isAr ? guide.title.ar : guide.title.fr,
    text:  isAr
      ? `دليل الشراء الشامل — ${guide.readingTime} دقائق للقراءة`
      : `Guide d'achat complet — ${guide.readingTime} min de lecture`,
  };
}
