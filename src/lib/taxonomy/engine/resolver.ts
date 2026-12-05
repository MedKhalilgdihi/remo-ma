/**
 * REMO.MA Taxonomy — Alias Resolver
 *
 * Converts any user-supplied string (product title, search query, URL parameter)
 * into a canonical taxonomy entity.
 *
 * Resolution strategy (in order):
 * 1. Exact canonical ID match       — "samsung-galaxy-s25-ultra"
 * 2. Exact slug match               — "galaxy-s25-ultra"
 * 3. Normalized alias lookup        — "s25 ultra" / "Samsung S25 Ultra"
 * 4. Fuzzy prefix match             — "samsung galaxy s25" → S25 series
 * 5. Brand-only fallback            — "samsung" → Samsung brand entity
 */

import type {
  TaxonomyBrand,
  TaxonomySeries,
  TaxonomyDevice,
  ResolvedEntity,
  AliasMap,
} from '../types';
import { normalizeAlias, toSlug } from './slugger';
import { TAXONOMY_BRANDS } from '../data/brands';

// ── Build flat indexes at module load (singleton) ─────────────────────────────

interface TaxonomyIndex {
  /** canonical ID → brand */
  brands:  Map<string, TaxonomyBrand>;
  /** canonical ID → series */
  series:  Map<string, TaxonomySeries>;
  /** canonical ID → device */
  devices: Map<string, TaxonomyDevice>;
  /** device id → parent series */
  deviceToSeries: Map<string, TaxonomySeries>;
  /** device id → parent brand */
  deviceToBrand:  Map<string, TaxonomyBrand>;
  /** series id → parent brand */
  seriesToBrand:  Map<string, TaxonomyBrand>;
  /** normalized alias → canonical entity ID */
  aliasMap: AliasMap;
}

function buildIndex(brands: readonly TaxonomyBrand[]): TaxonomyIndex {
  const idx: TaxonomyIndex = {
    brands:         new Map(),
    series:         new Map(),
    devices:        new Map(),
    deviceToSeries: new Map(),
    deviceToBrand:  new Map(),
    seriesToBrand:  new Map(),
    aliasMap:       {},
  };

  const aliasMap: Record<string, string> = {};

  function registerAlias(alias: string, canonicalId: string): void {
    const key = normalizeAlias(alias);
    if (key && !aliasMap[key]) {
      aliasMap[key] = canonicalId;
    }
  }

  for (const brand of brands) {
    idx.brands.set(brand.id, brand);

    // Register brand slug and aliases
    registerAlias(brand.id, brand.id);
    registerAlias(brand.slug, brand.id);
    registerAlias(brand.name, brand.id);
    if (brand.nameAr) registerAlias(brand.nameAr, brand.id);
    brand.aliases.forEach(a => registerAlias(a, brand.id));

    for (const ser of brand.series) {
      idx.series.set(ser.id, ser);
      idx.seriesToBrand.set(ser.id, brand);

      // Register series slug, full ID, name, aliases
      registerAlias(ser.id, ser.id);
      registerAlias(ser.slug, ser.id);
      registerAlias(ser.name, ser.id);
      registerAlias(`${brand.name} ${ser.name}`, ser.id);
      if (ser.nameAr) registerAlias(ser.nameAr, ser.id);
      ser.aliases.forEach(a => registerAlias(a, ser.id));
      ser.aliases.forEach(a => registerAlias(`${brand.name} ${a}`, ser.id));

      for (const dev of ser.devices) {
        idx.devices.set(dev.id, dev);
        idx.deviceToSeries.set(dev.id, ser);
        idx.deviceToBrand.set(dev.id, brand);

        // Register device ID, slug, name + all prefixed combos
        registerAlias(dev.id, dev.id);
        registerAlias(dev.slug, dev.id);
        registerAlias(dev.name, dev.id);
        registerAlias(`${brand.name} ${dev.name}`, dev.id);
        registerAlias(`${brand.slug} ${dev.slug}`, dev.id);
        if (dev.nameAr) registerAlias(dev.nameAr, dev.id);
        dev.aliases.forEach(a => registerAlias(a, dev.id));

        // Also register keywords (partial match support)
        dev.keywords.forEach(k => {
          // keywords are long — only register normalized form
          registerAlias(k, dev.id);
        });
      }
    }
  }

  idx.aliasMap = aliasMap;
  return idx;
}

// ── Singleton index ───────────────────────────────────────────────────────────

let _index: TaxonomyIndex | null = null;

function getIndex(): TaxonomyIndex {
  if (!_index) _index = buildIndex(TAXONOMY_BRANDS);
  return _index;
}

/** Clear cached index (for testing or hot-reload) */
export function clearIndex(): void {
  _index = null;
}

// ── Primary resolver ──────────────────────────────────────────────────────────

/**
 * Resolve any string to a canonical taxonomy entity.
 * Returns null if no match found.
 *
 * @example
 * resolve('s25 ultra')             // → { type: 'device', brand: Samsung, device: GalaxyS25Ultra }
 * resolve('samsung-galaxy-s')      // → { type: 'series', brand: Samsung, series: GalaxyS }
 * resolve('apple')                 // → { type: 'brand', brand: Apple }
 * resolve('gibberish')             // → null
 */
