/**
 * EcosystemDetector.ts — Automatic ecosystem family detection
 * ─────────────────────────────────────────────────────────────────────────────
 * Determines which product ecosystem universe(s) a product belongs to.
 *
 * Detection strategy (priority order):
 *  1. Category slug fragments (most reliable signal)
 *  2. Normalised product tags
 *  3. Product name keyword scan
 *
 * A product may belong to multiple ecosystem families (e.g. a gaming headset
 * belongs to both 'audio' and 'gaming').
 *
 * Pure functions — no I/O, no side effects.
 */

import type { Product } from '@/types';
import type { EcosystemFamily } from './types';

// ── Ecosystem detection rules ─────────────────────────────────────────────────
// Each rule maps an EcosystemFamily to the keyword fragments that indicate it.
// Fragments are matched against: categorySlug, tags, and product name (fr).

type DetectionRule = {
  family:   EcosystemFamily;
  slugs:    string[];    // category slug fragments
  tags:     string[];    // tag fragments
  names:    string[];    // product name fragments (fr/ar)
};

const RULES: DetectionRule[] = [
  {
    family: 'audio',
    slugs:  ['audio', 'son', 'musique', 'enceinte', 'casque', 'ecouteur', 'micro', 'studio', 'hifi'],
    tags:   ['audio', 'son', 'enceinte', 'casque', 'ecouteur', 'bluetooth', 'micro', 'speaker'],
    names:  ['casque', 'enceinte', 'écouteur', 'airpods', 'speaker', 'bose', 'jbl', 'marshall', 'sound'],
  },
  {
    family: 'mobile',
    slugs:  ['telephone', 'smartphone', 'mobile', 'gsm', 'iphone', 'android'],
    tags:   ['telephone', 'smartphone', 'mobile', 'gsm', 'android', 'iphone', 'coque', 'chargeur'],
    names:  ['iphone', 'samsung galaxy', 'redmi', 'poco', 'huawei', 'oppo', 'realme', 'infinix', 'tecno'],
  },
  {
    family: 'computing',
    slugs:  ['laptop', 'ordinateur', 'pc', 'tablette', 'informatique', 'clavier', 'souris', 'ecran'],
    tags:   ['laptop', 'ordinateur', 'pc', 'tablette', 'clavier', 'souris', 'ssd', 'ram', 'ecran'],
    names:  ['laptop', 'macbook', 'ipad', 'surface', 'chromebook', 'ultrabook', 'notebook'],
  },
  {
    family: 'wearable',
    slugs:  ['montre', 'smartwatch', 'bracelet-connecte', 'sport-connecte'],
    tags:   ['montre', 'smartwatch', 'bracelet', 'wearable', 'fitness', 'tracker'],
    names:  ['montre', 'smartwatch', 'galaxy watch', 'apple watch', 'fitbit', 'garmin', 'amazfit'],
  },
  {
    family: 'gaming',
    slugs:  ['gaming', 'jeux', 'manette', 'console', 'gamer'],
    tags:   ['gaming', 'gamer', 'manette', 'console', 'ps5', 'xbox', 'nintendo', 'rgb'],
    names:  ['gaming', 'gamer', 'playstation', 'xbox', 'nintendo', 'manette', 'joystick'],
  },
  {
    family: 'beauty',
    slugs:  ['beaute', 'soin', 'cosmetique', 'maquillage', 'parfum', 'cheveux', 'sante'],
    tags:   ['beaute', 'soin', 'maquillage', 'parfum', 'cheveux', 'serum', 'creme', 'lotion'],
    names:  ["l'oreal", 'garnier', 'nivea', 'dove', 'pantene', 'maybelline', 'nyx', 'mac'],
  },
  {
    family: 'fashion',
    slugs:  ['vetement', 'mode', 'chaussure', 'sac', 'accessoire-mode', 'lingerie', 'bijou'],
    tags:   ['mode', 'vetement', 'chaussure', 'sac', 'bijou', 'montre-mode', 'tendance'],
    names:  ['nike', 'adidas', 'puma', 'zara', 'h&m', 'lacoste', 'reebok'],
  },
  {
    family: 'sport',
    slugs:  ['sport', 'fitness', 'gym', 'musculation', 'yoga', 'running', 'football'],
    tags:   ['sport', 'fitness', 'musculation', 'yoga', 'running', 'gym', 'football', 'natation'],
    names:  ['haltere', 'tapis roulant', 'velo', 'kettlebell', 'resistance band'],
  },
  {
    family: 'home',
    slugs:  ['maison', 'cuisine', 'decoration', 'electro', 'electromenager', 'jardinage', 'rangement'],
    tags:   ['maison', 'cuisine', 'decoration', 'electromenager', 'rangement', 'luminaire'],
    names:  ['aspirateur', 'cafetière', 'friteuse', 'robot', 'thermomix', 'radiateur'],
  },
  {
    family: 'baby',
    slugs:  ['bebe', 'enfant', 'puericulture', 'jouet', 'maternite'],
    tags:   ['bebe', 'enfant', 'jouet', 'puericulture', 'naissance'],
    names:  ['bébé', 'enfant', 'poussette', 'siège auto', 'biberon', 'tétine'],
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function containsAny(haystack: string, needles: string[]): boolean {
  const lower = haystack.toLowerCase();
  return needles.some(n => lower.includes(n.toLowerCase()));
}

function scoreRule(rule: DetectionRule, context: DetectionContext): number {
  let score = 0;
  if (context.categorySlug && containsAny(context.categorySlug, rule.slugs)) score += 3;
  if (context.tags.some(t => containsAny(t, rule.tags)))                      score += 2;
  if (containsAny(context.nameFr, rule.names))                                score += 1;
  return score;
}

interface DetectionContext {
  categorySlug: string;
  tags:         string[];
  nameFr:       string;
}

// ── Main detector ─────────────────────────────────────────────────────────────

/**
 * Detect all ecosystem families a product belongs to.
 * Returns an array ordered by confidence (highest first).
 * Always returns at least ['unknown'] if nothing is detected.
 */
export function detectEcosystems(
  product:       Product,
  categorySlug?: string,
): EcosystemFamily[] {
  const ctx: DetectionContext = {
    categorySlug: categorySlug ?? product.category?.slug ?? '',
    tags:         product.tags ?? [],
    nameFr:       product.name.fr,
  };

  const scored = RULES
    .map(rule => ({ family: rule.family, score: scoreRule(rule, ctx) }))
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) return ['unknown'];

  // Return all families that have at least half the top score (multi-ecosystem)
  const topScore = scored[0].score;
  return scored
    .filter(r => r.score >= topScore * 0.5)
    .map(r => r.family);
}

/**
 * Get the primary (dominant) ecosystem family for a product.
 * Convenience wrapper for single-value contexts.
 */
export function detectPrimaryEcosystem(
  product:       Product,
  categorySlug?: string,
): EcosystemFamily {
  return detectEcosystems(product, categorySlug)[0];
}
