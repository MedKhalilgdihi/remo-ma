/**
 * MetadataExtractor.ts — Product metadata extraction & normalisation
 * ─────────────────────────────────────────────────────────────────────────────
 * Derives enriched metadata from raw WooCommerce Product fields.
 *
 * Extraction axes:
 *  1. Brand   — from product.brand field, then name-pattern inference
 *  2. Price tier   — MAD thresholds calibrated for Moroccan market
 *  3. Discount     — calculated from originalPrice vs price
 *  4. Tags         — normalised, deduplicated, lowercased
 *  5. Product role — anchor / accessory / upgrade / companion / standalone
 *  6. isLimited    — low-stock urgency flag
 *  7. isStrongDeal — ≥30% discount flag
 *
 * Pure functions — no I/O, no side effects.
 */

import type { Product } from '@/types';
import type {
  ProductMetadata,
  PriceTier,
  ProductRole,
  EcosystemFamily,
} from './types';

// ── Price tier thresholds (MAD) ───────────────────────────────────────────────
// Calibrated for the Moroccan e-commerce market (mobile-first, price-sensitive).

const PRICE_THRESHOLDS: [PriceTier, number][] = [
  ['budget',  200],
  ['mid',     800],
  ['premium', 3000],
  // above 3000 → 'luxury'
];

// ── Brand detection patterns ──────────────────────────────────────────────────
// [regex to match in product name (case-insensitive), canonical brand name]
// Applied only when product.brand is missing.

const BRAND_PATTERNS: [RegExp, string][] = [
  // Tech / Mobile
  [/\bsamsung\b/i,    'Samsung'],
  [/\bapple\b|\biphone\b|\bipad\b|\bairpods\b/i, 'Apple'],
  [/\bhuawei\b/i,     'Huawei'],
  [/\bxiaomi\b|\bredmi\b|\bpoco\b/i, 'Xiaomi'],
  [/\boppo\b/i,       'Oppo'],
  [/\brealme\b/i,     'Realme'],
  [/\binfinix\b/i,    'Infinix'],
  [/\btecno\b/i,      'Tecno'],
  [/\bnokia\b/i,      'Nokia'],
  [/\blg\b/i,         'LG'],
  [/\bsony\b/i,       'Sony'],
  [/\bhp\b/i,         'HP'],
  [/\bdell\b/i,       'Dell'],
  [/\blenovo\b/i,     'Lenovo'],
  [/\basus\b/i,       'Asus'],
  [/\bacer\b/i,       'Acer'],
  // Audio
  [/\bJBL\b/i,        'JBL'],
  [/\bmarshall\b/i,   'Marshall'],
  [/\bbose\b/i,       'Bose'],
  [/\bbeats\b/i,      'Beats'],
  [/\bsennheiser\b/i, 'Sennheiser'],
  [/\banker\b|\bsoundcore\b/i, 'Anker'],
  [/\bhaylou\b/i,     'Haylou'],
  // Fashion / Sport
  [/\bnike\b/i,       'Nike'],
  [/\badidas\b/i,     'Adidas'],
  [/\bpuma\b/i,       'Puma'],
  [/\breebok\b/i,     'Reebok'],
  [/\bnew balance\b/i,'New Balance'],
  [/\blacoste\b/i,    'Lacoste'],
  // Beauty
  [/\bl'?or[eé]al\b/i,'L\'Oréal'],
  [/\bnivea\b/i,      'Nivea'],
  [/\bgarniers?\b/i,  'Garnier'],
  [/\bdove\b/i,       'Dove'],
  [/\bpantene\b/i,    'Pantene'],
  // Watches
  [/\bcasio\b/i,      'Casio'],
  [/\btimex\b/i,      'Timex'],
  [/\bgarmin\b/i,     'Garmin'],
];

// ── Accessory tag fragments ───────────────────────────────────────────────────

const ACCESSORY_TAG_FRAGMENTS = [
  'accessoire', 'coque', 'chargeur', 'cable', 'etui', 'housse',
  'protection', 'ecran', 'verre', 'stand', 'support', 'kit',
  'compatible', 'bracelet', 'sangle', 'adaptateur', 'dock', 'hub',
  'pochette', 'stylet', 'clavier', 'filtre', 'nettoyant', 'patch',
];

