/**
 * REMO.MA — Semantic Taxonomy Engine
 * Types: Brand → Series → Device hierarchy
 *
 * Design principles:
 * - Every entity has a globally unique canonical ID (e.g. "samsung-galaxy-s25-ultra")
 * - Aliases are flat strings that all resolve to a canonical ID
 * - Slugs are URL-safe, lowercase, hyphenated, never duplicated
 * - The hierarchy is immutable at runtime; mutations go through the engine
 */

// ── Core hierarchy types ──────────────────────────────────────────────────────

export interface TaxonomyBrand {
  /** Globally unique: "samsung", "apple", "xiaomi" */
  readonly id: string;
  /** URL slug: "samsung" */
  readonly slug: string;
  /** Display name: "Samsung" */
  readonly name: string;
  /** Arabic display name */
  readonly nameAr?: string;
  /** All spellings that should resolve to this brand */
  readonly aliases: readonly string[];
  /** Ordered series list */
  readonly series: readonly TaxonomySeries[];
  /** SEO description (FR) */
  readonly description?: string;
  /** Country of origin */
  readonly origin?: string;
  /** Primary color for UI (hex) */
  readonly brandColor?: string;
}

export interface TaxonomySeries {
  /** "samsung-galaxy-s", "apple-iphone" */
  readonly id: string;
  /** "galaxy-s" — relative to brand */
  readonly slug: string;
  /** "Galaxy S" */
  readonly name: string;
  readonly nameAr?: string;
  readonly brandId: string;
  readonly aliases: readonly string[];
  readonly devices: readonly TaxonomyDevice[];
  /** Series-level description */
  readonly description?: string;
  /** Product type — drives category routing */
  readonly type: ProductType;
}

export interface TaxonomyDevice {
  /** "samsung-galaxy-s25-ultra" */
  readonly id: string;
  /** "galaxy-s25-ultra" */
  readonly slug: string;
  /** "Galaxy S25 Ultra" */
  readonly name: string;
  readonly nameAr?: string;
  readonly seriesId: string;
  readonly brandId: string;
  /** Every known spelling that maps to this device */
  readonly aliases: readonly string[];
  /** Release year */
  readonly year?: number;
  /** SEO keywords (FR + AR) */
  readonly keywords: readonly string[];
  /** Whether this device is currently sold */
  readonly active?: boolean;
  /** Variant identifiers (storage, color) — optional */
  readonly variants?: readonly string[];
}

// ── Resolved entity — after alias resolution ─────────────────────────────────

export interface ResolvedEntity {
  type:   'brand' | 'series' | 'device';
  id:     string;
  brand:  TaxonomyBrand;
  series?: TaxonomySeries;
  device?: TaxonomyDevice;
}

// ── Product type — drives routing + SEO ──────────────────────────────────────

export type ProductType =
  | 'smartphone'
  | 'tablet'
  | 'laptop'
  | 'desktop'
  | 'smartwatch'
  | 'earbuds'
  | 'headphones'
  | 'speaker'
  | 'tv'
  | 'camera'
  | 'accessory'
  | 'other';

// ── Flat alias map: any string → canonical entity ID ─────────────────────────

export type AliasMap = Readonly<Record<string, string>>;

// ── Breadcrumb ────────────────────────────────────────────────────────────────

export interface Breadcrumb {
  label: string;
  labelAr: string;
  href: string;
  current?: boolean;
}

// ── Taxonomy metadata output ──────────────────────────────────────────────────

export interface TaxonomyMetadata {
  title:       string;
  titleAr:     string;
  description: string;
  descriptionAr: string;
  keywords:    string[];
  canonicalPath: string;
  ogType:      'website' | 'product';
}

// ── Sitemap entry ─────────────────────────────────────────────────────────────

export type SitemapFrequency =
  | 'always' | 'hourly' | 'daily'
  | 'weekly' | 'monthly' | 'yearly' | 'never';

export interface TaxonomySitemapEntry {
  path:      string;
  priority:  number;
  frequency: SitemapFrequency;
  alternates: Record<string, string>;
  entityId:  string;
  entityType: 'brand' | 'series' | 'device';
}

// ── Internal link ─────────────────────────────────────────────────────────────

export interface InternalLink {
  href:    string;
  label:   string;
  labelAr: string;
  rel?:    'canonical' | 'related' | 'parent' | 'child';
}

// ── Validation result ─────────────────────────────────────────────────────────

export interface ValidationResult {
  valid:    boolean;
  errors:   ValidationError[];
  warnings: ValidationWarning[];
  stats: {
    brands:  number;
    series:  number;
    devices: number;
    aliases: number;
    duplicates: number;
  };
}

export interface ValidationError {
  type:    'duplicate_id' | 'duplicate_slug' | 'duplicate_alias' | 'missing_brand' | 'missing_series' | 'invalid_slug';
  message: string;
  entityId?: string;
  conflictId?: string;
}

export interface ValidationWarning {
  type:    'no_devices' | 'no_aliases' | 'missing_year' | 'inactive_device';
  message: string;
  entityId?: string;
}
