/**
 * REMO.MA Taxonomy — Sitemap Structure Generator
 *
 * Generates sitemap entries for the entire taxonomy hierarchy:
 * - Brand pages:  /fr/brand/[slug]   + /ar/brand/[slug]
 * - Series pages: /fr/brand/[slug]/[series-slug]
 * - Device pages: /fr/brand/[slug]/[device-slug]
 *
 * Priority strategy:
 * - Brand:  0.80 (high — pillar pages)
 * - Series: 0.70 (medium-high — category hubs)
 * - Device: 0.60 (medium — individual product intent)
 *
 * Frequency strategy:
 * - Brand/Series: weekly (inventory changes)
 * - Device: monthly (specs stable, price may change)
 */

import type { TaxonomySitemapEntry } from '../types';
import { getAllBrands } from '../engine/resolver';

const BASE_URL = 'https://remo.ma';
const LOCALES  = ['fr', 'ar'] as const;

// ── Core sitemap generator ────────────────────────────────────────────────────

/**
 * Generate all taxonomy sitemap entries for both locales.
 * Returns a flat array ready to merge into Next.js sitemap() output.
 */
export function generateTaxonomySitemap(): TaxonomySitemapEntry[] {
  const entries: TaxonomySitemapEntry[] = [];

  for (const brand of getAllBrands()) {
    // Brand page entries (one per locale)
    for (const locale of LOCALES) {
      entries.push({
        path:       `/${locale}/brand/${brand.slug}`,
        priority:   0.80,
        frequency:  'weekly',
        entityId:   brand.id,
        entityType: 'brand',
        alternates: buildAlternates(`/brand/${brand.slug}`),
      });
    }

    for (const series of brand.series) {
      // Series page entries
      for (const locale of LOCALES) {
        entries.push({
          path:       `/${locale}/brand/${brand.slug}/${series.slug}`,
          priority:   0.70,
          frequency:  'weekly',
          entityId:   series.id,
          entityType: 'series',
          alternates: buildAlternates(`/brand/${brand.slug}/${series.slug}`),
        });
      }

      for (const device of series.devices) {
        // Only include active devices
        if (device.active === false) continue;

        // Device page entries
        for (const locale of LOCALES) {
          entries.push({
            path:       `/${locale}/brand/${brand.slug}/${device.slug}`,
            priority:   0.60,
            frequency:  'monthly',
            entityId:   device.id,
            entityType: 'device',
            alternates: buildAlternates(`/brand/${brand.slug}/${device.slug}`),
          });
        }
      }
    }
  }

  return entries;
}

// ── Next.js MetadataRoute.Sitemap adapter ─────────────────────────────────────

export interface NextSitemapEntry {
  url:             string;
  lastModified?:   Date;
  changeFrequency?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?:       number;
  alternates?:     { languages: Record<string, string> };
}

/**
 * Convert taxonomy sitemap entries to Next.js MetadataRoute.Sitemap format.
 * Merge this with the output of the existing sitemap.ts at the app root.
 */
export function toNextSitemapEntries(): NextSitemapEntry[] {
  const now     = new Date();
  const entries = generateTaxonomySitemap();

  // Deduplicate: only emit each path once (FR is canonical, AR is alternate)
  const seen = new Set<string>();
  const result: NextSitemapEntry[] = [];

  for (const entry of entries) {
    if (seen.has(entry.path)) continue;
    seen.add(entry.path);

    result.push({
      url:             `${BASE_URL}${entry.path}`,
      lastModified:    now,
      changeFrequency: entry.frequency,
      priority:        entry.priority,
      alternates: {
        languages: entry.alternates,
      },
    });
  }

  return result;
}

// ── Stat summary ──────────────────────────────────────────────────────────────

export interface SitemapStats {
  total:   number;
  brands:  number;
  series:  number;
  devices: number;
  locales: number;
}

export function getTaxonomySitemapStats(): SitemapStats {
  const entries = generateTaxonomySitemap();
  const locales = LOCALES.length;
  return {
    total:   entries.length,
    brands:  entries.filter(e => e.entityType === 'brand').length,
    series:  entries.filter(e => e.entityType === 'series').length,
    devices: entries.filter(e => e.entityType === 'device').length,
    locales,
  };
}

// ── Static params for generateStaticParams() ─────────────────────────────────

/** Generate [locale, brandSlug] params for /[locale]/brand/[slug] */
export function generateBrandStaticParams(): Array<{ locale: string; slug: string }> {
  return getAllBrands().flatMap(brand =>
    LOCALES.map(locale => ({ locale, slug: brand.slug }))
  );
}

/** Generate [locale, brandSlug, seriesOrDeviceSlug] params */
export function generateSeriesStaticParams(): Array<{
  locale: string;
  brandSlug: string;
  slug: string;
}> {
  return getAllBrands().flatMap(brand =>
    brand.series.flatMap(ser =>
      LOCALES.map(locale => ({
        locale,
        brandSlug: brand.slug,
        slug:      ser.slug,
      }))
    )
  );
}

export function generateDeviceStaticParams(): Array<{
  locale: string;
  brandSlug: string;
  slug: string;
}> {
  return getAllBrands().flatMap(brand =>
    brand.series.flatMap(ser =>
      ser.devices
        .filter(d => d.active !== false)
        .flatMap(dev =>
          LOCALES.map(locale => ({
            locale,
            brandSlug: brand.slug,
            slug:      dev.slug,
          }))
        )
    )
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function buildAlternates(path: string): Record<string, string> {
  return Object.fromEntries(
    LOCALES.map(locale => [locale, `${BASE_URL}/${locale}${path}`])
  );
}
