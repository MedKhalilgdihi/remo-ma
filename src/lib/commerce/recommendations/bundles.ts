/**
 * bundles.ts — Smart bundle builder.
 * ─────────────────────────────────────────────────────────────────────────────
 * Assembles "Complete your setup" bundles from a primary product (anchor)
 * and ecosystem companions detected by the product graph.
 *
 * Bundle anatomy:
 *   anchor      → the product the user is looking at
 *   companions  → 1–3 ecosystem accessories / compatible items
 *   totalPrice  → sum of all prices (no forced discount — keeps margins clean)
 *   tagline     → localised merchandising copy
 */

import type { Product } from '@/types';
import type { SmartBundle } from '../types';
import { getEcosystemProducts } from './ecosystem';

// ── Tagline pool ──────────────────────────────────────────────────────────────

const TAGLINES: Array<{ fr: string; ar: string }> = [
  { fr: "L'ensemble parfait",          ar: 'الطقم المثالي' },
  { fr: 'Complétez votre setup',       ar: 'أكمل إعدادك' },
  { fr: 'Tout ce qu\'il vous faut',    ar: 'كل ما تحتاجه' },
  { fr: 'L\'expérience complète',      ar: 'التجربة الكاملة' },
  { fr: 'Pensé pour aller ensemble',   ar: 'مصمم ليكمل بعضه' },
];

/** Deterministic tagline selection from product id — stable across renders */
function pickTagline(anchor: Product): { fr: string; ar: string } {
  const n = parseInt(anchor.id.replace(/\D/g, '').slice(-3) || '0', 10);
  return TAGLINES[n % TAGLINES.length];
}

// ── Single bundle builder ─────────────────────────────────────────────────────

/**
 * Build a smart bundle centred on `anchor`.
 * Returns null if no suitable companions are found.
 */
export function buildBundle(
  anchor:       Product,
  pool:         Product[],
  maxCompanions = 3,
): SmartBundle | null {
  const companions = getEcosystemProducts(anchor, pool, maxCompanions);
  if (companions.length === 0) return null;

  const totalPrice = anchor.price + companions.reduce((s, p) => s + p.price, 0);
  const tagline    = pickTagline(anchor);

  return {
    anchor,
    companions,
    totalPrice,
    taglineFr: tagline.fr,
    taglineAr: tagline.ar,
  };
}

// ── Best-bundle picker ────────────────────────────────────────────────────────

/**
 * From a list of candidate anchor products, find the one that yields
 * the richest bundle (most companions). Used for homepage ecosystem sections.
 */
export function bestBundle(
  candidates: Product[],
  pool:       Product[],
): SmartBundle | null {
  let best: SmartBundle | null = null;

  for (const candidate of candidates.slice(0, 8)) {
    const bundle = buildBundle(candidate, pool);
    if (bundle && (!best || bundle.companions.length > best.companions.length)) {
      best = bundle;
    }
  }

  return best;
}

// ── Multi-bundle set ──────────────────────────────────────────────────────────

/**
 * Build up to `count` distinct bundles from a candidate pool.
 * Each bundle has a unique anchor.
 */
export function buildBundleSet(
  candidates: Product[],
  pool:       Product[],
  count = 3,
): SmartBundle[] {
  const bundles: SmartBundle[] = [];
  const usedAnchors = new Set<string>();

  for (const candidate of candidates) {
    if (bundles.length >= count) break;
    if (usedAnchors.has(candidate.id)) continue;

    const bundle = buildBundle(candidate, pool, 2);
    if (bundle) {
      bundles.push(bundle);
      usedAnchors.add(candidate.id);
      // Also mark companions as used anchors to maximise variety
      bundle.companions.forEach(c => usedAnchors.add(c.id));
    }
  }

  return bundles;
}
