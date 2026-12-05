/**
 * ProductGraph — Rule-based product relationship inference engine.
 * ─────────────────────────────────────────────────────────────────────────────
 * Pure TypeScript — no React, no I/O, no side effects.
 *
 * Derives product relationships from attributes without requiring
 * explicit WooCommerce linked-products configuration.
 *
 * Inference axes:
 *  1. Same category + similar price  → alternative
 *  2. Same brand + different category → compatible (ecosystem)
 *  3. Category slug pairs             → ecosystem / accessory
 *  4. Tag overlap across categories   → frequently_bought
 *  5. Accessory-tagged + same brand   → setup_completion
 */

import type { Product } from '@/types';
import type { ProductRelationship, RelationshipType } from '../types';

// ── Ecosystem category slug pairs ─────────────────────────────────────────────
// Fragments that appear in category slugs and form natural product pairs.
// Add more as the catalogue grows.

const ECOSYSTEM_PAIRS: [string, string][] = [
  // Audio
  ['ecouteur', 'casque'], ['audio', 'enceinte'], ['micro', 'audio'],
  ['son', 'enceinte'],
  // Mobile & tablets
  ['telephone', 'coque'], ['telephone', 'chargeur'], ['telephone', 'cable'],
  ['tablette', 'coque'], ['tablette', 'stylet'], ['tablette', 'clavier'],
  ['smartphone', 'accessoire'],
  // Computing
  ['laptop', 'sac'], ['laptop', 'souris'], ['laptop', 'clavier'],
  ['ordinateur', 'souris'], ['ordinateur', 'clavier'],
  // Wearables
  ['montre', 'bracelet'], ['montre', 'chargeur'],
  // Beauty
  ['soin', 'maquillage'], ['parfum', 'beaute'], ['cheveux', 'soin'],
  // Fashion
  ['chaussure', 'sac'], ['vetement', 'accessoire'],
  // Home
  ['cuisine', 'electro'], ['maison', 'decoration'],
];

// Tag fragments that indicate the product is an accessory
const ACCESSORY_TAGS = [
  'accessoire', 'coque', 'chargeur', 'cable', 'etui', 'housse',
  'protection', 'stand', 'support', 'kit', 'compatible', 'bracelet',
  'sangle', 'adaptateur', 'dock', 'hub', 'pochette',
];

// ── Utilities ─────────────────────────────────────────────────────────────────

function slugHas(slug: string, fragment: string): boolean {
  return slug.toLowerCase().includes(fragment.toLowerCase());
}

function tagOverlap(a: Product, b: Product): number {
  if (!a.tags?.length || !b.tags?.length) return 0;
  const setB = new Set(b.tags.map(t => t.toLowerCase()));
  return a.tags.filter(t => setB.has(t.toLowerCase())).length;
}

function priceProximity(a: Product, b: Product): number {
  // 1.0 = same price, 0.0 = one is infinitely more expensive
  const hi = Math.max(a.price, b.price);
  const lo = Math.min(a.price, b.price);
  return hi === 0 ? 1 : lo / hi;
}

function hasAccessoryTag(p: Product): boolean {
  return (p.tags ?? []).some(tag =>
    ACCESSORY_TAGS.some(f => slugHas(tag, f))
  );
}

function isEcosystemPair(slugA: string, slugB: string): boolean {
  return ECOSYSTEM_PAIRS.some(([x, y]) =>
    (slugHas(slugA, x) && slugHas(slugB, y)) ||
    (slugHas(slugA, y) && slugHas(slugB, x))
  );
}

// ── Relationship builder helper ───────────────────────────────────────────────

function upsert(
  arr:    ProductRelationship[],
  src:    string,
  tgt:    string,
  type:   RelationshipType,
  weight: number,
): void {
  const existing = arr.find(r =>
    r.type === type &&
    ((r.sourceId === src && r.targetId === tgt) ||
     (r.sourceId === tgt && r.targetId === src))
  );
  if (existing) {
    existing.weight = Math.max(existing.weight, Math.min(weight, 1));
  } else {
    arr.push({ sourceId: src, targetId: tgt, type, weight: Math.min(weight, 1) });
  }
}

// ── Main inference ────────────────────────────────────────────────────────────

/**
 * Analyse all products and return an array of inferred relationships.
 * Complexity: O(n²) — suitable for catalogues up to ~2000 products.
 * For larger catalogues, pre-cluster by category first.
 */
