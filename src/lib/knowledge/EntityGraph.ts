/**
 * lib/knowledge/EntityGraph.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Formal semantic entity graph for Remo.ma.
 *
 * Declares EXPLICIT relationships between brands, devices, ecosystems,
 * and accessory categories — replacing runtime inference with curated
 * semantic knowledge.
 *
 * Design principles:
 *  - Static data: zero I/O, zero React, pure TypeScript
 *  - Extends (not replaces) ProductGraph.ts rule-based inference
 *  - Consumed by: /api/recommendations, PDP CompatibilityBlock, sitemap
 *  - AI-ready: getEntityJsonLd() produces Schema.org ItemList for crawlers
 *
 * Relationship types:
 *  compatible_with     — accessory explicitly works with this device
 *  belongs_to_ecosystem — device is member of this brand ecosystem
 *  ideal_for           — device/product best suited for this use case
 *  accessory_for       — category is a primary accessory for device/brand
 *  pairs_with          — complementary product (bundle intent)
 */

// ── Use-case taxonomy ─────────────────────────────────────────────────────────

export type UseCase =
  | 'gaming'
  | 'photography'
  | 'travel'
  | 'professional'
  | 'student'
  | 'everyday'
  | 'fitness'
  | 'audiophile'
  | 'content_creation'
  | 'remote_work';

export interface UseCaseChain {
  id:       UseCase;
  labelFr:  string;
  labelAr:  string;
  emojiIcon: string;
  /** Ordered list of accessory category needs for this use case */
  needs: Array<{
    categorySlugs: string[];     // WooCommerce category slug fragments
    reasonFr:      string;
    reasonAr:      string;
    priority:      'essential' | 'recommended' | 'optional';
  }>;
}

// ── Core entity types ─────────────────────────────────────────────────────────

export type RelationType =
  | 'compatible_with'
  | 'belongs_to_ecosystem'
  | 'ideal_for'
  | 'accessory_for'
  | 'pairs_with';

export interface EntityRelation {
  type:       RelationType;
  targetId:   string;    // entity id or category slug fragment
  confidence: 'explicit' | 'inferred' | 'strong_inferred';
  labelFr?:   string;
  labelAr?:   string;
}

export interface DeviceEntity {
  id:          string;   // stable slug  e.g. 'galaxy-s25-ultra'
  nameFr:      string;
  nameAr:      string;
  brandSlug:   string;   // taxonomy brand slug
  ecosystem:   string;   // ecosystem id
  aliases:     string[]; // 'S25 Ultra', 'SM-S928B', 'Galaxy S25 Ultra'
  relations:   EntityRelation[];
  idealFor:    UseCase[];
  priceRange?: 'budget' | 'mid' | 'premium' | 'flagship';
}

export interface EcosystemEntity {
  id:                  string;
  nameFr:              string;
  nameAr:              string;
  brandSlug:           string;
  deviceIds:           string[];   // member device slugs
  accessoryCategorySlugs: string[];  // slug fragments that match accessories
  taglineFr:           string;
  taglineAr:           string;
}

export interface BrandKnowledge {
  slug:        string;
  name:        string;
  ecosystems:  string[];    // ecosystem ids
  topDevices:  string[];    // flagship device ids
  origin?:     string;
}

// ─────────────────────────────────────────────────────────────────────────────
// DATA — Use-case chains
// ─────────────────────────────────────────────────────────────────────────────