export function resolve(input: string): ResolvedEntity | null {
  if (!input?.trim()) return null;
  const idx = getIndex();

  // 1. Exact canonical ID match
  const exactId = input.trim().toLowerCase();
  if (idx.devices.has(exactId)) return toDeviceEntity(exactId, idx);
  if (idx.series.has(exactId))  return toSeriesEntity(exactId, idx);
  if (idx.brands.has(exactId))  return toBrandEntity(exactId, idx);

  // 2. Slug match
  const slug = toSlug(input);
  if (idx.devices.has(slug)) return toDeviceEntity(slug, idx);
  if (idx.series.has(slug))  return toSeriesEntity(slug, idx);
  if (idx.brands.has(slug))  return toBrandEntity(slug, idx);

  // 3. Alias lookup (normalized)
  const normalized = normalizeAlias(input);
  const aliasedId = idx.aliasMap[normalized];
  if (aliasedId) {
    if (idx.devices.has(aliasedId)) return toDeviceEntity(aliasedId, idx);
    if (idx.series.has(aliasedId))  return toSeriesEntity(aliasedId, idx);
    if (idx.brands.has(aliasedId))  return toBrandEntity(aliasedId, idx);
  }

  // 4. Prefix / partial match — check if normalized input starts with a known alias
  for (const [alias, canonicalId] of Object.entries(idx.aliasMap)) {
    if (normalized.startsWith(alias) || alias.startsWith(normalized)) {
      if (idx.devices.has(canonicalId)) return toDeviceEntity(canonicalId, idx);
      if (idx.series.has(canonicalId))  return toSeriesEntity(canonicalId, idx);
      if (idx.brands.has(canonicalId))  return toBrandEntity(canonicalId, idx);
    }
  }

  return null;
}

// ── Entity builders ───────────────────────────────────────────────────────────

function toBrandEntity(id: string, idx: TaxonomyIndex): ResolvedEntity | null {
  const brand = idx.brands.get(id);
  if (!brand) return null;
  return { type: 'brand', id, brand };
}

function toSeriesEntity(id: string, idx: TaxonomyIndex): ResolvedEntity | null {
  const series = idx.series.get(id);
  const brand  = idx.seriesToBrand.get(id);
  if (!series || !brand) return null;
  return { type: 'series', id, brand, series };
}

function toDeviceEntity(id: string, idx: TaxonomyIndex): ResolvedEntity | null {
  const device = idx.devices.get(id);
  const series = idx.deviceToSeries.get(id);
  const brand  = idx.deviceToBrand.get(id);
  if (!device || !brand) return null;
  return { type: 'device', id, brand, series, device };
}

// ── Convenience accessors ─────────────────────────────────────────────────────

/** Get all brands */
export function getAllBrands(): TaxonomyBrand[] {
  return [...getIndex().brands.values()];
}

/** Get all series for a brand slug */
export function getSeriesByBrand(brandSlug: string): TaxonomySeries[] {
  const brand = getIndex().brands.get(brandSlug);
  return brand ? [...brand.series] : [];
}

/** Get all devices for a series ID */
export function getDevicesBySeries(seriesId: string): TaxonomyDevice[] {
  const series = getIndex().series.get(seriesId);
  return series ? [...series.devices] : [];
}

/** Get a brand by slug */
export function getBrand(slug: string): TaxonomyBrand | undefined {
  return getIndex().brands.get(slug);
}

/** Get a series by canonical ID */
export function getSeries(id: string): TaxonomySeries | undefined {
  return getIndex().series.get(id);
}

/** Get a device by canonical ID */
export function getDevice(id: string): TaxonomyDevice | undefined {
  return getIndex().devices.get(id);
}

/** Get the alias map (for debugging/admin) */
export function getAliasMap(): AliasMap {
  return getIndex().aliasMap;
}

/** Get all devices matching a product type */
export function getDevicesByType(type: string): TaxonomyDevice[] {
  const idx = getIndex();
  const result: TaxonomyDevice[] = [];
  for (const [devId, series] of idx.deviceToSeries.entries()) {
    if (series.type === type) {
      const dev = idx.devices.get(devId);
      if (dev) result.push(dev);
    }
  }
  return result;
}

/** Suggest corrections for a near-miss query (for search autocomplete) */
export function suggest(query: string, limit = 5): ResolvedEntity[] {
  if (!query?.trim()) return [];
  const idx = getIndex();
  const normalized = normalizeAlias(query);
  const results: Array<{ entity: ResolvedEntity; score: number }> = [];

  for (const [alias, canonicalId] of Object.entries(idx.aliasMap)) {
    if (alias.includes(normalized) || normalized.includes(alias)) {
      let entity: ResolvedEntity | null = null;
      if (idx.devices.has(canonicalId)) entity = toDeviceEntity(canonicalId, idx);
      else if (idx.series.has(canonicalId)) entity = toSeriesEntity(canonicalId, idx);
      else if (idx.brands.has(canonicalId)) entity = toBrandEntity(canonicalId, idx);

      if (entity) {
        // Score: exact prefix match scores highest
        const score = alias.startsWith(normalized) ? 2 : 1;
        results.push({ entity, score });
      }
    }
  }

  // Deduplicate by entity ID, sort by score desc
  const seen = new Set<string>();
  return results
    .sort((a, b) => b.score - a.score)
    .filter(({ entity }) => {
      if (seen.has(entity.id)) return false;
      seen.add(entity.id);
      return true;
    })
    .slice(0, limit)
    .map(({ entity }) => entity);
}