export function inferRelationships(products: Product[]): ProductRelationship[] {
  const relationships: ProductRelationship[] = [];
  const n = products.length;

  // Build category slug lookup for fast access
  const catSlug = new Map<string, string>();
  products.forEach(p => {
    if (p.category?.slug) catSlug.set(p.categoryId, p.category.slug);
  });

  for (let i = 0; i < n; i++) {
    const a = products[i];
    const aSlug = catSlug.get(a.categoryId) ?? a.categoryId;
    const aIsAccessory = hasAccessoryTag(a);

    for (let j = i + 1; j < n; j++) {
      const b = products[j];
      const bSlug = catSlug.get(b.categoryId) ?? b.categoryId;
      const bIsAccessory = hasAccessoryTag(b);

      const sameCategory = a.categoryId === b.categoryId;
      const sameBrand    = !!(
        a.brand && b.brand &&
        a.brand.toLowerCase() === b.brand.toLowerCase()
      );
      const overlap  = tagOverlap(a, b);
      const proxim   = priceProximity(a, b);

      // ── Rule 1: Same category + similar price → alternative ──────────────
      if (sameCategory && proxim >= 0.55) {
        const w = 0.35 + overlap * 0.05 + proxim * 0.1;
        upsert(relationships, a.id, b.id, 'alternative', w);
      }

      // ── Rule 2: Same brand, different category → compatible ───────────────
      if (sameBrand && !sameCategory) {
        const w = 0.50 + overlap * 0.08;
        upsert(relationships, a.id, b.id, 'compatible', w);
      }

      if (!sameCategory) {
        // ── Rule 3a: Ecosystem pair by slug ────────────────────────────────
        if (isEcosystemPair(aSlug, bSlug)) {
          upsert(relationships, a.id, b.id, 'ecosystem', 0.72);
        }

        // ── Rule 3b: Accessory tag → accessory relationship ────────────────
        if (bIsAccessory && !aIsAccessory) {
          upsert(relationships, a.id, b.id, 'accessory', 0.60);
        } else if (aIsAccessory && !bIsAccessory) {
          upsert(relationships, b.id, a.id, 'accessory', 0.60);
        }

        // ── Rule 4: High tag overlap across categories → frequently_bought ─
        if (overlap >= 2) {
          upsert(relationships, a.id, b.id, 'frequently_bought', 0.35 + overlap * 0.08);
        }
      }

      // ── Rule 5: Setup completion — same brand, one is accessory ──────────
      if (sameBrand && (aIsAccessory !== bIsAccessory)) {
        const base      = aIsAccessory ? b : a;
        const accessory = aIsAccessory ? a : b;
        upsert(relationships, base.id, accessory.id, 'setup_completion', 0.82);
      }
    }
  }

  return relationships;
}

// ── Query API ─────────────────────────────────────────────────────────────────

export type RelatedEntry = {
  targetId: string;
  weight:   number;
  type:     RelationshipType;
};

/**
 * Get all products related to a given productId, optionally filtered by type.
 * Returns entries sorted by weight descending.
 */
export function getRelated(
  productId:     string,
  relationships: ProductRelationship[],
  types?:        RelationshipType[],
): RelatedEntry[] {
  return relationships
    .filter(r =>
      (r.sourceId === productId || r.targetId === productId) &&
      (!types || types.includes(r.type))
    )
    .map(r => ({
      targetId: r.sourceId === productId ? r.targetId : r.sourceId,
      weight:   r.weight,
      type:     r.type,
    }))
    .sort((a, b) => b.weight - a.weight);
}

/**
 * Build a bidirectional adjacency map: productId → [relationships].
 * More efficient than calling getRelated() repeatedly on a large graph.
 */
export function buildRelationshipMap(
  products: Product[],
): Map<string, ProductRelationship[]> {
  const rels = inferRelationships(products);
  const map  = new Map<string, ProductRelationship[]>();

  for (const rel of rels) {
    if (!map.has(rel.sourceId)) map.set(rel.sourceId, []);
    if (!map.has(rel.targetId)) map.set(rel.targetId, []);
    map.get(rel.sourceId)!.push(rel);
    // Mirror: make graph bidirectional
    map.get(rel.targetId)!.push({
      sourceId: rel.targetId,
      targetId: rel.sourceId,
      type:     rel.type,
      weight:   rel.weight,
    });
  }

  return map;
}
