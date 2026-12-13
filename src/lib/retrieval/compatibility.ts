/**
 * lib/retrieval/compatibility.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Build AI-readable compatibility blocks from product data.
 *
 * A compatibility block answers the question:
 *   "This accessory/product works with these devices."
 *
 * This is the #1 retrieval query for accessory categories:
 *   - "Coque pour Galaxy S25 Ultra au Maroc ?"
 *   - "Chargeur compatible iPhone 15 ?"
 *   - "Écouteurs pour Samsung ?"
 *
 * The block is:
 *  - Rendered on the PDP in a dedicated Compatibilité tab
 *  - Injected as JSON-LD for AI crawlers
 *  - Used to generate AnswerNodes for the FAQPage schema
 *
 * Never QAPage: Google reserves it for one question asked by a user with
 * community answers, and requires answerCount. Search Console reported
 * "Champ answerCount manquant (dans mainEntity)" for the old QAPage markup.
 */

import type { Product }            from '@/types';
import type { CompatibilityBlock, CompatibilityEntry } from './types';

// ── Brand → device families ───────────────────────────────────────────────────
// These are the most common device families sold as primary devices.
// Accessories (coques, chargeurs, cables) are matched against these.

const BRAND_FAMILIES: Record<string, { nameFr: string; nameAr: string; devices: string[] }> = {
  Samsung: {
    nameFr: 'Samsung Galaxy',
    nameAr: 'سامسونج غالاكسي',
    devices: ['Galaxy S25 Ultra', 'Galaxy S25+', 'Galaxy S25', 'Galaxy S24 Ultra', 'Galaxy S24+', 'Galaxy S24', 'Galaxy A55', 'Galaxy A35', 'Galaxy A15'],
  },
  Apple: {
    nameFr: 'iPhone',
    nameAr: 'آيفون',
    devices: ['iPhone 16 Pro Max', 'iPhone 16 Pro', 'iPhone 16', 'iPhone 15 Pro Max', 'iPhone 15', 'iPhone 14'],
  },
  Xiaomi: {
    nameFr: 'Xiaomi',
    nameAr: 'شاومي',
    devices: ['Xiaomi 14', 'Redmi Note 13', 'Redmi Note 12', 'POCO X6', 'POCO M6'],
  },
  Huawei: {
    nameFr: 'Huawei',
    nameAr: 'هواوي',
    devices: ['Huawei Nova 12', 'Huawei P60', 'Mate 60'],
  },
  Oppo: {
    nameFr: 'OPPO',
    nameAr: 'أوبو',
    devices: ['OPPO A98', 'OPPO Find X7', 'Reno 11'],
  },
};

// ── Connector types → compatible charge protocols ─────────────────────────────

const CONNECTOR_COMPATIBILITY: Record<string, { nameFr: string; nameAr: string; brands: string[] }> = {
  'usb-c': {
    nameFr: 'USB-C',
    nameAr: 'USB-C',
    brands: ['Samsung', 'Xiaomi', 'Huawei', 'Oppo', 'Google'],
  },
  'lightning': {
    nameFr: 'Lightning',
    nameAr: 'لايتنينج',
    brands: ['Apple'],
  },
  'micro-usb': {
    nameFr: 'Micro-USB',
    nameAr: 'ميكرو USB',
    brands: ['anciens modèles'],
  },
};

// ── Main builder ──────────────────────────────────────────────────────────────

