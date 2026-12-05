/**
 * REMO.MA -- ISEO Alt Text Engine
 *
 * Generates rich, semantic alt text for all image contexts:
 * - Product images (main + gallery positions)
 * - Category images
 * - Brand/series/device taxonomy images
 * - OG/social sharing images
 *
 * Strategy:
 * - Primary: brand + model + key spec + category type + Maroc signal
 * - Gallery: brand + model + view description based on position
 * - Category: category name + product type + price signal + Maroc
 * - Brand: brand name + product type + Maroc signal
 *
 * Format (FR): "{Brand} {Model} {Spec} - {Category} prix Maroc | Remo.ma"
 * Format (AR): "{Brand} {Model} {Spec} - {Category} بأفضل سعر في المغرب | Remo.ma"
 *
 * Max length: 125 chars (Google truncates beyond 125 in image search)
 */

import type { Product, Category } from '@/types';
import type { ResolvedEntity } from '@/lib/taxonomy/types';

const SITE = 'Remo.ma';

// ---- Gallery view labels by position ----------------------------------------

const GALLERY_VIEWS_FR = [
  'Vue principale',
  'Vue arrière',
  'Vue de profil',
  'Vue détaillée',
  'Vue en main',
  'Vue packaging',
];

const GALLERY_VIEWS_AR = [
  'الواجهة الأمامية',
  'الواجهة الخلفية',
  'من الجانب',
  'تفاصيل',
  'في اليد',
  'التغليف',
];

// ---- Utility -----------------------------------------------------------------

function truncate(text: string, max = 125): string {
  if (text.length <= max) return text;
  return text.slice(0, max - 1).trim() + '…';
}

function extractKeySpec(product: Product, locale: 'fr' | 'ar'): string {
  const tags = product.tags ?? [];
  // Look for storage/RAM specs in tags
  const spec = tags.find(t => /\d+\s*(GB|TB|Go|To|RAM|mAh)/i.test(t));
  if (spec) return spec;

  // Fall back to price bracket signal
  if (product.price >= 10000) return locale === 'fr' ? 'Premium' : 'فاخر';
  if (product.price >= 5000)  return locale === 'fr' ? 'Haut de gamme' : 'راقي';
  if (product.price >= 2000)  return locale === 'fr' ? 'Milieu de gamme' : 'متوسط المدى';
  return '';
}

function getCategoryLabel(product: Product, locale: 'fr' | 'ar'): string {
  if (!product.category) return locale === 'fr' ? 'Smartphone' : 'هاتف ذكي';
  return locale === 'fr' ? product.category.name.fr : product.category.name.ar;
}

// ---- Product alt text -------------------------------------------------------

/**
 * Build rich alt text for a product's main image.
 *
 * FR: "Samsung Galaxy S25 Ultra 512GB - Smartphone prix Maroc | Remo.ma"
 * AR: "سامسونج جالاكسي S25 أولترا 512GB - هاتف ذكي بأفضل سعر في المغرب | Remo.ma"
 */
export function buildProductAlt(
  product: Product,
  locale: 'fr' | 'ar' = 'fr',
): string {
  const name     = locale === 'ar' ? product.name.ar  : product.name.fr;
  const brand    = product.brand ?? '';
  const spec     = extractKeySpec(product, locale);
  const category = getCategoryLabel(product, locale);

  if (locale === 'ar') {
    const parts = [name, spec, `- ${category}`, 'بأفضل سعر في المغرب', `| ${SITE}`].filter(Boolean);
    return truncate(parts.join(' '));
  }

  const parts = [brand && !name.startsWith(brand) ? `${brand} ` : '', name, spec, `- ${category} prix Maroc`, `| ${SITE}`].filter(Boolean);
  return truncate(parts.join(' '));
}

/**
 * Build alt text for a gallery image (position-aware).
 *
 * FR: "Samsung Galaxy S25 Ultra - Vue arrière | Remo.ma"
 * AR: "سامسونج جالاكسي S25 أولترا - الواجهة الخلفية | Remo.ma"
 */
export function buildProductGalleryAlt(
  product: Product,
  position: number,       // 0-based index
  locale: 'fr' | 'ar' = 'fr',
  customAlt?: string,     // use WooCommerce alt if available
): string {
  if (customAlt && customAlt.trim().length > 4) return truncate(customAlt);

  const name  = locale === 'ar' ? product.name.ar : product.name.fr;
  const views = locale === 'ar' ? GALLERY_VIEWS_AR : GALLERY_VIEWS_FR;
  const view  = views[position] ?? (locale === 'ar' ? `صورة ${position + 1}` : `Vue ${position + 1}`);

  return truncate(`${name} - ${view} | ${SITE}`);
}

/**
 * Build a short alt for use in thumbnails/cards (no site suffix).
 */
