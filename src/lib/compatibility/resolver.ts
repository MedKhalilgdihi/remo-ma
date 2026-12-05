/**
 * lib/compatibility/resolver.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Compatibility Resolver — the core engine of Phase 2.
 *
 * Resolves compatibility relations for any product by combining:
 *  1. EntityGraph — formal device/ecosystem declarations
 *  2. Product tags — WC tag slugs (magsafe, gaming, usb-c, etc.)
 *  3. Product name/brand — heuristic inference
 *  4. Category slug — infers what type of accessory this is
 *
 * Outputs:
 *  - CompatibilityProfile for PDP sections
 *  - DeviceCompatibility[] for search ("S25 Ultra" → accessories)
 *  - AccessoryRecommendation[] for device pages
 *  - PairingHint[] for cart / bundle suggestions
 *
 * Zero I/O — pure synchronous function, safe for Server Components.
 */

import type { Product } from '@/types';
import type {
  CompatibilityProfile,
  DeviceCompatibility,
  AccessoryRecommendation,
  EcosystemMembership,
  PairingHint,
} from './types';
import {
  resolveDevice,
  getDeviceEcosystem,
  getEcosystemAccessories,
  ECOSYSTEMS,
} from '@/lib/knowledge/EntityGraph';

// ── Category → accessory type inference ──────────────────────────────────────

const ACCESSORY_CATEGORY_MAP: Record<string, {
  fr: string; ar: string; icon: string;
}> = {
  coque:         { fr: 'Coque de protection',    ar: 'غطاء حماية',     icon: '🛡️' },
  protection:    { fr: 'Protection',             ar: 'حماية',          icon: '🛡️' },
  pochette:      { fr: 'Pochette',               ar: 'حقيبة',          icon: '👜' },
  etui:          { fr: 'Étui',                   ar: 'حافظة',          icon: '📦' },
  verre:         { fr: 'Verre trempé',           ar: 'زجاج مقاوم',     icon: '🔲' },
  film:          { fr: 'Film protecteur',        ar: 'فيلم حماية',     icon: '📱' },
  chargeur:      { fr: 'Chargeur',               ar: 'شاحن',           icon: '⚡' },
  cable:         { fr: 'Câble',                  ar: 'كابل',           icon: '🔌' },
  powerbank:     { fr: 'Batterie externe',       ar: 'بطارية خارجية',  icon: '🔋' },
  batterie:      { fr: 'Batterie externe',       ar: 'بطارية خارجية',  icon: '🔋' },
  ecouteur:      { fr: 'Écouteurs / Casque',     ar: 'سماعات',         icon: '🎧' },
  airpods:       { fr: 'AirPods / TWS',          ar: 'سماعات لاسلكية', icon: '🎵' },
  support:       { fr: 'Support téléphone',      ar: 'حامل هاتف',      icon: '📐' },
  voiture:       { fr: 'Accessoire voiture',     ar: 'ملحق السيارة',   icon: '🚗' },
  montre:        { fr: 'Montre connectée',       ar: 'ساعة ذكية',      icon: '⌚' },
  bracelet:      { fr: 'Bracelet connecté',      ar: 'سوار ذكي',       icon: '⌚' },
  gaming:        { fr: 'Accessoire gaming',      ar: 'ملحق ألعاب',     icon: '🎮' },
  ventilateur:   { fr: 'Ventilateur mobile',     ar: 'مروحة للهاتف',   icon: '💨' },
  manette:       { fr: 'Manette de jeu',         ar: 'ذراع تحكم',      icon: '🕹️' },
  stylet:        { fr: 'Stylet / S Pen',         ar: 'قلم ذكي',        icon: '✏️' },
};

function inferAccessoryType(categorySlug: string): { fr: string; ar: string; icon: string } | null {
  const s = categorySlug.toLowerCase();
  for (const [key, val] of Object.entries(ACCESSORY_CATEGORY_MAP)) {
    if (s.includes(key)) return val;
  }
  return null;
}

// ── Brand → device families ───────────────────────────────────────────────────

