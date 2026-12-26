/**
 * lib/catalog/phone-brands.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Turns WooCommerce case categories ("Coques iPhone", "Pochette Xiaomi"…)
 * into shopper-facing labels in French and Arabic.
 *
 * WooCommerce stores no Arabic category names, so the Arabic label is
 * composed from the slug (type + brand). Pure functions — server or client.
 */

import type { Category } from '@/types';
import type { BrandLogoId } from './brand-logos';

interface PhoneBrand {
  /** Substring searched in the category slug */
  key:   string;
  fr:    string;
  ar:    string;
  /** Brand colour, used as a small accent only */
  color: string;
  /** One-colour logo (lib/catalog/brand-logos.ts); none → photo tile */
  logo?: BrandLogoId;
}

const PHONE_BRANDS: readonly PhoneBrand[] = [
  { key: 'iphone',   fr: 'iPhone',       ar: 'آيفون',      color: '#1D1D1F', logo: 'apple' },
  { key: 'apple',    fr: 'iPhone',       ar: 'آيفون',      color: '#1D1D1F', logo: 'apple' },
  { key: 'samsung',  fr: 'Samsung',      ar: 'سامسونج',    color: '#1428A0', logo: 'samsung' },
  { key: 'redmi',    fr: 'Redmi',        ar: 'ريدمي',      color: '#FF6900', logo: 'xiaomi' },
  { key: 'xiaomi',   fr: 'Xiaomi',       ar: 'شاومي',      color: '#FF6900', logo: 'xiaomi' },
  { key: 'honor',    fr: 'Honor',        ar: 'أونر',       color: '#2B2B2B', logo: 'honor' },
  { key: 'oppo',     fr: 'Oppo',         ar: 'أوبو',       color: '#1BA784', logo: 'oppo' },
  { key: 'realme',   fr: 'Realme',       ar: 'ريلمي',      color: '#D9A400', logo: 'realme' },
  { key: 'oneplus',  fr: 'OnePlus',      ar: 'ون بلس',     color: '#EB0028', logo: 'oneplus' },
  { key: 'google',   fr: 'Google Pixel', ar: 'جوجل بكسل',  color: '#4285F4', logo: 'google' },
  { key: 'pixel',    fr: 'Google Pixel', ar: 'جوجل بكسل',  color: '#4285F4', logo: 'google' },
  { key: 'huawei',   fr: 'Huawei',       ar: 'هواوي',      color: '#C7000B', logo: 'huawei' },
  { key: 'motorola', fr: 'Motorola',     ar: 'موتورولا',   color: '#5C92FA', logo: 'motorola' },
  { key: 'vivo',     fr: 'Vivo',         ar: 'فيفو',       color: '#415FFF', logo: 'vivo' },
  { key: 'tecno',    fr: 'Tecno',        ar: 'تكنو',       color: '#0057B8' },
  { key: 'infinix',  fr: 'Infinix',      ar: 'إنفينكس',    color: '#2B2B2B' },
  { key: 'nothing',  fr: 'Nothing',      ar: 'نوثينغ',     color: '#2B2B2B' },
  { key: 'sony',     fr: 'Sony',         ar: 'سوني',       color: '#1D1D1F' },
  { key: 'nokia',    fr: 'Nokia',        ar: 'نوكيا',      color: '#124191' },
  { key: 'asus',     fr: 'Asus',         ar: 'أسوس',       color: '#00539B' },
  { key: 'tcl',      fr: 'TCL',          ar: 'تي سي إل',   color: '#E4002B' },
];

const CASE_TYPES: readonly { key: string; fr: string; ar: string }[] = [
  { key: 'coque',    fr: 'Coques',         ar: 'أغطية' },
  { key: 'pochette', fr: 'Pochettes',      ar: 'حافظات' },
  { key: 'etui',     fr: 'Étuis',          ar: 'حافظات' },
  { key: 'verre',    fr: 'Verres trempés', ar: 'زجاج حماية' },
];

/**
 * Arabic name composed from a brand category slug: "coques-samsung" →
 * "أغطية سامسونج". Null when the slug names no known phone brand.
 * Used by transformCategory (lib/catalog/category-copy.ts) so every
 * component gets an Arabic `name.ar`.
 */
export function arabicCategoryName(slug: string): string | null {
  const s     = slug.toLowerCase();
  const brand = PHONE_BRANDS.find(b => s.includes(b.key));
  if (!brand) return null;
  const kind  = CASE_TYPES.find(t => s.includes(t.key));
  return `${kind ? kind.ar : 'إكسسوارات'} ${brand.ar}`;
}

export interface PhoneCategoryLabel {
  /** "iPhone", "سامسونج" — falls back to the category name */
  brand: string;
  /** "Coques", "حافظات" — falls back to a generic word */
  kind:  string;
  /** Full title: FR keeps the WooCommerce name, AR is composed */
  title: string;
  color: string;
  /** One-colour brand logo, null when the brand has none (or no brand) */
  logo:  BrandLogoId | null;
  /** True when the slug matched a known phone brand */
  isPhoneBrand: boolean;
}