export function buildProductThumbAlt(
  product: Product,
  locale: 'fr' | 'ar' = 'fr',
): string {
  const name  = locale === 'ar' ? product.name.ar : product.name.fr;
  const brand = product.brand;
  if (brand && !name.toLowerCase().startsWith(brand.toLowerCase())) {
    return truncate(`${brand} ${name}`, 80);
  }
  return truncate(name, 80);
}

// ---- Category alt text ------------------------------------------------------

/**
 * Build alt text for a category image.
 *
 * FR: "Smartphones Samsung - Meilleurs prix au Maroc | Remo.ma"
 * AR: "هواتف سامسونج - أفضل الأسعار في المغرب | Remo.ma"
 */
export function buildCategoryAlt(
  category: Category,
  locale: 'fr' | 'ar' = 'fr',
  brandContext?: string,
): string {
  const name = locale === 'ar' ? category.name.ar : category.name.fr;
  const brand = brandContext ?? '';

  if (locale === 'ar') {
    const parts = [brand, name, '- أفضل الأسعار في المغرب', `| ${SITE}`].filter(Boolean);
    return truncate(parts.join(' '));
  }
  const parts = [brand, name, '- Meilleurs prix au Maroc', `| ${SITE}`].filter(Boolean);
  return truncate(parts.join(' '));
}

// ---- Taxonomy alt text ------------------------------------------------------

/**
 * Build alt text for a taxonomy entity image (brand/series/device).
 */
export function buildTaxonomyAlt(
  entity: ResolvedEntity,
  locale: 'fr' | 'ar' = 'fr',
): string {
  switch (entity.type) {
    case 'brand': {
      const name = locale === 'ar'
        ? (entity.brand.nameAr ?? entity.brand.name)
        : entity.brand.name;
      return locale === 'ar'
        ? truncate(`${name} - هواتف وأجهزة ${name} في المغرب | ${SITE}`)
        : truncate(`${name} - Smartphones et appareils ${name} au Maroc | ${SITE}`);
    }
    case 'series': {
      const series = locale === 'ar'
        ? (entity.series!.nameAr ?? entity.series!.name)
        : entity.series!.name;
      const brand = entity.brand.name;
      return locale === 'ar'
        ? truncate(`${brand} ${series} - أسعار ومواصفات في المغرب | ${SITE}`)
        : truncate(`${brand} ${series} - Prix et fiche technique au Maroc | ${SITE}`);
    }
    case 'device': {
      const device = locale === 'ar'
        ? (entity.device!.nameAr ?? entity.device!.name)
        : entity.device!.name;
      const brand = entity.brand.name;
      return locale === 'ar'
        ? truncate(`${brand} ${device} - سعر ومواصفات في المغرب | ${SITE}`)
        : truncate(`${brand} ${device} - Prix et fiche technique au Maroc | ${SITE}`);
    }
  }
}

// ---- OG / social alt text ---------------------------------------------------

/**
 * Build alt text for OpenGraph image (used by social scrapers / AI).
 * More descriptive than standard alt — full context for accessibility.
 */
export function buildOgAlt(
  product: Product,
  locale: 'fr' | 'ar' = 'fr',
): string {
  const name     = locale === 'ar' ? product.name.ar : product.name.fr;
  const price    = product.price.toLocaleString(locale === 'ar' ? 'ar-MA' : 'fr-MA');
  const category = getCategoryLabel(product, locale);

  if (locale === 'ar') {
    return truncate(`${name} - ${category} بسعر ${price} درهم مغربي في المغرب. متوفر على Remo.ma مع التوصيل والدفع عند الاستلام`);
  }
  return truncate(`${name} - ${category} à ${price} MAD au Maroc. Disponible sur Remo.ma avec livraison et paiement à la livraison`);
}

// ---- Logo alt ---------------------------------------------------------------

export function buildLogoAlt(locale: 'fr' | 'ar' = 'fr'): string {
  return locale === 'ar'
    ? 'Remo.ma - تسوق الإلكترونيات والهواتف في المغرب'
    : 'Remo.ma - Shopping électronique et smartphones au Maroc';
}

// ---- Simple name-based gallery alt (when full Product is unavailable) ------

/**
 * Build gallery alt text from product name + position only.
 * Use this when you have the product name but not the full Product object.
 */
export function buildGalleryAltFromName(
  productName: string,
  position: number,
  locale: 'fr' | 'ar' = 'fr',
  customAlt?: string,
): string {
  if (customAlt && customAlt.trim().length > 4) return truncate(customAlt);

  const views = locale === 'ar' ? GALLERY_VIEWS_AR : GALLERY_VIEWS_FR;
  const view  = views[position] ?? (locale === 'ar' ? `صورة ${position + 1}` : `Vue ${position + 1}`);

  return position === 0
    ? truncate(`${productName} | ${SITE}`)
    : truncate(`${productName} - ${view} | ${SITE}`);
}
