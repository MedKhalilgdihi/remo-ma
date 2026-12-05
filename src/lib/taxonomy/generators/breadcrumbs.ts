/**
 * REMO.MA Taxonomy — Breadcrumb Generator
 *
 * Generates structured breadcrumbs for any taxonomy entity.
 * Supports FR and AR with full RTL awareness.
 *
 * Output format follows JSON-LD BreadcrumbList schema.
 *
 * Examples:
 * Brand:  Accueil > Samsung
 * Series: Accueil > Samsung > Galaxy S
 * Device: Accueil > Samsung > Galaxy S > Galaxy S25 Ultra
 */

import type { Breadcrumb, ResolvedEntity } from '../types';

const LOCALE_LABELS = {
  home: { fr: 'Accueil', ar: 'الرئيسية' },
  brands: { fr: 'Marques', ar: 'الماركات' },
} as const;

// ── Core breadcrumb builder ───────────────────────────────────────────────────

/**
 * Generate breadcrumbs for a resolved taxonomy entity.
 * Returns an array from Home → Brand → Series (optional) → Device (optional)
 */
export function buildBreadcrumbs(
  entity: ResolvedEntity,
  locale: 'fr' | 'ar',
  basePath = '',
): Breadcrumb[] {
  const crumbs: Breadcrumb[] = [];
  const prefix = basePath || `/${locale}`;

  // 1. Home
  crumbs.push({
    label:   LOCALE_LABELS.home[locale],
    labelAr: LOCALE_LABELS.home.ar,
    href:    prefix,
  });

  // 2. Brands listing page
  crumbs.push({
    label:   LOCALE_LABELS.brands[locale],
    labelAr: LOCALE_LABELS.brands.ar,
    href:    `${prefix}/brand`,
  });

  // 3. Brand
  crumbs.push({
    label:   entity.brand.name,
    labelAr: entity.brand.nameAr ?? entity.brand.name,
    href:    `${prefix}/brand/${entity.brand.slug}`,
    current: entity.type === 'brand',
  });

  // 4. Series (if present)
  if (entity.series && entity.type !== 'brand') {
    crumbs.push({
      label:   entity.series.name,
      labelAr: entity.series.nameAr ?? entity.series.name,
      href:    `${prefix}/brand/${entity.brand.slug}/${entity.series.slug}`,
      current: entity.type === 'series',
    });
  }

  // 5. Device (if present)
  if (entity.device && entity.type === 'device') {
    crumbs.push({
      label:   entity.device.name,
      labelAr: entity.device.nameAr ?? entity.device.name,
      href:    `${prefix}/brand/${entity.brand.slug}/${entity.device.slug}`,
      current: true,
    });
  }

  return crumbs;
}

// ── JSON-LD schema output ─────────────────────────────────────────────────────

interface JsonLdBreadcrumbList {
  '@context': 'https://schema.org';
  '@type': 'BreadcrumbList';
  itemListElement: Array<{
    '@type': 'ListItem';
    position: number;
    name: string;
    item: string;
  }>;
}

/**
 * Generate JSON-LD BreadcrumbList structured data for SEO.
 * Use in <script type="application/ld+json"> in page <head>.
 */
export function buildBreadcrumbJsonLd(
  crumbs: Breadcrumb[],
  baseUrl = 'https://remo.ma',
): JsonLdBreadcrumbList {
  return {
    '@context': 'https://schema.org',
    '@type':    'BreadcrumbList',
    itemListElement: crumbs.map((crumb, idx) => ({
      '@type':   'ListItem',
      position:  idx + 1,
      name:      crumb.label,
      item:      `${baseUrl}${crumb.href}`,
    })),
  };
}

// ── Utility: crumb label for current locale ───────────────────────────────────

export function crumbLabel(crumb: Breadcrumb, locale: 'fr' | 'ar'): string {
  return locale === 'ar' ? crumb.labelAr : crumb.label;
}

// ── Category-based breadcrumbs (for WooCommerce category pages) ───────────────

/**
 * Build breadcrumbs for a WooCommerce category page that maps to a taxonomy brand/series.
 * Used in /category/[slug] pages.
 */
export function buildCategoryBreadcrumbs(
  categorySlug: string,
  categoryName: string,
  parentName: string | undefined,
  locale: 'fr' | 'ar',
  basePath = '',
): Breadcrumb[] {
  const prefix = basePath || `/${locale}`;

  const crumbs: Breadcrumb[] = [
    {
      label:   LOCALE_LABELS.home[locale],
      labelAr: LOCALE_LABELS.home.ar,
      href:    prefix,
    },
  ];

  if (parentName) {
    crumbs.push({
      label:   parentName,
      labelAr: parentName,
      href:    `${prefix}/category/${parentName.toLowerCase().replace(/\s+/g, '-')}`,
    });
  }

  crumbs.push({
    label:   categoryName,
    labelAr: categoryName,
    href:    `${prefix}/category/${categorySlug}`,
    current: true,
  });

  return crumbs;
}
