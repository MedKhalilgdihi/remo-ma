/**
 * REMO.MA — Semantic Taxonomy Engine
 * Public API barrel — import everything from here
 *
 * @example
 * import { resolve, validateTaxonomy, buildBreadcrumbs } from '@/lib/taxonomy';
 */

// ── Types ────────────────────────────────────────────────────────────────────
export type {
  TaxonomyBrand,
  TaxonomySeries,
  TaxonomyDevice,
  ResolvedEntity,
  AliasMap,
  ProductType,
  Breadcrumb,
  TaxonomyMetadata,
  TaxonomySitemapEntry,
  InternalLink,
  ValidationResult,
  ValidationError,
  ValidationWarning,
} from './types';

// ── Brand data ───────────────────────────────────────────────────────────────
export { TAXONOMY_BRANDS } from './data/brands';

// ── Engine: Resolver ─────────────────────────────────────────────────────────
export {
  resolve,
  suggest,
  getAllBrands,
  getBrand,
  getSeries,
  getDevice,
  getAliasMap,
  getSeriesByBrand,
  getDevicesBySeries,
  getDevicesByType,
  clearIndex,
} from './engine/resolver';

// ── Engine: Slugger ──────────────────────────────────────────────────────────
export {
  toSlug,
  brandId,
  seriesId,
  deviceId,
  normalizeAlias,
  brandPath,
  seriesPath,
  devicePath,
  isValidSlug,
} from './engine/slugger';

// ── Engine: Normalizer ───────────────────────────────────────────────────────
export {
  normalizeBrandName,
  normalizeModelName,
  stripBrandPrefix,
  generateDeviceAliases,
  buildDisplayName,
} from './engine/normalizer';

// ── Engine: Validator ────────────────────────────────────────────────────────
export {
  validateTaxonomy,
  printValidationResult,
} from './engine/validator';

// ── Generators: Breadcrumbs ──────────────────────────────────────────────────
export {
  buildBreadcrumbs,
  buildBreadcrumbJsonLd,
  buildCategoryBreadcrumbs,
  crumbLabel,
} from './generators/breadcrumbs';

// ── Generators: Links ────────────────────────────────────────────────────────
export {
  buildBrandLinks,
  buildSeriesLinks,
  buildDeviceLinks,
  buildRelatedLinks,
  buildCanonicalUrl,
  buildAlternateLinks,
  buildFooterBrandNav,
  getBrandForCategory,
} from './generators/links';

// ── Generators: Metadata ─────────────────────────────────────────────────────
export {
  buildTaxonomyMetadata,
  toNextMetadata,
  buildProductJsonLd,
} from './generators/metadata';

// ── Generators: Sitemap ──────────────────────────────────────────────────────
export {
  generateTaxonomySitemap,
  toNextSitemapEntries,
  getTaxonomySitemapStats,
  generateBrandStaticParams,
  generateSeriesStaticParams,
  generateDeviceStaticParams,
} from './generators/sitemap';
