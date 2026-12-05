/**
 * REMO.MA Taxonomy — SEO Metadata Generator
 *
 * Generates Metadata objects (Next.js 15 format) for:
 * - Brand pages: /brand/samsung
 * - Series pages: /brand/samsung/galaxy-s
 * - Device pages: /brand/samsung/galaxy-s25-ultra
 *
 * Principles:
 * - Title: [Device/Series] [Brand] | Prix Maroc | Remo.ma
 * - Description: includes price intent, Morocco, buy/commander signals
 * - Canonical: always set
 * - Keywords: device-specific + category + Morocco variants
 * - Arabic equivalents for all metadata
 */

import type { Metadata } from 'next';
import type { ResolvedEntity, TaxonomyMetadata } from '../types';
import { buildCanonicalUrl, buildAlternateLinks } from './links';
import { buildTaxonomyAlt } from '@/lib/iseo/alt-text';

const SITE_NAME   = 'Remo.ma';
const SITE_URL    = 'https://remo.ma';
const SITE_OG_IMG = 'https://remo.ma/og-default.jpg';

// ── Core metadata builder ─────────────────────────────────────────────────────

/**
 * Build taxonomy-aware metadata for a resolved entity.
 * Returns a TaxonomyMetadata object (raw, locale-agnostic).
 */
export function buildTaxonomyMetadata(entity: ResolvedEntity): TaxonomyMetadata {
  const brand  = entity.brand;

  switch (entity.type) {

    // ── Brand page ──────────────────────────────────────────────────────────
    case 'brand': {
      return {
        title:          `${brand.name} au Maroc — Smartphones, Tablettes, Accessoires | ${SITE_NAME}`,
        titleAr:        `${brand.nameAr ?? brand.name} في المغرب — هواتف وأجهزة لوحية | ${SITE_NAME}`,
        description:    `Découvrez toute la gamme ${brand.name} au Maroc. Prix en MAD, livraison rapide, paiement à la livraison. Smartphones, tablettes, wearables ${brand.name}.`,
        descriptionAr:  `اكتشف جميع منتجات ${brand.nameAr ?? brand.name} في المغرب. أسعار بالدرهم، توصيل سريع، دفع عند الاستلام.`,
        keywords:       buildBrandKeywords(brand.name),
        canonicalPath:  `/brand/${brand.slug}`,
        ogType:         'website',
      };
    }

    // ── Series page ─────────────────────────────────────────────────────────
    case 'series': {
      const series = entity.series!;
      return {
        title:          `${brand.name} ${series.name} — Prix Maroc, Avis | ${SITE_NAME}`,
        titleAr:        `${brand.nameAr ?? brand.name} ${series.nameAr ?? series.name} — أسعار المغرب | ${SITE_NAME}`,
        description:    `Comparez tous les modèles ${brand.name} ${series.name} disponibles au Maroc. Meilleurs prix en MAD, fiche technique, avis clients. Livraison Casablanca, Rabat, Marrakech.`,
        descriptionAr:  `قارن جميع موديلات ${brand.nameAr ?? brand.name} ${series.nameAr ?? series.name} المتوفرة في المغرب. أفضل الأسعار، مواصفات، تقييمات. توصيل الدار البيضاء، الرباط.`,
        keywords:       buildSeriesKeywords(brand.name, series.name),
        canonicalPath:  `/brand/${brand.slug}/${series.slug}`,
        ogType:         'website',
      };
    }

    // ── Device page ─────────────────────────────────────────────────────────
    case 'device': {
      const device = entity.device!;
      const series = entity.series;
      return {
        title:          `${brand.name} ${device.name} — Prix Maroc ${device.year ?? ''} | ${SITE_NAME}`,
        titleAr:        `${brand.nameAr ?? brand.name} ${device.nameAr ?? device.name} — سعر المغرب | ${SITE_NAME}`,
        description:    buildDeviceDescription(brand.name, device.name, device.year, series?.name),
        descriptionAr:  buildDeviceDescriptionAr(
          brand.nameAr ?? brand.name,
          device.nameAr ?? device.name,
          device.year,
        ),
        keywords:       [
          ...buildDeviceKeywords(brand.name, device.name, device.year),
          ...(device.keywords as string[]),
        ],
        canonicalPath:  `/brand/${brand.slug}/${device.slug}`,
        ogType:         'product',
      };
    }
  }
}

// ── Next.js Metadata adapter ──────────────────────────────────────────────────

/**
 * Convert TaxonomyMetadata to Next.js 15 Metadata object.
 * Use inside generateMetadata() in page.tsx files.
 */
