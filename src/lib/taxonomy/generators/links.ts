/**
 * REMO.MA Taxonomy — Internal Link Generator
 *
 * Generates internal links for:
 * - Brand overview page
 * - Series navigation within a brand
 * - Related devices (same series)
 * - Cross-brand alternatives
 * - Category ↔ Brand mapping
 *
 * Used for SEO-boosting internal linking strategy.
 */

import type { InternalLink, ResolvedEntity, TaxonomyBrand, TaxonomySeries } from '../types';
import { getAllBrands, getSeriesByBrand, getDevicesBySeries } from '../engine/resolver';

// ── Brand links ───────────────────────────────────────────────────────────────

/**
 * Generate navigation links for all brands (for brand listing page).
 */
export function buildBrandLinks(locale: 'fr' | 'ar'): InternalLink[] {
  return getAllBrands().map(brand => ({
    href:    `/${locale}/brand/${brand.slug}`,
    label:   brand.name,
    labelAr: brand.nameAr ?? brand.name,
    rel:     'related' as const,
  }));
}

/**
 * Generate series links within a brand (for brand detail page sidebar).
 */
export function buildSeriesLinks(brandSlug: string, locale: 'fr' | 'ar'): InternalLink[] {
  return getSeriesByBrand(brandSlug).map(ser => ({
    href:    `/${locale}/brand/${brandSlug}/${ser.slug}`,
    label:   ser.name,
    labelAr: ser.nameAr ?? ser.name,
    rel:     'child' as const,
  }));
}

/**
 * Generate device links within a series (for series page or sidebar).
 */
export function buildDeviceLinks(
  seriesId: string,
  brandSlug: string,
  locale: 'fr' | 'ar',
): InternalLink[] {
  return getDevicesBySeries(seriesId)
    .filter(d => d.active !== false)
    .map(dev => ({
      href:    `/${locale}/brand/${brandSlug}/${dev.slug}`,
      label:   dev.name,
      labelAr: dev.nameAr ?? dev.name,
      rel:     'child' as const,
    }));
}

// ── Entity-based links ────────────────────────────────────────────────────────

/**
 * Generate related links from a resolved entity.
 * - For a device: links to sibling devices in the same series
 * - For a series: links to series within the same brand
 * - For a brand:  links to other brands
 */
export function buildRelatedLinks(entity: ResolvedEntity, locale: 'fr' | 'ar'): InternalLink[] {
  const links: InternalLink[] = [];

  if (entity.type === 'device' && entity.series) {
    // Sibling devices
    const siblings = getDevicesBySeries(entity.series.id)
      .filter(d => d.id !== entity.id && d.active !== false);

    for (const sib of siblings.slice(0, 6)) {
      links.push({
        href:    `/${locale}/brand/${entity.brand.slug}/${sib.slug}`,
        label:   sib.name,
        labelAr: sib.nameAr ?? sib.name,
        rel:     'related',
      });
    }

    // Parent series link
    links.push({
      href:    `/${locale}/brand/${entity.brand.slug}/${entity.series.slug}`,
      label:   `Tous les ${entity.series.name}`,
      labelAr: `جميع ${entity.series.nameAr ?? entity.series.name}`,
      rel:     'parent',
    });
  }

  if (entity.type === 'series') {
    // Sibling series within same brand
    const siblings = getSeriesByBrand(entity.brand.slug)
      .filter(s => s.id !== entity.id);

    for (const sib of siblings.slice(0, 5)) {
      links.push({
        href:    `/${locale}/brand/${entity.brand.slug}/${sib.slug}`,
        label:   sib.name,
        labelAr: sib.nameAr ?? sib.name,
        rel:     'related',
      });
    }

    // Parent brand
    links.push({
      href:    `/${locale}/brand/${entity.brand.slug}`,
      label:   `Tous les produits ${entity.brand.name}`,
      labelAr: `جميع منتجات ${entity.brand.nameAr ?? entity.brand.name}`,
      rel:     'parent',
    });
  }

  if (entity.type === 'brand') {
    // Other brands
    const others = getAllBrands().filter(b => b.id !== entity.brand.id);
    for (const b of others.slice(0, 5)) {
      links.push({
        href:    `/${locale}/brand/${b.slug}`,
        label:   b.name,
        labelAr: b.nameAr ?? b.name,
        rel:     'related',
      });
    }
  }

  return links;
}

// ── Category ↔ Brand mapping ─────────────────────────────────────────────────

/**
 * Map a WooCommerce category slug to taxonomy brand/series links.
 * Used to inject "See all [Brand] products" links in category pages.
 */
const CATEGORY_TO_BRAND: Record<string, string> = {
  'samsung':      'samsung',
  'apple':        'apple',
  'iphone':       'apple',
  'xiaomi':       'xiaomi',
  'redmi':        'xiaomi',
  'poco':         'xiaomi',
  'huawei':       'huawei',
  'oppo':         'oppo',
  'realme':       'realme',
  'honor':        'honor',
  'infinix':      'infinix',
  'tecno':        'tecno',
  'dell':         'dell',
  'hp':           'hp',
  'lenovo':       'lenovo',
  'smartphones':  '',   // generic — no brand
  'laptops':      '',
  'tablettes':    '',
  'accessoires':  '',
};

export function getBrandForCategory(categorySlug: string): string | null {
  const normalized = categorySlug.toLowerCase().replace(/-/g, '');
  for (const [key, brandId] of Object.entries(CATEGORY_TO_BRAND)) {
    if (normalized.includes(key.replace(/-/g, '')) && brandId) {
      return brandId;
    }
  }
  return null;
}

// ── Canonical URL builder ─────────────────────────────────────────────────────

export function buildCanonicalUrl(
  entity: ResolvedEntity,
  locale: 'fr' | 'ar',
  baseUrl = 'https://remo.ma',
): string {
  const prefix = `${baseUrl}/${locale}`;

  switch (entity.type) {
    case 'brand':
      return `${prefix}/brand/${entity.brand.slug}`;
    case 'series':
      return `${prefix}/brand/${entity.brand.slug}/${entity.series!.slug}`;
    case 'device':
      return `${prefix}/brand/${entity.brand.slug}/${entity.device!.slug}`;
  }
}

// ── Alternate locale links (hreflang) ────────────────────────────────────────

export function buildAlternateLinks(
  entity: ResolvedEntity,
  baseUrl = 'https://remo.ma',
): Record<string, string> {
  return {
    fr: buildCanonicalUrl(entity, 'fr', baseUrl),
    ar: buildCanonicalUrl(entity, 'ar', baseUrl),
    'x-default': buildCanonicalUrl(entity, 'fr', baseUrl),
  };
}

// ── Footer brand navigation (for site-wide footer) ───────────────────────────

export type BrandFooterGroup = {
  brand: TaxonomyBrand;
  seriesLinks: Array<{ series: TaxonomySeries; href: string }>;
};

export function buildFooterBrandNav(locale: 'fr' | 'ar'): BrandFooterGroup[] {
  return getAllBrands()
    .slice(0, 8) // Top 8 brands in footer
    .map(brand => ({
      brand,
      seriesLinks: getSeriesByBrand(brand.slug).slice(0, 4).map(ser => ({
        series: ser,
        href:   `/${locale}/brand/${brand.slug}/${ser.slug}`,
      })),
    }));
}
