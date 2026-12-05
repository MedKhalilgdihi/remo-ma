/**
 * ecosystem.ts — Ecosystem & accessory recommendation engine.
 * ─────────────────────────────────────────────────────────────────────────────
 * "Complete your setup" / "Works perfectly with" / "From the same universe"
 *
 * Three recommendation modes:
 *  1. getEcosystemProducts — graph-based (compatible + accessory + setup)
 *  2. getFrequentlyBought  — graph-based (frequently_bought edges)
 *  3. getBrandEcosystem    — same brand, different categories
 */

import type { Product } from '@/types';
import type { RelationshipType } from '../types';
import { buildRelationshipMap } from '../graph/ProductGraph';

// Types considered "ecosystem" (vs alternatives which are same-category)
const ECOSYSTEM_TYPES: RelationshipType[] = [
  'compatible',
  'accessory',
  'setup_completion',
  'ecosystem',
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function buildProductMap(pool: Product[]): Map<string, Product> {
  return new Map(pool.map(p => [p.id, p]));
}

function isAvailable(p: Product): boolean {
  return p.status === 'active' && p.stock > 0;
}

// ── Ecosystem products ────────────────────────────────────────────────────────

/**
 * Get products that belong to the same ecosystem as `anchor`.
 * Uses graph edges: compatible, accessory, setup_completion, ecosystem.
 */
export function getEcosystemProducts(
  anchor:  Product,
  pool:    Product[],
  limit = 6,
): Product[] {
  const productMap = buildProductMap(pool);
  const relMap     = buildRelationshipMap(pool);

  const edges = (relMap.get(anchor.id) ?? [])
    .filter(r => ECOSYSTEM_TYPES.includes(r.type))
    .sort((a, b) => b.weight - a.weight);

  const result: Product[] = [];
  for (const edge of edges) {
    if (result.length >= limit) break;
    const p = productMap.get(edge.targetId);
    if (p && p.id !== anchor.id && isAvailable(p)) {
      result.push(p);
    }
  }
  return result;
}

// ── Frequently bought together ────────────────────────────────────────────────

/**
 * Products commonly purchased alongside `anchor`.
 * Based on frequently_bought graph edges.
 */
export function getFrequentlyBought(
  anchor:  Product,
  pool:    Product[],
  limit = 4,
): Product[] {
  const productMap = buildProductMap(pool);
  const relMap     = buildRelationshipMap(pool);

  return (relMap.get(anchor.id) ?? [])
    .filter(r => r.type === 'frequently_bought')
    .sort((a, b) => b.weight - a.weight)
    .map(r => productMap.get(r.targetId))
    .filter((p): p is Product => !!p && p.id !== anchor.id && isAvailable(p))
    .slice(0, limit);
}

// ── Brand ecosystem ───────────────────────────────────────────────────────────

/**
 * Other products from the same brand but different categories.
 * "Explore the full [Brand] universe."
 */
export function getBrandEcosystem(
  anchor:  Product,
  pool:    Product[],
  limit = 8,
): Product[] {
  if (!anchor.brand) return [];
  const brand = anchor.brand.toLowerCase();

  return pool
    .filter(p =>
      p.brand?.toLowerCase() === brand &&
      p.id !== anchor.id &&
      p.categoryId !== anchor.categoryId &&
      isAvailable(p)
    )
    .slice(0, limit);
}

// ── Setup completion ──────────────────────────────────────────────────────────

/**
 * What does this product need to complete a setup?
 * E.g. a microphone → mic stand, pop filter, audio interface.
 */
export function getSetupCompletions(
  anchor:  Product,
  pool:    Product[],
  limit = 3,
): Product[] {
  const productMap = buildProductMap(pool);
  const relMap     = buildRelationshipMap(pool);

  return (relMap.get(anchor.id) ?? [])
    .filter(r => r.type === 'setup_completion')
    .sort((a, b) => b.weight - a.weight)
    .map(r => productMap.get(r.targetId))
    .filter((p): p is Product => !!p && p.id !== anchor.id && isAvailable(p))
    .slice(0, limit);
}