export function toNextMetadata(
  meta: TaxonomyMetadata,
  entity: ResolvedEntity,
  locale: 'fr' | 'ar' = 'fr',
): Metadata {
  const title       = locale === 'ar' ? meta.titleAr       : meta.title;
  const description = locale === 'ar' ? meta.descriptionAr : meta.description;
  const canonical   = buildCanonicalUrl(entity, locale, SITE_URL);
  const alternates  = buildAlternateLinks(entity, SITE_URL);

  return {
    title,
    description,
    keywords: meta.keywords.join(', '),
    authors:  [{ name: SITE_NAME, url: SITE_URL }],
    robots: {
      index:  true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-snippet': -1 },
    },
    alternates: {
      canonical,
      languages: {
        fr: alternates.fr,
        ar: alternates.ar,
      },
    },
    openGraph: {
      type:        meta.ogType === 'product' ? 'website' : 'website',
      title,
      description,
      url:         canonical,
      siteName:    SITE_NAME,
      locale:      locale === 'ar' ? 'ar_MA' : 'fr_MA',
      images: [{
        url:    SITE_OG_IMG,
        width:  1200,
        height: 630,
        alt:    buildTaxonomyAlt(entity, locale as 'fr' | 'ar'),
      }],
    },
    twitter: {
      card:        'summary_large_image' as const,
      title,
      description,
      images:      [{ url: SITE_OG_IMG, width: 1200, height: 630, alt: buildTaxonomyAlt(entity, locale as 'fr' | 'ar') }],
      site:        '@remo_ma',
    },
  };
}

// ── JSON-LD Product schema ────────────────────────────────────────────────────

interface ProductJsonLd {
  '@context': 'https://schema.org';
  '@type': 'Product';
  name: string;
  brand: { '@type': 'Brand'; name: string };
  description: string;
  url: string;
  offers: {
    '@type': 'AggregateOffer';
    priceCurrency: 'MAD';
    availability: string;
    seller: { '@type': 'Organization'; name: string };
  };
}

export function buildProductJsonLd(entity: ResolvedEntity, locale: 'fr' | 'ar' = 'fr'): ProductJsonLd | null {
  if (entity.type !== 'device' || !entity.device) return null;

  const name = locale === 'ar'
    ? `${entity.brand.nameAr ?? entity.brand.name} ${entity.device.nameAr ?? entity.device.name}`
    : `${entity.brand.name} ${entity.device.name}`;

  return {
    '@context':  'https://schema.org',
    '@type':     'Product',
    name,
    brand: { '@type': 'Brand', name: entity.brand.name },
    description: `${name} disponible au Maroc chez Remo.ma`,
    url:         buildCanonicalUrl(entity, locale, SITE_URL),
    offers: {
      '@type':        'AggregateOffer',
      priceCurrency:  'MAD',
      availability:   'https://schema.org/InStock',
      seller: { '@type': 'Organization', name: SITE_NAME },
    },
  };
}

// ── Keyword builders ──────────────────────────────────────────────────────────

function buildBrandKeywords(brandName: string): string[] {
  return [
    `${brandName} maroc`,
    `${brandName} prix maroc`,
    `acheter ${brandName} maroc`,
    `${brandName} casablanca`,
    `${brandName} rabat`,
    `${brandName} marrakech`,
    `smartphone ${brandName}`,
    `téléphone ${brandName} maroc`,
    `${brandName.toLowerCase()} maroc`,
  ];
}

function buildSeriesKeywords(brandName: string, seriesName: string): string[] {
  return [
    `${brandName} ${seriesName} maroc`,
    `${brandName} ${seriesName} prix maroc`,
    `${brandName} ${seriesName} comparatif`,
    `meilleur ${brandName} ${seriesName}`,
    `${brandName} ${seriesName} 2024`,
    `${brandName} ${seriesName} 2025`,
    `achat ${brandName} ${seriesName}`,
  ];
}

function buildDeviceKeywords(brandName: string, deviceName: string, year?: number): string[] {
  const base = `${brandName} ${deviceName}`;
  return [
    `${base} prix maroc`,
    `${base} maroc`,
    `acheter ${base} maroc`,
    `${base} fiche technique`,
    `${base} avis`,
    `${base} casablanca`,
    `${base} livraison maroc`,
    ...(year ? [`${base} ${year}`, `${base} ${year} maroc`] : []),
    `${base.toLowerCase().replace(/\s+/g, '-')} maroc`,
  ];
}

function buildDeviceDescription(
  brand: string,
  device: string,
  year?: number,
  series?: string,
): string {
  const yearStr = year ? ` (${year})` : '';
  const serStr  = series ? ` de la série ${series}` : '';
  return `Achetez le ${brand} ${device}${yearStr}${serStr} au Maroc. Meilleur prix en MAD, livraison rapide à Casablanca, Rabat, Marrakech et partout au Maroc. Paiement à la livraison disponible.`;
}

function buildDeviceDescriptionAr(
  brand: string,
  device: string,
  year?: number,
): string {
  const yearStr = year ? ` (${year})` : '';
  return `اشتر ${brand} ${device}${yearStr} في المغرب. أفضل سعر بالدرهم، توصيل سريع للدار البيضاء والرباط ومراكش وجميع أنحاء المغرب. الدفع عند الاستلام متاح.`;
}