export function phoneCategoryLabel(cat: Category, locale: string): PhoneCategoryLabel {
  const isAr  = locale === 'ar';
  const slug  = cat.slug.toLowerCase();
  const brand = PHONE_BRANDS.find(b => slug.includes(b.key));
  const kind  = CASE_TYPES.find(t => slug.includes(t.key));
  const name  = isAr ? cat.name.ar : cat.name.fr;

  const kindLabel = kind
    ? (isAr ? kind.ar : kind.fr)
    : (isAr ? 'إكسسوارات' : 'Accessoires');

  if (!brand) {
    return { brand: name, kind: kindLabel, title: name, color: '#2B2B2B', logo: null, isPhoneBrand: false };
  }

  const brandLabel = isAr ? brand.ar : brand.fr;
  return {
    brand: brandLabel,
    kind:  kindLabel,
    title: isAr ? `${kindLabel} ${brandLabel}` : cat.name.fr,
    color: brand.color,
    logo:  brand.logo ?? null,
    isPhoneBrand: true,
  };
}

/** Brands whose cases are split in two categories ("coques-x" + "pochette-x"). */
const SPLIT_BRANDS = new Set(['iphone', 'samsung']);

/** Longer brand wording for titles, where one category covers sub-brands. */
const TITLE_BRAND: Readonly<Record<string, { fr: string; ar: string }>> = {
  xiaomi: { fr: 'Xiaomi, Redmi et Poco', ar: 'شاومي وريدمي وبوكو' },
};

/**
 * Name used as H1 and page title of a phone-brand category, in the words
 * people search: "Pochette Xiaomi" holds mostly coques, so its page is
 * "Coques et pochettes Xiaomi, Redmi et Poco". Brands with both a "coques-"
 * and a "pochette-" category keep two distinct names (no duplicate titles).
 * Slugs and URLs do not change. Null for other categories (keep their name).
 */
export function categoryDisplayName(slug: string, locale: string): string | null {
  const s     = slug.toLowerCase();
  const brand = PHONE_BRANDS.find(b => s.includes(b.key));
  if (!brand || s.includes('verre') || s.includes('tablette')) return null;
  const isAr  = locale === 'ar';
  const words = TITLE_BRAND[brand.key] ?? { fr: brand.fr, ar: brand.ar };
  const name  = isAr ? words.ar : words.fr;

  if (s.startsWith('coque')) return isAr ? `أغطية ${name}` : `Coques ${name}`;
  if (s.startsWith('pochette') || s.startsWith('etui')) {
    if (SPLIT_BRANDS.has(brand.key)) return isAr ? `حافظات ${name}` : `Pochettes et étuis ${name}`;
    return isAr ? `أغطية وحافظات ${name}` : `Coques et pochettes ${name}`;
  }
  return null;
}

/**
 * Short name for chips and compact lists: "Coques Samsung", "أغطية شاومي".
 * Like categoryDisplayName, "pochette-x" reads "Coques X" because those
 * categories hold mostly coques — except brands split in two categories
 * (iPhone, Samsung), whose "pochette-x" reads "Pochettes X".
 * Other categories keep their name ("Coques Tablette", "Gaming"…).
 */
export function shortCategoryName(cat: Category, locale: string): string {
  const isAr  = locale === 'ar';
  const s     = cat.slug.toLowerCase();
  const brand = PHONE_BRANDS.find(b => s.includes(b.key));
  const isPochette = s.startsWith('pochette') || s.startsWith('etui');
  const isCase     = isPochette || s.startsWith('coque');
  if (!brand || !isCase || s.includes('tablette')) return isAr ? cat.name.ar : cat.name.fr;

  const pochette = isPochette && SPLIT_BRANDS.has(brand.key);
  if (isAr) return `${pochette ? 'حافظات' : 'أغطية'} ${brand.ar}`;
  return `${pochette ? 'Pochettes' : 'Coques'} ${brand.fr}`;
}

/** Categories that actually hold products, biggest first. */
export function withProducts(categories: readonly Category[]): Category[] {
  return categories
    .filter(c => (c.productCount ?? 0) > 0)
    .sort((a, b) => (b.productCount ?? 0) - (a.productCount ?? 0));
}

/** Distinct brand names of the given categories, in order ("iPhone", "Samsung"…). */
export function brandNames(categories: readonly Category[], locale: string, max = 5): string[] {
  const names: string[] = [];
  for (const cat of categories) {
    const label = phoneCategoryLabel(cat, locale);
    if (label.isPhoneBrand && !names.includes(label.brand)) names.push(label.brand);
    if (names.length >= max) break;
  }
  return names;
}

/**
 * Exact catalogue size for display ("663 coques et accessoires"): the number
 * of published products, from the same WooCommerce listing as sitemap.xml,
 * llms.txt and the device pages (lib/catalog/device-index.server.ts).
 *
 * Was rounded down ("Plus de 650 modèles") until Dec 2026: answer engines
 * read the homepage, the site map and llms.txt together, and two different
 * numbers for one fact (650 vs 663) lower the trust they give the site.
 * Returns null when the number would not be meaningful (WooCommerce down).
 */
export function catalogSize(publishedProducts: number): number | null {
  return publishedProducts < 20 ? null : publishedProducts;
}

/** "1 modèle" / "218 modèles" */
export function modelsFr(n: number): string {
  return n === 1 ? '1 modèle' : `${n} modèles`;
}

/** "1 produit" / "85 produits": departments that are not sold by phone model */
export function productsFr(n: number): string {
  return n === 1 ? '1 produit' : `${n} produits`;
}

/** Arabic count + noun agreement: منتج واحد / منتجان / 5 منتجات / 218 منتجاً */
export function productsAr(n: number): string {
  if (n === 1) return 'منتج واحد';
  if (n === 2) return 'منتجان';
  if (n >= 3 && n <= 10) return `${n} منتجات`;
  return `${n} منتجاً`;
}