const BRAND_DEVICE_FAMILIES: Record<string, {
  devices: Array<{ name: string; ar: string; slug: string }>;
  ecosystem: string;
}> = {
  Samsung: {
    ecosystem: 'samsung-galaxy',
    devices: [
      { name: 'Galaxy S25 Ultra', ar: 'غالاكسي S25 ألترا', slug: 'galaxy-s25-ultra' },
      { name: 'Galaxy S25+',      ar: 'غالاكسي S25 بلس',  slug: 'galaxy-s25-plus'  },
      { name: 'Galaxy S25',       ar: 'غالاكسي S25',       slug: 'galaxy-s25'       },
      { name: 'Galaxy S24 Ultra', ar: 'غالاكسي S24 ألترا', slug: 'galaxy-s24-ultra' },
      { name: 'Galaxy S24+',      ar: 'غالاكسي S24 بلس',  slug: 'galaxy-s24-plus'  },
      { name: 'Galaxy A55',       ar: 'غالاكسي A55',       slug: 'galaxy-a55'       },
      { name: 'Galaxy A35',       ar: 'غالاكسي A35',       slug: 'galaxy-a35'       },
    ],
  },
  Apple: {
    ecosystem: 'apple-iphone',
    devices: [
      { name: 'iPhone 16 Pro Max', ar: 'آيفون 16 برو ماكس', slug: 'iphone-16-pro-max' },
      { name: 'iPhone 16 Pro',     ar: 'آيفون 16 برو',      slug: 'iphone-16-pro'     },
      { name: 'iPhone 16',         ar: 'آيفون 16',           slug: 'iphone-16'         },
      { name: 'iPhone 15 Pro Max', ar: 'آيفون 15 برو ماكس', slug: 'iphone-15-pro-max' },
      { name: 'iPhone 15',         ar: 'آيفون 15',           slug: 'iphone-15'         },
      { name: 'iPhone 14',         ar: 'آيفون 14',           slug: 'iphone-14'         },
    ],
  },
  Xiaomi: {
    ecosystem: 'xiaomi-ecosystem',
    devices: [
      { name: 'Xiaomi 14',         ar: 'شاومي 14',            slug: 'xiaomi-14'           },
      { name: 'Redmi Note 13 Pro', ar: 'ريدمي نوت 13 برو',    slug: 'redmi-note-13-pro'   },
      { name: 'Redmi Note 13',     ar: 'ريدمي نوت 13',        slug: 'redmi-note-13'       },
      { name: 'POCO X6 Pro',       ar: 'بوكو X6 برو',         slug: 'poco-x6-pro'         },
    ],
  },
  Huawei: {
    ecosystem: 'huawei-ecosystem',
    devices: [
      { name: 'Huawei Nova 12', ar: 'هواوي نوفا 12', slug: 'huawei-nova-12' },
      { name: 'Huawei P60',     ar: 'هواوي P60',     slug: 'huawei-p60'     },
    ],
  },
};

// ── Tag → pairing hints ───────────────────────────────────────────────────────

const TAG_PAIRINGS: Record<string, PairingHint[]> = {
  gaming: [
    { categorySlug: 'ventilateur-gaming', categoryName: { fr: 'Ventilateur gaming', ar: 'مروحة جيمينج' }, reasonFr: 'Évite la surchauffe pendant les sessions de jeu', reasonAr: 'يمنع السخونة أثناء الجلسات', urgency: 'high' },
    { categorySlug: 'manette-gaming',     categoryName: { fr: 'Manette mobile',      ar: 'ذراع تحكم'    }, reasonFr: 'Contrôle précis pour les jeux FPS/MOBA',      reasonAr: 'تحكم دقيق في الألعاب',     urgency: 'high' },
    { categorySlug: 'batterie-externe',   categoryName: { fr: 'Batterie externe',    ar: 'بطارية خارجية'}, reasonFr: 'Les sessions de jeu drainent la batterie',   reasonAr: 'الجيمينج يستهلك البطارية', urgency: 'medium' },
  ],
  magsafe: [
    { categorySlug: 'chargeur-magsafe',   categoryName: { fr: 'Chargeur MagSafe',    ar: 'شاحن ماجسيف'  }, reasonFr: 'Recharge magnétique rapide sans fil',         reasonAr: 'شحن مغناطيسي سريع',        urgency: 'high'   },
    { categorySlug: 'support-magsafe',    categoryName: { fr: 'Support MagSafe',     ar: 'حامل ماجسيف'  }, reasonFr: 'Fixation magnétique voiture ou bureau',      reasonAr: 'حامل مغناطيسي للسيارة',    urgency: 'medium' },
  ],
  'anti-choc': [
    { categorySlug: 'verre-trempe',       categoryName: { fr: 'Verre trempé',        ar: 'زجاج مقاوم'   }, reasonFr: 'Protection écran complète avec coque anti-choc', reasonAr: 'حماية شاملة مع زجاج',   urgency: 'high'   },
    { categorySlug: 'film-camera',        categoryName: { fr: 'Film caméra',         ar: 'فيلم الكاميرا'}, reasonFr: 'Protège les lentilles de la caméra',         reasonAr: 'حماية العدسات',            urgency: 'medium' },
  ],
  premium: [
    { categorySlug: 'chargeur-rapide',    categoryName: { fr: 'Chargeur rapide',     ar: 'شاحن سريع'    }, reasonFr: 'Recharge rapide pour les modèles premium',   reasonAr: 'شحن سريع للهواتف المتميزة', urgency: 'medium' },
    { categorySlug: 'cable-premium',      categoryName: { fr: 'Câble premium',       ar: 'كابل متميز'   }, reasonFr: 'Câble en nylon tressé durable',              reasonAr: 'كابل نايلون متين',          urgency: 'low'    },
  ],
};

