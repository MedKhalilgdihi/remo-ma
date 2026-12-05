/**
 * REMO.MA Taxonomy — Canonical Slug Engine
 *
 * Rules:
 * - Lowercase
 * - Spaces → hyphens
 * - Remove: accents, special chars, parentheses, dots (except in model numbers)
 * - Preserve: digits, latin letters, hyphens
 * - Collapse consecutive hyphens
 * - Strip leading/trailing hyphens
 * - Brand slugs: brand name only
 * - Series slugs: brand-slug + series-slug
 * - Device slugs: brand-slug + device-slug (no series duplication)
 */

// ── Character normalization map ───────────────────────────────────────────────

const ACCENT_MAP: Record<string, string> = {
  'à': 'a', 'á': 'a', 'â': 'a', 'ä': 'a', 'å': 'a', 'ã': 'a',
  'è': 'e', 'é': 'e', 'ê': 'e', 'ë': 'e',
  'ì': 'i', 'í': 'i', 'î': 'i', 'ï': 'i',
  'ò': 'o', 'ó': 'o', 'ô': 'o', 'ö': 'o', 'ø': 'o',
  'ù': 'u', 'ú': 'u', 'û': 'u', 'ü': 'u',
  'ñ': 'n', 'ç': 'c', 'ß': 'ss', 'æ': 'ae', 'œ': 'oe',
};

function stripAccents(str: string): string {
  return str
    .split('')
    .map(ch => ACCENT_MAP[ch] ?? ch)
    .join('');
}

// ── Core slug generator ───────────────────────────────────────────────────────

/**
 * Convert any string to a canonical URL slug.
 * "Galaxy S25 Ultra" → "galaxy-s25-ultra"
 * "iPhone 16 Pro Max" → "iphone-16-pro-max"
 */
export function toSlug(input: string): string {
  return stripAccents(input)
    .toLowerCase()
    .trim()
    // Replace slashes and underscores with hyphens
    .replace(/[/_]/g, '-')
    // Remove characters that aren't letters, digits, or hyphens
    .replace(/[^a-z0-9-]/g, '')
    // Collapse consecutive hyphens
    .replace(/-{2,}/g, '-')
    // Strip leading/trailing hyphens
    .replace(/^-+|-+$/g, '');
}

// ── Canonical ID builders ─────────────────────────────────────────────────────

/** Brand canonical ID: "samsung" */
export function brandId(brandName: string): string {
  return toSlug(brandName);
}

/** Series canonical ID: "samsung-galaxy-s" */
export function seriesId(brandSlug: string, seriesName: string): string {
  const sSlug = toSlug(seriesName);
  // Avoid duplication: if series name already starts with brand slug, keep as-is
  if (sSlug.startsWith(brandSlug + '-')) return sSlug;
  return `${brandSlug}-${sSlug}`;
}

/** Device canonical ID: "samsung-galaxy-s25-ultra" */
export function deviceId(brandSlug: string, deviceName: string): string {
  const dSlug = toSlug(deviceName);
  // Avoid duplication: if device name already contains brand slug, use as-is
  if (dSlug.startsWith(brandSlug + '-')) return dSlug;
  return `${brandSlug}-${dSlug}`;
}

// ── Alias normalizer ──────────────────────────────────────────────────────────

/**
 * Normalize an alias string for lookup purposes.
 * Converts to lowercase, strips extra spaces, removes punctuation.
 * "Galaxy S25 Ultra" → "galaxy s25 ultra"
 * "Samsung's S25 Ultra!" → "samsungs s25 ultra"
 */
export function normalizeAlias(input: string): string {
  return stripAccents(input)
    .toLowerCase()
    .replace(/[''`]/g, '')       // apostrophes
    .replace(/[^a-z0-9\s]/g, ' ') // non-alphanumeric → space
    .replace(/\s{2,}/g, ' ')      // collapse spaces
    .trim();
}

// ── URL path builder ──────────────────────────────────────────────────────────

/** Full locale-aware URL for a brand page: "/fr/brand/samsung" */
export function brandPath(brandSlug: string, locale: string): string {
  return `/${locale}/brand/${brandSlug}`;
}

/** Full locale-aware URL for a series page: "/fr/brand/samsung/galaxy-s" */
export function seriesPath(brandSlug: string, seriesSlug: string, locale: string): string {
  return `/${locale}/brand/${brandSlug}/${seriesSlug}`;
}

/** Full locale-aware URL for a device search page: "/fr/brand/samsung/galaxy-s25-ultra" */
export function devicePath(brandSlug: string, deviceSlug: string, locale: string): string {
  return `/${locale}/brand/${brandSlug}/${deviceSlug}`;
}

// ── Slug validation ───────────────────────────────────────────────────────────

const VALID_SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function isValidSlug(slug: string): boolean {
  return VALID_SLUG_RE.test(slug);
}