export const USE_CASE_CHAINS: UseCaseChain[] = [
  {
    id: 'gaming', labelFr: 'Gaming', labelAr: 'الألعاب', emojiIcon: '🎮',
    needs: [
      { categorySlugs: ['chargeur', 'charge-rapide'], reasonFr: 'Charge rapide pour sessions longues', reasonAr: 'شحن سريع للجلسات الطويلة', priority: 'essential' },
      { categorySlugs: ['refroidissement', 'ventilateur'], reasonFr: 'Refroidissement pour éviter la surchauffe', reasonAr: 'تبريد لمنع الارتفاع الحراري', priority: 'recommended' },
      { categorySlugs: ['coque', 'protection'], reasonFr: 'Protection anti-choc renforcée', reasonAr: 'حماية قوية ضد الصدمات', priority: 'recommended' },
      { categorySlugs: ['manette', 'gamepad'], reasonFr: 'Manette mobile pour meilleur contrôle', reasonAr: 'يد تحكم للموبايل', priority: 'optional' },
    ],
  },
  {
    id: 'photography', labelFr: 'Photographie', labelAr: 'التصوير', emojiIcon: '📸',
    needs: [
      { categorySlugs: ['stabilisateur', 'gimbal'], reasonFr: 'Stabilisateur pour vidéos fluides', reasonAr: 'مثبت للفيديوهات السلسة', priority: 'recommended' },
      { categorySlugs: ['objectif', 'lentille'], reasonFr: 'Objectifs additionnels', reasonAr: 'عدسات إضافية', priority: 'optional' },
      { categorySlugs: ['batterie', 'power-bank'], reasonFr: 'Batterie externe pour longues sorties', reasonAr: 'بطارية خارجية للرحلات الطويلة', priority: 'essential' },
      { categorySlugs: ['coque', 'etui'], reasonFr: 'Étui avec accès caméra dégagé', reasonAr: 'حافظة مع وصول سهل للكاميرا', priority: 'recommended' },
    ],
  },
  {
    id: 'travel', labelFr: 'Voyage', labelAr: 'السفر', emojiIcon: '✈️',
    needs: [
      { categorySlugs: ['power-bank', 'batterie-externe'], reasonFr: 'Batterie externe compacte', reasonAr: 'بطارية خارجية مدمجة', priority: 'essential' },
      { categorySlugs: ['cable', 'adaptateur'], reasonFr: 'Câble compact multi-ports', reasonAr: 'كابل مضغوط متعدد المنافذ', priority: 'essential' },
      { categorySlugs: ['housse', 'sac'], reasonFr: 'Housse de transport légère', reasonAr: 'حقيبة نقل خفيفة', priority: 'recommended' },
      { categorySlugs: ['ecouteur', 'casque-bluetooth'], reasonFr: 'Écouteurs sans fil légers', reasonAr: 'سماعات لاسلكية خفيفة', priority: 'recommended' },
    ],
  },
  {
    id: 'professional', labelFr: 'Professionnel', labelAr: 'محترف', emojiIcon: '💼',
    needs: [
      { categorySlugs: ['clavier', 'keyboard'], reasonFr: 'Clavier Bluetooth compact', reasonAr: 'لوحة مفاتيح بلوتوث مضغوطة', priority: 'recommended' },
      { categorySlugs: ['souris', 'mouse'], reasonFr: 'Souris sans fil ergonomique', reasonAr: 'فأرة لاسلكية مريحة', priority: 'recommended' },
      { categorySlugs: ['hub', 'dock'], reasonFr: 'Hub USB-C multi-ports', reasonAr: 'هاب USB-C متعدد المنافذ', priority: 'recommended' },
      { categorySlugs: ['sac', 'sacoche'], reasonFr: 'Sacoche professionnelle', reasonAr: 'حقيبة احترافية', priority: 'optional' },
    ],
  },
  {
    id: 'student', labelFr: 'Étudiant', labelAr: 'طالب', emojiIcon: '📚',
    needs: [
      { categorySlugs: ['coque', 'protection'], reasonFr: 'Protection solide au quotidien', reasonAr: 'حماية قوية يومياً', priority: 'essential' },
      { categorySlugs: ['cable', 'chargeur'], reasonFr: 'Câble de recharge fiable', reasonAr: 'كابل شحن موثوق', priority: 'essential' },
      { categorySlugs: ['ecouteur', 'casque'], reasonFr: 'Écouteurs pour cours en ligne', reasonAr: 'سماعات للدروس الإلكترونية', priority: 'recommended' },
      { categorySlugs: ['stylet', 'pen'], reasonFr: 'Stylet pour prise de notes (tablette)', reasonAr: 'قلم للملاحظات (التابلت)', priority: 'optional' },
    ],
  },
  {
    id: 'fitness', labelFr: 'Sport & Fitness', labelAr: 'الرياضة', emojiIcon: '🏃',
    needs: [
      { categorySlugs: ['bracelet', 'montre-sport'], reasonFr: 'Montre connectée sport', reasonAr: 'ساعة ذكية رياضية', priority: 'recommended' },
      { categorySlugs: ['ecouteur-sport', 'ecouteur-waterproof'], reasonFr: 'Écouteurs sport résistants', reasonAr: 'سماعات رياضية متينة', priority: 'recommended' },
      { categorySlugs: ['coque', 'etanche'], reasonFr: 'Coque waterproof', reasonAr: 'حافظة مقاومة للماء', priority: 'optional' },
    ],
  },
  {
    id: 'audiophile', labelFr: 'Audiophile', labelAr: 'عاشق الصوت', emojiIcon: '🎵',
    needs: [
      { categorySlugs: ['casque', 'headphone'], reasonFr: 'Casque audio haute fidélité', reasonAr: 'سماعة صوت عالية الجودة', priority: 'essential' },
      { categorySlugs: ['amplificateur', 'dac'], reasonFr: 'DAC/ampli portable', reasonAr: 'محول صوت رقمي محمول', priority: 'recommended' },
      { categorySlugs: ['cable-jack', 'adaptateur-audio'], reasonFr: 'Câble ou adaptateur audio qualité', reasonAr: 'كابل أو محول صوت جيد', priority: 'optional' },
    ],
  },
  {
    id: 'content_creation', labelFr: 'Créateur de contenu', labelAr: 'صانع المحتوى', emojiIcon: '🎬',
    needs: [
      { categorySlugs: ['micro', 'microphone'], reasonFr: 'Micro externe pour qualité voix', reasonAr: 'ميكروفون خارجي للجودة الصوتية', priority: 'essential' },
      { categorySlugs: ['stabilisateur', 'ring-light'], reasonFr: 'Ring light / stabilisateur', reasonAr: 'إضاءة حلقية / مثبت', priority: 'recommended' },
      { categorySlugs: ['batterie', 'power-bank'], reasonFr: 'Grande capacité de batterie', reasonAr: 'سعة بطارية كبيرة', priority: 'essential' },
      { categorySlugs: ['stockage', 'carte-sd'], reasonFr: 'Carte mémoire haute vitesse', reasonAr: 'بطاقة ذاكرة سريعة', priority: 'recommended' },
    ],
  },
  {
    id: 'remote_work', labelFr: 'Télétravail', labelAr: 'العمل عن بُعد', emojiIcon: '🏠',
    needs: [
      { categorySlugs: ['webcam', 'camera'], reasonFr: 'Webcam HD pour visioconférences', reasonAr: 'كاميرا عالية الدقة للاجتماعات', priority: 'recommended' },
      { categorySlugs: ['casque', 'micro'], reasonFr: 'Casque micro antibruit', reasonAr: 'سماعة بميكروفون مضاد للضوضاء', priority: 'essential' },
      { categorySlugs: ['hub', 'dock', 'clavier'], reasonFr: "Station d'accueil + périphériques", reasonAr: 'محطة عمل وأجهزة طرفية', priority: 'recommended' },
      { categorySlugs: ['chargeur', 'cable'], reasonFr: 'Chargeur bureau multi-appareils', reasonAr: 'شاحن مكتبي متعدد الأجهزة', priority: 'optional' },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// DATA — Ecosystems
// ─────────────────────────────────────────────────────────────────────────────

export const ECOSYSTEMS: EcosystemEntity[] = [
  {
    id: 'samsung-galaxy',
    nameFr: 'Univers Samsung Galaxy',
    nameAr: 'عالم سامسونغ Galaxy',
    brandSlug: 'samsung',
    deviceIds: ['galaxy-s25-ultra', 'galaxy-s25-plus', 'galaxy-s25', 'galaxy-s24-ultra', 'galaxy-a55', 'galaxy-a35', 'galaxy-z-fold6', 'galaxy-z-flip6'],
    accessoryCategorySlugs: ['coque', 'chargeur', 'cable', 'protection-ecran', 'ecouteur'],
    taglineFr: 'Accessories Samsung certifiés — compatibilité garantie',
    taglineAr: 'إكسسوارات سامسونغ معتمدة — توافق مضمون',
  },
  {
    id: 'apple-iphone',
    nameFr: 'Univers Apple iPhone',
    nameAr: 'عالم آبل iPhone',
    brandSlug: 'apple',
    deviceIds: ['iphone-16-pro-max', 'iphone-16-pro', 'iphone-16', 'iphone-15-pro-max', 'iphone-15', 'iphone-14'],
    accessoryCategorySlugs: ['coque', 'magsafe', 'chargeur', 'cable-lightning', 'cable-usb-c', 'protection-ecran', 'airpods'],
    taglineFr: 'Accessories MagSafe & Lightning — conçus pour iPhone',
    taglineAr: 'إكسسوارات MagSafe وLightning — مصممة لـ iPhone',
  },
  {
    id: 'xiaomi-ecosystem',
    nameFr: 'Univers Xiaomi',
    nameAr: 'عالم شاومي',
    brandSlug: 'xiaomi',
    deviceIds: ['xiaomi-14-ultra', 'xiaomi-14', 'redmi-note-13-pro', 'redmi-note-13', 'poco-x6-pro'],
    accessoryCategorySlugs: ['coque', 'chargeur-xiaomi', 'powerbank', 'cable-usb-c'],
    taglineFr: 'Accessories Xiaomi — charge rapide & protection',
    taglineAr: 'إكسسوارات شاومي — شحن سريع وحماية',
  },
  {
    id: 'laptop-windows',
    nameFr: 'Setup Laptop',
    nameAr: 'إعداد الحاسوب المحمول',
    brandSlug: 'generic',
    deviceIds: [],
    accessoryCategorySlugs: ['souris', 'clavier', 'hub-usb', 'sac-laptop', 'refroidisseur', 'ecran-externe'],
    taglineFr: 'Complétez votre setup laptop — productivité maximale',
    taglineAr: 'أكمل إعداد حاسوبك — إنتاجية قصوى',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// DATA — Device entities (flagship + popular)
// ─────────────────────────────────────────────────────────────────────────────

export const DEVICE_ENTITIES: DeviceEntity[] = [
  {
    id: 'galaxy-s25-ultra',
    nameFr: 'Samsung Galaxy S25 Ultra',
    nameAr: 'سامسونغ Galaxy S25 Ultra',
    brandSlug: 'samsung',
    ecosystem: 'samsung-galaxy',
    priceRange: 'flagship',
    aliases: ['S25 Ultra', 'Galaxy S25 Ultra', 'SM-S938B', 'S25U'],
    idealFor: ['photography', 'professional', 'content_creation'],
    relations: [
      { type: 'compatible_with', targetId: 'magsafe', confidence: 'inferred', labelFr: 'Accessoires MagSafe compatibles' },
      { type: 'compatible_with', targetId: 'usb-c', confidence: 'explicit', labelFr: 'Charge USB-C 45W' },
      { type: 'belongs_to_ecosystem', targetId: 'samsung-galaxy', confidence: 'explicit' },
      { type: 'accessory_for', targetId: 'coque-galaxy-s25-ultra', confidence: 'explicit', labelFr: 'Coque spécifique S25 Ultra' },
      { type: 'pairs_with', targetId: 'galaxy-buds3-pro', confidence: 'strong_inferred', labelFr: 'Galaxy Buds3 Pro — audio Samsung' },
    ],
  },
  {
    id: 'iphone-16-pro-max',
    nameFr: 'Apple iPhone 16 Pro Max',
    nameAr: 'آبل iPhone 16 Pro Max',
    brandSlug: 'apple',
    ecosystem: 'apple-iphone',
    priceRange: 'flagship',
    aliases: ['iPhone 16 Pro Max', 'i16 Pro Max', 'iPhone16ProMax'],
    idealFor: ['photography', 'professional', 'content_creation', 'everyday'],
    relations: [
      { type: 'compatible_with', targetId: 'magsafe', confidence: 'explicit', labelFr: 'Compatible MagSafe natif' },
      { type: 'compatible_with', targetId: 'usb-c', confidence: 'explicit', labelFr: 'USB-C 3.0 natif' },
      { type: 'belongs_to_ecosystem', targetId: 'apple-iphone', confidence: 'explicit' },
      { type: 'pairs_with', targetId: 'airpods-pro', confidence: 'strong_inferred', labelFr: 'AirPods Pro — intégration native' },
    ],
  },
  {
    id: 'galaxy-s24-ultra',
    nameFr: 'Samsung Galaxy S24 Ultra',
    nameAr: 'سامسونغ Galaxy S24 Ultra',
    brandSlug: 'samsung',
    ecosystem: 'samsung-galaxy',
    priceRange: 'flagship',
    aliases: ['S24 Ultra', 'Galaxy S24 Ultra', 'SM-S928B'],
    idealFor: ['photography', 'professional', 'gaming'],
    relations: [
      { type: 'compatible_with', targetId: 'usb-c', confidence: 'explicit', labelFr: 'USB-C 45W' },
      { type: 'belongs_to_ecosystem', targetId: 'samsung-galaxy', confidence: 'explicit' },
    ],
  },
  {
    id: 'xiaomi-14-ultra',
    nameFr: 'Xiaomi 14 Ultra',
    nameAr: 'شاومي 14 Ultra',
    brandSlug: 'xiaomi',
    ecosystem: 'xiaomi-ecosystem',
    priceRange: 'flagship',
    aliases: ['14 Ultra', 'Mi 14 Ultra'],
    idealFor: ['photography', 'gaming', 'content_creation'],
    relations: [
      { type: 'compatible_with', targetId: 'usb-c', confidence: 'explicit', labelFr: 'USB-C 90W charge rapide' },
      { type: 'belongs_to_ecosystem', targetId: 'xiaomi-ecosystem', confidence: 'explicit' },
    ],
  },
  {
    id: 'redmi-note-13-pro',
    nameFr: 'Xiaomi Redmi Note 13 Pro',
    nameAr: 'شاومي Redmi Note 13 Pro',
    brandSlug: 'xiaomi',
    ecosystem: 'xiaomi-ecosystem',
    priceRange: 'mid',
    aliases: ['Redmi Note 13 Pro', 'Note 13 Pro'],
    idealFor: ['everyday', 'student', 'photography'],
    relations: [
      { type: 'compatible_with', targetId: 'usb-c', confidence: 'explicit', labelFr: 'USB-C 67W' },
      { type: 'belongs_to_ecosystem', targetId: 'xiaomi-ecosystem', confidence: 'explicit' },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// LOOKUP API — pure functions, no I/O
// ─────────────────────────────────────────────────────────────────────────────

/** Index by id for O(1) lookup */
const deviceIndex = new Map<string, DeviceEntity>(
  DEVICE_ENTITIES.map(d => [d.id, d]),
);

/** Alias reverse-index: "S25 Ultra" → "galaxy-s25-ultra" */
const aliasIndex = new Map<string, string>();
for (const d of DEVICE_ENTITIES) {
  for (const alias of d.aliases) {
    aliasIndex.set(alias.toLowerCase(), d.id);
  }
  aliasIndex.set(d.id, d.id);
  aliasIndex.set(d.nameFr.toLowerCase(), d.id);
}

const ecosystemIndex = new Map<string, EcosystemEntity>(
  ECOSYSTEMS.map(e => [e.id, e]),
);

/**
 * Resolve a device entity by id or alias.
 * Supports partial matching for product names.
 */
export function resolveDevice(input: string): DeviceEntity | undefined {
  const key = input.toLowerCase().trim();
  // Direct id hit
  if (deviceIndex.has(key)) return deviceIndex.get(key);
  // Alias hit
  const resolvedId = aliasIndex.get(key);
  if (resolvedId) return deviceIndex.get(resolvedId);
  // Partial alias match
  for (const [alias, id] of aliasIndex) {
    if (key.includes(alias) || alias.includes(key)) return deviceIndex.get(id);
  }
  return undefined;
}

export function getEcosystem(id: string): EcosystemEntity | undefined {
  return ecosystemIndex.get(id);
}

export function getDeviceEcosystem(deviceId: string): EcosystemEntity | undefined {
  const device = deviceIndex.get(deviceId);
  if (!device) return undefined;
  return ecosystemIndex.get(device.ecosystem);
}

/**
 * Get use-case chains that match a product's ideal use cases.
 * Used to surface "Accessoires pour votre usage" recommendations.
 */
export function getUseCaseChains(useCases: UseCase[]): UseCaseChain[] {
  const set = new Set(useCases);
  return USE_CASE_CHAINS.filter(c => set.has(c.id));
}

/**
 * Infer the most likely device entity from a product name + brand.
 * Used when the product isn't in DEVICE_ENTITIES explicitly.
 */
export function inferDeviceFromProduct(
  productName: string,
  brandSlug?: string,
): DeviceEntity | undefined {
  const nameLower = productName.toLowerCase();
  // Try direct resolution first
  const direct = resolveDevice(nameLower);
  if (direct) return direct;
  // Filter by brand then check name overlap
  const candidates = brandSlug
    ? DEVICE_ENTITIES.filter(d => d.brandSlug === brandSlug)
    : DEVICE_ENTITIES;
  for (const device of candidates) {
    const matches = device.aliases.some(alias =>
      nameLower.includes(alias.toLowerCase())
    );
    if (matches) return device;
  }
  return undefined;
}

/**
 * Get all accessory category slugs relevant to a product
 * based on its brand ecosystem.
 */
export function getEcosystemAccessories(
  brandSlug: string,
): string[] {
  const eco = ECOSYSTEMS.find(e => e.brandSlug === brandSlug);
  return eco?.accessoryCategorySlugs ?? [];
}

/**
 * Check if two category slugs form a known accessory pair.
 * Wraps the ecosystem knowledge formally.
 */
export function areEcosystemPair(
  deviceCategorySlug: string,
  accessoryCategorySlug: string,
): boolean {
  for (const eco of ECOSYSTEMS) {
    const hasDeviceCat = eco.accessoryCategorySlugs.some(s =>
      deviceCategorySlug.includes(s) || s.includes(deviceCategorySlug)
    );
    const hasAccessoryCat = eco.accessoryCategorySlugs.some(s =>
      accessoryCategorySlug.includes(s) || s.includes(accessoryCategorySlug)
    );
    if (hasDeviceCat && hasAccessoryCat) return true;
  }
  return false;
}

// ─────────────────────────────────────────────────────────────────────────────
// JSON-LD EXPORT — AI-readable entity graph
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Builds a Schema.org ItemList that represents the entity graph.
 * Injected as JSON-LD on brand/device pages for AI crawler ingestion.
 */
export function getEntityGraphJsonLd(brandSlug?: string): Record<string, unknown> {
  const devices = brandSlug
    ? DEVICE_ENTITIES.filter(d => d.brandSlug === brandSlug)
    : DEVICE_ENTITIES;

  return {
    '@context': 'https://schema.org',
    '@type':    'ItemList',
    name:       'Remo.ma — Catalogue des appareils & accessoires',
    description: 'Graphe sémantique des appareils et écosystèmes vendus sur Remo.ma au Maroc',
    itemListElement: devices.map((d, i) => ({
      '@type':    'ListItem',
      position:   i + 1,
      item: {
        '@type':       'Product',
        name:          d.nameFr,
        alternateName: d.aliases,
        brand: {
          '@type': 'Brand',
          name:    d.brandSlug,
        },
        description: `${d.nameFr} — disponible sur Remo.ma au Maroc`,
        offers: {
          '@type':           'AggregateOffer',
          priceCurrency:     'MAD',
          availability:      'https://schema.org/InStock',
          seller: {
            '@type': 'Organization',
            name:    'Remo.ma',
            url:     'https://remo.ma',
          },
        },
      },
    })),
  };
}
