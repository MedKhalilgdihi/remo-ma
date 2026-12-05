/**
 * REMO.MA Taxonomy — Validation Engine
 *
 * Detects:
 * - Duplicate IDs across brands/series/devices
 * - Duplicate slugs
 * - Alias collisions (same alias resolving to multiple entities)
 * - Invalid slug format
 * - Orphaned references (seriesId/brandId pointing to nonexistent entities)
 * - Empty series (no devices)
 * - Missing required fields
 *
 * Run at build time via: npx ts-node src/lib/taxonomy/engine/validator.ts
 */

import type {
  TaxonomyBrand,
  ValidationResult,
  ValidationError,
  ValidationWarning,
} from '../types';
import { isValidSlug, normalizeAlias } from './slugger';
import { TAXONOMY_BRANDS } from '../data/brands';

// ── Main validator ─────────────────────────────────────────────────────────────

export function validateTaxonomy(brands: readonly TaxonomyBrand[] = TAXONOMY_BRANDS): ValidationResult {
  const errors:   ValidationError[]   = [];
  const warnings: ValidationWarning[] = [];

  const seenIds:    Map<string, string>  = new Map(); // id → entity label
  const seenSlugs:  Map<string, string>  = new Map(); // slug → entity label
  const seenAliases: Map<string, string[]> = new Map(); // normalized alias → [entity ids]

  let totalBrands  = 0;
  let totalSeries  = 0;
  let totalDevices = 0;
  let totalAliases = 0;

  function trackAlias(alias: string, entityId: string): void {
    const key = normalizeAlias(alias);
    if (!key) return;
    totalAliases++;
    if (!seenAliases.has(key)) {
      seenAliases.set(key, [entityId]);
    } else {
      seenAliases.get(key)!.push(entityId);
    }
  }

  function checkId(id: string, label: string): void {
    if (!id) {
      errors.push({ type: 'duplicate_id', message: `Missing ID for ${label}` });
      return;
    }
    if (seenIds.has(id)) {
      errors.push({
        type: 'duplicate_id',
        message: `Duplicate ID: "${id}" used by both "${seenIds.get(id)}" and "${label}"`,
        entityId: id,
        conflictId: seenIds.get(id),
      });
    } else {
      seenIds.set(id, label);
    }
  }

  function checkSlug(slug: string, label: string): void {
    if (!slug) {
      errors.push({ type: 'invalid_slug', message: `Missing slug for ${label}` });
      return;
    }
    if (!isValidSlug(slug)) {
      errors.push({
        type: 'invalid_slug',
        message: `Invalid slug "${slug}" on ${label} — must be lowercase alphanumeric with hyphens`,
        entityId: label,
      });
    }
    if (seenSlugs.has(slug)) {
      errors.push({
        type: 'duplicate_slug',
        message: `Duplicate slug: "${slug}" used by both "${seenSlugs.get(slug)}" and "${label}"`,
        entityId: label,
        conflictId: seenSlugs.get(slug),
      });
    } else {
      seenSlugs.set(slug, label);
    }
  }

  // ── Walk the hierarchy ───────────────────────────────────────────────────

  for (const brand of brands) {
    totalBrands++;
    const brandLabel = `Brand:${brand.id}`;

    checkId(brand.id, brandLabel);
    checkSlug(brand.slug, brandLabel);

    // Brand aliases
    trackAlias(brand.id, brand.id);
    trackAlias(brand.slug, brand.id);
    trackAlias(brand.name, brand.id);
    brand.aliases.forEach(a => trackAlias(a, brand.id));

    if (!brand.aliases.length) {
      warnings.push({
        type: 'no_aliases',
        message: `Brand "${brand.id}" has no aliases — discovery may be limited`,
        entityId: brand.id,
      });
    }

    if (!brand.series.length) {
      warnings.push({
        type: 'no_devices',
        message: `Brand "${brand.id}" has no series defined`,
        entityId: brand.id,
      });
    }

    for (const ser of brand.series) {
      totalSeries++;
      const serLabel = `Series:${ser.id}`;

      checkId(ser.id, serLabel);
      checkSlug(ser.slug, serLabel);

      // Verify brandId reference
      if (ser.brandId !== brand.id) {
        errors.push({
          type: 'missing_brand',
          message: `Series "${ser.id}" has brandId="${ser.brandId}" but is nested under "${brand.id}"`,
          entityId: ser.id,
        });
      }

      trackAlias(ser.id, ser.id);
      trackAlias(ser.slug, ser.id);
      trackAlias(ser.name, ser.id);
      ser.aliases.forEach(a => trackAlias(a, ser.id));

      if (!ser.devices.length) {
        warnings.push({
          type: 'no_devices',
          message: `Series "${ser.id}" has no devices — will generate empty pages`,
          entityId: ser.id,
        });
      }

      for (const dev of ser.devices) {
        totalDevices++;
        const devLabel = `Device:${dev.id}`;

        checkId(dev.id, devLabel);
        checkSlug(dev.slug, devLabel);

        // Verify seriesId reference
        if (dev.seriesId !== ser.id) {
          errors.push({
            type: 'missing_series',
            message: `Device "${dev.id}" has seriesId="${dev.seriesId}" but is nested under "${ser.id}"`,
            entityId: dev.id,
          });
        }

        // Verify brandId reference
        if (dev.brandId !== brand.id) {
          errors.push({
            type: 'missing_brand',
            message: `Device "${dev.id}" has brandId="${dev.brandId}" but is nested under "${brand.id}"`,
            entityId: dev.id,
          });
        }

        trackAlias(dev.id, dev.id);
        trackAlias(dev.slug, dev.id);
        trackAlias(dev.name, dev.id);
        dev.aliases.forEach(a => trackAlias(a, dev.id));

        if (!dev.aliases.length) {
          warnings.push({
            type: 'no_aliases',
            message: `Device "${dev.id}" has no aliases — search discovery will be limited`,
            entityId: dev.id,
          });
        }

        if (!dev.year) {
          warnings.push({
            type: 'missing_year',
            message: `Device "${dev.id}" has no release year`,
            entityId: dev.id,
          });
        }

        if (dev.active === false) {
          warnings.push({
            type: 'inactive_device',
            message: `Device "${dev.id}" is marked inactive`,
            entityId: dev.id,
          });
        }
      }
    }
  }

  // ── Check alias collisions ───────────────────────────────────────────────

  let duplicateAliases = 0;
  for (const [alias, entityIds] of seenAliases.entries()) {
    // Deduplicate: same alias pointing to same entity is fine
    const unique = [...new Set(entityIds)];
    if (unique.length > 1) {
      duplicateAliases++;
      errors.push({
        type: 'duplicate_alias',
        message: `Alias collision: "${alias}" maps to multiple entities: ${unique.join(', ')}`,
        entityId: unique[0],
        conflictId: unique[1],
      });
    }
  }

  return {
    valid:    errors.length === 0,
    errors,
    warnings,
    stats: {
      brands:     totalBrands,
      series:     totalSeries,
      devices:    totalDevices,
      aliases:    totalAliases,
      duplicates: duplicateAliases,
    },
  };
}