// ── Upgrade / complement tag fragments ───────────────────────────────────────

const UPGRADE_TAG_FRAGMENTS = ['pro', 'plus', 'ultra', 'max', 'premium', 'elite'];

// ── Helpers ───────────────────────────────────────────────────────────────────

function normTag(tag: string): string {
  return tag.toLowerCase().trim().replace(/\s+/g, '-');
}

function hasFragment(str: string, fragments: string[]): boolean {
  const lower = str.toLowerCase();
  return fragments.some(f => lower.includes(f));
}

// ── Price tier ────────────────────────────────────────────────────────────────

export function detectPriceTier(price: number): PriceTier {
  for (const [tier, max] of PRICE_THRESHOLDS) {
    if (price < max) return tier;
  }
  return 'luxury';
}

// ── Brand extraction ──────────────────────────────────────────────────────────

/**
 * Resolve brand from product data:
 *  1. Explicit `product.brand` field (set by transformer from WC meta_data)
 *  2. Pattern match against localised product name
 *  3. null — no brand detected
 */
export function extractBrand(product: Product): string | null {
  if (product.brand) return product.brand;

  // Try both locales of the product name
  const nameText = `${product.name.fr} ${product.name.ar}`;
  for (const [pattern, canonical] of BRAND_PATTERNS) {
    if (pattern.test(nameText)) return canonical;
  }

  return null;
}

// ── Tag normalisation ─────────────────────────────────────────────────────────

export function normalizeTags(rawTags: string[]): string[] {
  const seen = new Set<string>();
  return rawTags
    .map(normTag)
    .filter(t => {
      if (!t || t.length < 2 || seen.has(t)) return false;
      seen.add(t);
      return true;
    });
}

// ── Product role ──────────────────────────────────────────────────────────────

/**
 * Classify product's role in the commerce graph.
 * Uses tags and category slug to determine if it's an accessory, upgrade, etc.
 */
export function detectProductRole(
  product:      Product,
  categorySlug?: string,
): ProductRole {
  const allText = [
    ...(product.tags ?? []),
    categorySlug ?? '',
    product.name.fr,
  ].join(' ').toLowerCase();

  // Explicit accessory signal
  if (hasFragment(allText, ACCESSORY_TAG_FRAGMENTS)) return 'accessory';

  // Upgrade signal (Pro, Max, Ultra...)
  if (hasFragment(allText, UPGRADE_TAG_FRAGMENTS)) return 'upgrade';

  // If category slug contains "accessoire" → accessory
  if (categorySlug && hasFragment(categorySlug, ['accessoire', 'accessory'])) {
    return 'accessory';
  }

  // If priced much cheaper than typical anchors (heuristic) → companion
  if (product.price < 100) return 'companion';

  return 'standalone';
}

// ── Main extractor ────────────────────────────────────────────────────────────

/**
 * Extract full ProductMetadata from a WooCommerce-transformed Product.
 * @param product     - Transformed product from woocommerce.server.ts
 * @param categorySlug - Resolved category slug (optional, improves accuracy)
 * @param ecosystemFamily - Pre-detected ecosystem family from EcosystemDetector
 */
export function extractMetadata(
  product:        Product,
  categorySlug?:  string,
  ecosystemFamily?: EcosystemFamily,
): ProductMetadata {
  const brand          = extractBrand(product);
  const priceTier      = detectPriceTier(product.price);
  const normalizedTags = normalizeTags(product.tags ?? []);
  const role           = detectProductRole(product, categorySlug);

  const discountPct = product.originalPrice && product.originalPrice > product.price
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;

  const isAccessory  = role === 'accessory';
  const isLimited    = product.stock > 0 && product.stock <= 5;
  const isStrongDeal = discountPct >= 30;

  return {
    brand,
    priceTier,
    discountPct,
    normalizedTags,
    role,
    ecosystemFamily: ecosystemFamily ?? 'unknown',
    isAccessory,
    isLimited,
    isStrongDeal,
  };
}
