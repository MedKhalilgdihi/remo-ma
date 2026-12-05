/**
 * lib/geo/devices.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Precision-first device detection for AI-facing compatibility facts.
 *
 * The PDP "Compatibilité" tab was removed because brand-level inference
 * ("Samsung accessory → fits every Galaxy") produced wrong claims. Here we
 * only state a fit when the product TITLE explicitly names a known device
 * (lib/knowledge/EntityGraph DEVICE_ENTITIES), using:
 *   - whole-word matching (no "S2" inside "S25")
 *   - longest alias wins ("Galaxy S25 Ultra" beats "Galaxy S25")
 * Recall is low on purpose: a missing claim costs nothing, a wrong one
 * gets repeated by ChatGPT/Gemini and returned by customers.
 */

import { DEVICE_ENTITIES, type DeviceEntity } from '@/lib/knowledge/EntityGraph';

/** Unicode combining diacritical marks (U+0300–U+036F), built from ASCII source. */
const COMBINING_MARKS = new RegExp(`[${String.fromCharCode(0x300)}-${String.fromCharCode(0x36f)}]`, 'g');

/** Lowercase, accent-free, alphanumerics separated by single spaces. */
function toWords(value: string): string {
  return value
    .normalize('NFD')
    .replace(COMBINING_MARKS, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Fragments that identify an accessory (category slug or product name). */
const ACCESSORY_HINTS = [
  'coque', 'etui', 'housse', 'pochette', 'verre trempe', 'protection',
  'protege', 'film', 'chargeur', 'cable', 'support', 'bracelet', 'case', 'cover',
];

export function isAccessoryProduct(productName: string, categorySlug?: string): boolean {
  const haystack = ` ${toWords(`${categorySlug ?? ''} ${productName}`)} `;
  return ACCESSORY_HINTS.some(hint => haystack.includes(` ${hint}`));
}

/** The device explicitly named in a product title, if any. */
export function detectNamedDevice(productName: string): DeviceEntity | undefined {
  const title = ` ${toWords(productName)} `;
  let best: { device: DeviceEntity; length: number } | undefined;

  for (const device of DEVICE_ENTITIES) {
    for (const alias of [device.nameFr, ...device.aliases]) {
      const words = toWords(alias);
      if (words.length < 5) continue;                      // too ambiguous ("s25")
      if (!title.includes(` ${words} `)) continue;         // whole words only
      if (!best || words.length > best.length) best = { device, length: words.length };
    }
  }
  return best?.device;
}

/** Brand display name from an EntityGraph brand slug ("samsung" → "Samsung"). */
export function deviceBrandName(device: DeviceEntity): string {
  const slug = device.brandSlug;
  if (slug === 'apple') return 'Apple';
  return slug.charAt(0).toUpperCase() + slug.slice(1);
}