// ── Main resolver ─────────────────────────────────────────────────────────────

/**
 * Resolve full compatibility profile for a product.
 * Combines EntityGraph data with product tags and category inference.
 */
export function resolveCompatibility(product: Product): CompatibilityProfile {
  const catSlug  = product.category?.slug ?? '';
  const tags     = product.tags ?? [];
  const brand    = product.brand ?? '';
  const nameFr   = product.name.fr.toLowerCase();

  // ── 1. Compatible devices ─────────────────────────────────────────────────

  const compatibleWith: DeviceCompatibility[] = [];

  // Strategy A: from EntityGraph — try to resolve product name to a device
  const resolvedDevice = resolveDevice(nameFr);
  if (resolvedDevice) {
    const eco = getDeviceEcosystem(resolvedDevice.id);
    if (eco) {
      // The product itself IS a device — populate ecosystem instead
      // (handled in section 3)
    }
  }

  // Strategy B: from brand — accessory → add brand device family
  const brandFamily = BRAND_DEVICE_FAMILIES[brand];
  if (brandFamily) {
    for (const dev of brandFamily.devices) {
      compatibleWith.push({
        deviceSlug:   dev.slug,
        deviceName:   dev.name,
        deviceNameAr: dev.ar,
        brand,
        confidence:   'inferred',
      });
    }
  }

  // Strategy C: from tags — device mentions in tags
  for (const tag of tags) {
    // Tags like 'samsung', 'apple', 'xiaomi' → add that brand's devices
    const tagBrandFamily = BRAND_DEVICE_FAMILIES[
      Object.keys(BRAND_DEVICE_FAMILIES).find(k => k.toLowerCase() === tag) ?? ''
    ];
    if (tagBrandFamily && !brandFamily) {
      for (const dev of tagBrandFamily.devices.slice(0, 3)) {
        if (!compatibleWith.find(c => c.deviceSlug === dev.slug)) {
          compatibleWith.push({
            deviceSlug:   dev.slug,
            deviceName:   dev.name,
            deviceNameAr: dev.ar,
            brand:        Object.keys(BRAND_DEVICE_FAMILIES).find(k => k.toLowerCase() === tag) ?? tag,
            confidence:   'inferred',
          });
        }
      }
    }
  }

  // Strategy D: EntityGraph ecosystem accessories
  const ecoAccessories = brand ? getEcosystemAccessories(brand.toLowerCase()) : [];
  void ecoAccessories; // used below in pairings

  // ── 2. Accessory recommendations (for device products) ───────────────────

  const recommendedAccessories: AccessoryRecommendation[] = [];
  const accType = inferAccessoryType(catSlug);

  if (!accType && brand) {
    // This is likely a device — recommend accessories
    // Look for ecosystem by brand slug
    const eco2 = ECOSYSTEMS.find(e => e.brandSlug === brand.toLowerCase());
    const deviceEco = eco2 ? { complementaryCategoryIds: eco2.accessoryCategorySlugs } : null;
    if (deviceEco) {
      for (const cat of deviceEco.complementaryCategoryIds.slice(0, 6)) {
        const accInfo = inferAccessoryType(cat);
        if (accInfo) {
          recommendedAccessories.push({
            categorySlug: cat,
            categoryName: { fr: accInfo.fr, ar: accInfo.ar },
            icon:         accInfo.icon,
            priority:     'recommended',
            reasonFr:     `Accessoire compatible ${brand}`,
            reasonAr:     `ملحق متوافق مع ${brand}`,
          });
        }
      }
    }
  }

  // ── 3. Ecosystem membership ───────────────────────────────────────────────

  let ecosystem: EcosystemMembership | undefined;

  if (brand && BRAND_DEVICE_FAMILIES[brand]) {
    const ecoId = BRAND_DEVICE_FAMILIES[brand].ecosystem;
    const ecoData = ECOSYSTEMS.find(e => e.id === ecoId);

    if (ecoData) {
      ecosystem = {
        ecosystemId:   ecoData.id,
        ecosystemName: { fr: ecoData.nameFr, ar: ecoData.nameAr },
        brand,
        complementaryCategories: ecoData.accessoryCategorySlugs.slice(0, 5),
      };
    }
  }

  // ── 4. Pairing hints (bundle intent) ─────────────────────────────────────

  const pairsWith: PairingHint[] = [];
  const addedSlugs = new Set<string>();

  // From product tags
  for (const tag of tags) {
    const tagPairs = TAG_PAIRINGS[tag] ?? [];
    for (const hint of tagPairs) {
      if (!addedSlugs.has(hint.categorySlug)) {
        pairsWith.push(hint);
        addedSlugs.add(hint.categorySlug);
      }
    }
  }

  // Category-based pairings (coque → verre trempé, chargeur → cable)
  if (!pairsWith.length) {
    if (catSlug.includes('coque') || catSlug.includes('etui')) {
      pairsWith.push({
        categorySlug: 'verre-trempe',
        categoryName: { fr: 'Verre trempé', ar: 'زجاج مقاوم' },
        reasonFr:     'Protection écran complète avec votre coque',
        reasonAr:     'حماية شاملة مع الغطاء',
        urgency:      'high',
      });
    }
    if (catSlug.includes('chargeur')) {
      pairsWith.push({
        categorySlug: 'cable',
        categoryName: { fr: 'Câble USB-C', ar: 'كابل USB-C' },
        reasonFr:     'Câble de qualité pour la recharge rapide',
        reasonAr:     'كابل عالي الجودة للشحن السريع',
        urgency:      'medium',
      });
    }
    if (catSlug.includes('verre')) {
      pairsWith.push({
        categorySlug: 'coque-protection',
        categoryName: { fr: 'Coque de protection', ar: 'غطاء حماية' },
        reasonFr:     'Protection complète: verre + coque',
        reasonAr:     'حماية كاملة: زجاج + غطاء',
        urgency:      'high',
      });
    }
  }

  return {
    productId:               product.id,
    productSlug:             product.slug,
    productName:             product.name,
    compatibleWith:          compatibleWith.slice(0, 8),
    recommendedAccessories:  recommendedAccessories.slice(0, 6),
    ecosystem,
    pairsWith:               pairsWith.slice(0, 4),
  };
}

