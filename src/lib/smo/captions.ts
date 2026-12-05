/**
 * SMO — Social Caption Generator
 *
 * Generates platform-optimised captions for products, guides, and campaigns.
 * Supports FR + AR, with Morocco-specific idioms and trust signals.
 *
 * Usage:
 *   buildProductCaption(product, 'fr', 'instagram') → FR Instagram caption
 *   buildProductCaption(product, 'ar', 'whatsapp')  → AR WhatsApp message
 */

import type { Product } from '@/types';
import type { BuyingGuide } from '@/lib/eeat/types';

export type SocialPlatform =
  | 'instagram'
  | 'tiktok'
  | 'facebook'
  | 'whatsapp'
  | 'twitter'
  | 'pinterest';

export type CaptionLocale = 'fr' | 'ar';

// ── Product captions ──────────────────────────────────────────────────────────

export function buildProductCaption(
  product: Product,
  locale: CaptionLocale,
  platform: SocialPlatform,
): string {
  const name   = locale === 'ar' ? product.name.ar  : product.name.fr;
  const price  = product.price.toLocaleString(locale === 'ar' ? 'ar-MA' : 'fr-MA');
  const brand  = product.brand ?? '';
  const inStock = product.stock > 0;

  if (locale === 'fr') {
    const base = `✨ ${name}\n\n💰 Prix : ${price} MAD${product.originalPrice ? ` ~~${product.originalPrice} MAD~~` : ''}\n${brand ? `🏷️ Marque : ${brand}\n` : ''}${inStock ? '✅ En stock' : '⏳ Sur commande'} — Livraison partout au Maroc\n💳 Paiement à la livraison disponible`;

    if (platform === 'instagram') {
      return `${base}\n\n👉 Commande sur Remo.ma (lien en bio)\n\n${buildHashtags('fr', product.category?.slug)}`;
    }
    if (platform === 'tiktok') {
      return `${name} à ${price} MAD 🔥 Livraison au Maroc! 🇲🇦\n\n${buildHashtags('fr', product.category?.slug, 'tiktok')}`;
    }
    if (platform === 'whatsapp') {
      return `🛒 *${name}*\n💰 *${price} MAD*\n${brand ? `🏷️ ${brand}\n` : ''}✅ Livraison à domicile au Maroc\n💳 Paiement à la livraison\n\n👉 Voir sur Remo.ma`;
    }
    if (platform === 'pinterest') {
      return `${name} — ${price} MAD | Livraison au Maroc | Remo.ma | ${product.category?.name.fr ?? 'Shopping'}`;
    }
    return base;
  }

  // Arabic
  const base = `✨ ${name}\n\n💰 السعر: ${price} درهم${product.originalPrice ? ` ~~${product.originalPrice} درهم~~` : ''}\n${brand ? `🏷️ الماركة: ${brand}\n` : ''}${inStock ? '✅ متوفر في المخزون' : '⏳ على الطلب'} — التوصيل لجميع مدن المغرب\n💳 الدفع عند الاستلام متاح`;

  if (platform === 'instagram') {
    return `${base}\n\n👉 اطلب من Remo.ma (الرابط في البايو)\n\n${buildHashtags('ar', product.category?.slug)}`;
  }
  if (platform === 'tiktok') {
    return `${name} بـ${price} درهم 🔥 توصيل في المغرب! 🇲🇦\n\n${buildHashtags('ar', product.category?.slug, 'tiktok')}`;
  }
  if (platform === 'whatsapp') {
    return `🛒 *${name}*\n💰 *${price} درهم*\n${brand ? `🏷️ ${brand}\n` : ''}✅ التوصيل للمنزل في المغرب\n💳 الدفع عند الاستلام\n\n👉 شاهد على Remo.ma`;
  }
  if (platform === 'pinterest') {
    return `${name} — ${price} درهم | توصيل للمغرب | Remo.ma | ${product.category?.name.ar ?? 'تسوق'}`;
  }
  return base;
}

// ── Guide captions ────────────────────────────────────────────────────────────