// ── Pretty-print for CLI usage ────────────────────────────────────────────────

export function printValidationResult(result: ValidationResult): void {
  console.log('\n╔══════════════════════════════════════════════════════╗');
  console.log('║     REMO.MA Taxonomy Validation Report               ║');
  console.log('╚══════════════════════════════════════════════════════╝\n');

  console.log('📊 Stats:');
  console.log(`   Brands:  ${result.stats.brands}`);
  console.log(`   Series:  ${result.stats.series}`);
  console.log(`   Devices: ${result.stats.devices}`);
  console.log(`   Aliases: ${result.stats.aliases}`);
  console.log(`   Alias duplicates: ${result.stats.duplicates}\n`);

  if (result.valid) {
    console.log('✅ Taxonomy is VALID — no errors found\n');
  } else {
    console.log(`❌ Found ${result.errors.length} error(s):\n`);
    result.errors.forEach((e, i) => {
      console.log(`   ${i + 1}. [${e.type}] ${e.message}`);
      if (e.entityId)   console.log(`      Entity:   ${e.entityId}`);
      if (e.conflictId) console.log(`      Conflict: ${e.conflictId}`);
    });
    console.log('');
  }

  if (result.warnings.length) {
    console.log(`⚠️  Found ${result.warnings.length} warning(s):\n`);
    result.warnings.forEach((w, i) => {
      console.log(`   ${i + 1}. [${w.type}] ${w.message}`);
    });
    console.log('');
  }
}

// ── CLI entrypoint ────────────────────────────────────────────────────────────

// Allow: npx ts-node src/lib/taxonomy/engine/validator.ts
if (require.main === module) {
  const result = validateTaxonomy();
  printValidationResult(result);
  process.exit(result.valid ? 0 : 1);
}