export function buildCompatibilityBlock(product: Product): CompatibilityBlock | undefined {
  const catSlug = product.category?.slug ?? '';
  const tags    = (product.tags ?? []).map(t => t.toLowerCase());

  // Only build for accessory categories
  const isAccessory = [
    'coque', 'chargeur', 'cable', 'ecouteur', 'casque',
    'protection', 'etui', 'housse', 'stand', 'support',
    'bracelet', 'adaptateur', 'hub', 'dock',
  ].some(f => catSlug.includes(f) || tags.some(t => t.includes(f)));

  if (!isAccessory) return undefined;

  const entries: CompatibilityEntry[] = [];

  // ── Strategy 1: Brand-based matching ──────────────────────────────────────
  // If accessory has same brand as a device family → confirm compatibility
  if (product.brand) {
    const family = BRAND_FAMILIES[product.brand];
    if (family) {
      // This accessory is from the same brand → compatible with brand's top devices
      for (const device of family.devices.slice(0, 5)) {
        entries.push({
          deviceName:   device,
          deviceNameAr: device, // model names don't translate
          brand:        product.brand,
          isConfirmed:  true,
          notes:        `Compatibilité ${product.brand} confirmée`,
          notesAr:      `توافق ${product.brand} مؤكد`,
        });
      }
    }
  }

  // ── Strategy 2: Tag-based matching ────────────────────────────────────────
  // Tags like "samsung", "iphone", "xiaomi" signal explicit compatibility
  for (const [brand, family] of Object.entries(BRAND_FAMILIES)) {
    if (tags.some(t => t.includes(brand.toLowerCase()))) {
      for (const device of family.devices.slice(0, 3)) {
        if (!entries.find(e => e.deviceName === device)) {
          entries.push({
            deviceName:   device,
            deviceNameAr: device,
            brand,
            isConfirmed:  true,
          });
        }
      }
    }
  }

  // ── Strategy 3: Connector-type matching ───────────────────────────────────
  // Cables and chargers: match by connector type in tags
  if (catSlug.includes('chargeur') || catSlug.includes('cable')) {
    for (const [connectorKey, info] of Object.entries(CONNECTOR_COMPATIBILITY)) {
      if (tags.some(t => t.includes(connectorKey))) {
        for (const brand of info.brands) {
          const family = BRAND_FAMILIES[brand];
          if (family) {
            for (const device of family.devices.slice(0, 2)) {
              if (!entries.find(e => e.deviceName === device)) {
                entries.push({
                  deviceName:   device,
                  deviceNameAr: device,
                  brand,
                  isConfirmed:  true,
                  notes:        `Connecteur ${info.nameFr}`,
                  notesAr:      `موصل ${info.nameAr}`,
                });
              }
            }
          }
        }
        break; // stop at first matched connector
      }
    }
  }

  // ── Strategy 4: Universal accessory fallback ──────────────────────────────
  // Universal coques/protections → suggest top brands generically
  if (entries.length === 0) {
    // Infer from product name via simple heuristic
    const nameFr = product.name.fr.toLowerCase();
    for (const [brand, family] of Object.entries(BRAND_FAMILIES)) {
      if (nameFr.includes(brand.toLowerCase())) {
        for (const device of family.devices.slice(0, 4)) {
          entries.push({
            deviceName:   device,
            deviceNameAr: device,
            brand,
            isConfirmed:  true,
          });
        }
        break;
      }
    }
  }

  if (entries.length === 0) return undefined;

  // ── Build summary text ────────────────────────────────────────────────────
  const topDevicesFr = entries.slice(0, 3).map(e => e.deviceName).join(', ');
  const topDevicesAr = entries.slice(0, 3).map(e => e.deviceNameAr).join('، ');
  const etcFr        = entries.length > 3 ? ` et ${entries.length - 3} autres modèles` : '';
  const etcAr        = entries.length > 3 ? ` و${entries.length - 3} طرازات أخرى` : '';

  return {
    productId:      product.id,
    productName:    product.name.fr,
    compatibleWith: entries,
    summaryFr: `${product.name.fr} est compatible avec ${topDevicesFr}${etcFr}.`,
    summaryAr: `${product.name.ar} متوافق مع ${topDevicesAr}${etcAr}.`,
  };
}

// ── Retrieval JSON-LD for compatibility ───────────────────────────────────────

/** FAQPage (a question written by the store), not QAPage — see header. */
export function buildCompatibilityJsonLd(block: CompatibilityBlock): object {
  return {
    '@context': 'https://schema.org',
    '@type':    'FAQPage',
    'mainEntity': [{
      '@type': 'Question',
      'name':  `Avec quels appareils est compatible ${block.productName} ?`,
      'acceptedAnswer': {
        '@type': 'Answer',
        'text':  block.summaryFr,
      },
    }],
  };
}