export function buildGuideCaption(
  guide: BuyingGuide,
  locale: CaptionLocale,
  platform: SocialPlatform,
): string {
  const title  = locale === 'ar' ? guide.title.ar  : guide.title.fr;
  const sub    = locale === 'ar' ? guide.subtitle.ar : guide.subtitle.fr;
  const time   = guide.readingTime;

  if (locale === 'fr') {
    const base = `📖 ${title}\n\n${sub}\n\n⏱️ ${time} min de lecture | Testé par nos experts au Maroc`;
    if (platform === 'instagram') {
      return `${base}\n\n👉 Guide complet sur Remo.ma (lien en bio)\n\n${buildHashtags('fr', guide.category, 'guide')}`;
    }
    if (platform === 'whatsapp') {
      return `📖 *${title}*\n\n${sub}\n\n⏱️ ${time} min de lecture\n👉 Lire sur Remo.ma/guide/${guide.slug}`;
    }
    return `${base}\n\n👉 remo.ma/guide/${guide.slug}`;
  }

  const base = `📖 ${title}\n\n${sub}\n\n⏱️ ${time} دقائق للقراءة | مُختبَر من خبرائنا في المغرب`;
  if (platform === 'instagram') {
    return `${base}\n\n👉 الدليل الكامل على Remo.ma (الرابط في البايو)\n\n${buildHashtags('ar', guide.category, 'guide')}`;
  }
  if (platform === 'whatsapp') {
    return `📖 *${title}*\n\n${sub}\n\n⏱️ ${time} دقائق للقراءة\n👉 اقرأ على Remo.ma/guide/${guide.slug}`;
  }
  return `${base}\n\n👉 remo.ma/guide/${guide.slug}`;
}

// ── Hashtag generator ─────────────────────────────────────────────────────────

const HASHTAGS: Record<string, { fr: string[]; ar: string[] }> = {
  smartphones: {
    fr: ['#Smartphone', '#Maroc', '#TechMaroc', '#iPhone', '#Samsung', '#Android', '#Prix', '#Remo_ma', '#shopping'],
    ar: ['#هاتف_ذكي', '#المغرب', '#تكنولوجيا_المغرب', '#سامسونج', '#ايفون', '#تسوق', '#Remo_ma'],
  },
  laptops: {
    fr: ['#Laptop', '#PC', '#Maroc', '#TechMaroc', '#Bureau', '#Informatique', '#Remo_ma'],
    ar: ['#حاسوب', '#المغرب', '#تكنولوجيا', '#ابتوب', '#Remo_ma'],
  },
  audio: {
    fr: ['#Ecouteurs', '#Casque', '#Audio', '#Maroc', '#Musique', '#Remo_ma'],
    ar: ['#سماعات', '#موسيقى', '#المغرب', '#Remo_ma'],
  },
  guide: {
    fr: ['#Guide', '#Achat', '#Conseil', '#Maroc', '#Remo_ma', '#shopping'],
    ar: ['#دليل_الشراء', '#نصائح', '#المغرب', '#Remo_ma', '#تسوق'],
  },
  default: {
    fr: ['#Maroc', '#Shopping', '#Remo_ma', '#Ecommerce', '#Livraison', '#Morocco'],
    ar: ['#المغرب', '#تسوق', '#Remo_ma', '#اونلاين', '#توصيل'],
  },
};

const TIKTOK_EXTRA: Record<CaptionLocale, string[]> = {
  fr: ['#fyp', '#pourtoi', '#viral', '#MarocTiktok', '#TikTokMaroc', '#decouverte'],
  ar: ['#fyp', '#تيك_توك_المغرب', '#viral', '#ترند', '#اكسبلور'],
};

export function buildHashtags(
  locale: CaptionLocale,
  category?: string,
  mode: 'default' | 'tiktok' | 'guide' = 'default',
): string {
  const key    = mode === 'guide' ? 'guide' : (category ?? 'default');
  const set    = HASHTAGS[key] ?? HASHTAGS.default;
  const tags   = [...(set[locale] ?? [])];

  if (mode === 'tiktok') {
    tags.push(...TIKTOK_EXTRA[locale]);
  }

  return tags.join(' ');
}
