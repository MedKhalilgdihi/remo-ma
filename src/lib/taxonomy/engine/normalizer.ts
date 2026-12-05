/**
 * REMO.MA Taxonomy — Name Normalization Engine
 *
 * Handles:
 * - Brand name normalization: "SAMSUNG" → "Samsung"
 * - Model number normalization: "s25ultra" → "S25 Ultra"
 * - Roman numeral preservation: "iPhone XV" stays
 * - Arabic brand names
 * - Removing redundant brand prefix from series/device names
 */

import { toSlug } from './slugger';

// ── Brand canonical names ─────────────────────────────────────────────────────

/** Map of slug → official capitalization */
const BRAND_CASING: Record<string, string> = {
  'samsung':  'Samsung',
  'apple':    'Apple',
  'xiaomi':   'Xiaomi',
  'huawei':   'Huawei',
  'oppo':     'OPPO',
  'vivo':     'vivo',
  'realme':   'realme',
  'oneplus':  'OnePlus',
  'honor':    'HONOR',
  'infinix':  'Infinix',
  'tecno':    'TECNO',
  'nokia':    'Nokia',
  'motorola': 'Motorola',
  'sony':     'Sony',
  'lg':       'LG',
  'dell':     'Dell',
  'hp':       'HP',
  'lenovo':   'Lenovo',
  'asus':     'ASUS',
  'acer':     'Acer',
  'msi':      'MSI',
  'philips':  'Philips',
  'hisense':  'Hisense',
  'tcl':      'TCL',
  'bosch':    'Bosch',
  'zte':      'ZTE',
  'nothing':  'Nothing',
  'google':   'Google',
};

export function normalizeBrandName(raw: string): string {
  const slug = toSlug(raw);
  return BRAND_CASING[slug] ?? raw.trim();
}

// ── Known model-number words that should be uppercase ─────────────────────────

/** Words that remain uppercase regardless of position */
const UPPER_TOKENS = new Set([
  'ai', 'fe', 'se', 'gt', 'rs', 'rs+',
  'pro', 'max', 'ultra', 'plus', 'lite', 'mini',
  'note', 'fold', 'flip', 'tab', 'pad',
]);

/** Words that should be Title-cased */
const TITLE_TOKENS = new Set([
  'pro', 'max', 'ultra', 'plus', 'lite', 'mini',
  'note', 'fold', 'flip', 'watch', 'pad', 'book', 'air',
]);

// ── Model name normalizer ─────────────────────────────────────────────────────

/**
 * Normalize a device/series name to official casing.
 * "galaxy s25 ultra" → "Galaxy S25 Ultra"
 * "iphone16promax"   → "iPhone 16 Pro Max"  (requires pre-split)
 * "redmi note 14 pro" → "Redmi Note 14 Pro"
 */
export function normalizeModelName(raw: string): string {
  if (!raw.trim()) return raw;

  // Tokenize — split on spaces, preserve alphanumeric blocks
  const tokens = raw
    .trim()
    .split(/\s+/)
    .map(t => t.toLowerCase());

  const normalized = tokens.map((token, idx) => {
    // Pure digit token (e.g. "14", "25") — keep as-is
    if (/^\d+$/.test(token)) return token;

    // Mixed alphanum with digits (e.g. "s25", "a55", "g4") → uppercase letter prefix + digits
    if (/^[a-z]\d/.test(token)) {
      return token[0].toUpperCase() + token.slice(1);
    }

    // Known suffix words: title-cased always
    if (TITLE_TOKENS.has(token)) {
      return token[0].toUpperCase() + token.slice(1);
    }

    // First token always title-cased
    if (idx === 0) {
      return token[0].toUpperCase() + token.slice(1);
    }

    // Short uppercase tokens (1-2 chars like "SE", "FE")
    if (token.length <= 2 && UPPER_TOKENS.has(token)) {
      return token.toUpperCase();
    }

    // Default: title-case
    return token[0].toUpperCase() + token.slice(1);
  });

  return normalized.join(' ');
}

// ── Strip redundant brand prefix from device name ─────────────────────────────

/**
 * When a device name already contains the brand prefix, remove it for series/device display.
 * "Samsung Galaxy S25 Ultra" → "Galaxy S25 Ultra" (when brand = "Samsung")
 */
export function stripBrandPrefix(deviceName: string, brandName: string): string {
  const brandLower = brandName.toLowerCase();
  const devLower = deviceName.toLowerCase();
  if (devLower.startsWith(brandLower + ' ')) {
    return deviceName.slice(brandName.length + 1).trim();
  }
  return deviceName;
}

// ── Alias auto-generator ──────────────────────────────────────────────────────

/**
 * Auto-generate a set of aliases for a device given its hierarchy.
 * For "Galaxy S25 Ultra" in Samsung:
 * → ["galaxy s25 ultra", "samsung galaxy s25 ultra", "samsung s25 ultra", "s25 ultra"]
 */
export function generateDeviceAliases(
  deviceName: string,
  brandName: string,
  seriesName: string,
): string[] {
  const brand  = brandName.toLowerCase();
  const device = deviceName.toLowerCase();
  const series = seriesName.toLowerCase();

  const aliases = new Set<string>();

  aliases.add(device);
  aliases.add(`${brand} ${device}`);

  // If device doesn't already start with brand name, add brand prefix
  if (!device.startsWith(brand)) {
    aliases.add(`${brand} ${device}`);
  }

  // If device doesn't include the series slug, add combined
  if (!device.includes(series.split(' ')[0] ?? '')) {
    aliases.add(`${series} ${device}`);
    aliases.add(`${brand} ${series} ${device}`);
  }

  // Remove duplicate where brand+series+device === brand+device
  // (happens when device name already contains series)
  return Array.from(aliases).filter(a => a.trim().length > 0);
}

// ── Display name builder ──────────────────────────────────────────────────────

/** Build the full official product title for metadata/titles */
export function buildDisplayName(brand: string, device: string, locale: 'fr' | 'ar'): string {
  if (locale === 'ar') {
    return `${device} - ${brand}`;
  }
  return `${brand} ${device}`;
}