// ── Compatibility search resolver ─────────────────────────────────────────────

/**
 * Given a search query, extract compatibility context.
 * Used by search to surface "S25 Ultra" → pochettes, chargeurs, verres.
 */
export interface CompatibilitySearchContext {
  deviceSlug?:   string;
  deviceName?:   string;
  brand?:        string;
  accessories:   Array<{
    categorySlug:  string;
    categoryName:  { fr: string; ar: string };
    icon:          string;
    hrefFr:        string;
    hrefAr:        string;
  }>;
}

export function resolveCompatibilitySearch(
  query: string,
  locale: string = 'fr',
): CompatibilitySearchContext | null {
  const q = query.toLowerCase().trim();

  // Try to match a device from EntityGraph
  const device = resolveDevice(q);
  if (!device) return null;

  const eco = getDeviceEcosystem(device.id);
  const baseLang = locale === 'ar' ? 'ar' : 'fr';

  const accessories = [
    { slug: 'coques', fr: 'Coques & Étuis',     ar: 'أغطية وحافظات',    icon: '🛡️' },
    { slug: 'verres', fr: 'Verres trempés',      ar: 'واقيات شاشة',      icon: '🔲' },
    { slug: 'chargeurs', fr: 'Chargeurs',        ar: 'شواحن',            icon: '⚡' },
    { slug: 'ecouteurs', fr: 'Écouteurs',        ar: 'سماعات',           icon: '🎧' },
    { slug: 'batteries', fr: 'Batteries externes', ar: 'بطاريات خارجية', icon: '🔋' },
  ];

  void baseLang;
  void eco;

  return {
    deviceSlug:  device.id,
    deviceName:  device.nameFr,
    brand:       device.brandSlug,
    accessories: accessories.map(a => ({
      categorySlug: a.slug,
      categoryName: { fr: a.fr, ar: a.ar },
      icon:         a.icon,
      hrefFr:       `/fr/category/${a.slug}?brand=${device.brandSlug}`,
      hrefAr:       `/ar/category/${a.slug}?brand=${device.brandSlug}`,
    })),
  };
}
