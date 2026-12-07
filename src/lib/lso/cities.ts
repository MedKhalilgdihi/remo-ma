/**
 * REMO.MA — LSO (Local Search Optimization)
 * Morocco Cities Config — canonical data layer
 *
 * Covers: 6 major Moroccan cities + regional reach
 * Each city has:
 * - Canonical slug, names (FR/AR/Darija)
 * - Geographic data (coords, region)
 * - Delivery config (timing, pricing, COD)
 * - SEO signals (population, rank, keywords)
 * - Nearby cities for regional coverage
 *
 * Delivery FEES are not read from `delivery.feeMad` anymore: they come from
 * lib/geo/facts.ts (the exact table checkout charges) so city pages, JSON-LD
 * and AI answers can never quote a different price than checkout.
 */

import { shippingFeeForCity } from '@/lib/geo/facts';

export type CitySlug =
  | 'casablanca'
  | 'rabat'
  | 'marrakech'
  | 'tanger'
  | 'agadir'
  | 'fes';

export interface MoroccoCity {
  /** Canonical URL slug */
  readonly slug: CitySlug;
  /** French display name */
  readonly nameFr: string;
  /** Arabic display name */
  readonly nameAr: string;
  /** Darija / common variant */
  readonly nameDarija?: string;
  /** Region / wilaya */
  readonly region: string;
  readonly regionAr: string;
  /** GPS coordinates */
  readonly lat: number;
  readonly lng: number;
  /** Estimated population (2024) */
  readonly population: number;
  /** Commerce rank 1-6 (1 = highest e-commerce volume) */
  readonly commerceRank: number;
  /** Delivery configuration */
  readonly delivery: CityDelivery;
  /** Primary search keywords (FR) */
  readonly keywordsFr: readonly string[];
  /** Primary search keywords (AR) */
  readonly keywordsAr: readonly string[];
  /** Nearby cities included in this zone */
  readonly nearbyCities: readonly string[];
  /** Short description for landing page (FR) */
  readonly descriptionFr: string;
  /** Short description for landing page (AR) */
  readonly descriptionAr: string;
  /**
   * Trust badge color (for UI). Every city uses the brand emerald since
   * Dec 2026 — one colour per city made the delivery pages a rainbow.
   */
  readonly accentColor: string;
  /** City landmark for content */
  readonly landmark: string;
  readonly landmarkAr: string;
}

export interface CityDelivery {
  /** Standard delivery time in hours (min–max) */
  readonly standardMin: number;
  readonly standardMax: number;
  /** Express delivery available */
  readonly expressAvailable: boolean;
  readonly expressHours?: number;
  /** Delivery fee in MAD */
  readonly feeMad: number;
  /** Free delivery threshold in MAD */
  readonly freeThreshold: number;
  /** Cash on delivery available */
  readonly codAvailable: boolean;
  /** Pickup point available */
  readonly pickupAvailable: boolean;
  /** Estimated preparation time (hours) */
  readonly prepTime: number;
  /** Delivery note (FR) */
  readonly noteFr?: string;
  /** Delivery note (AR) */
  readonly noteAr?: string;
}

// ══════════════════════════════════════════════════════════════════════════════
// CITY DATA
// ══════════════════════════════════════════════════════════════════════════════

/** Brand colour (globals.css --color-primary). Hex, not var(): it is also
 *  used with an alpha suffix (e.g. `${accentColor}cc`). */
const BRAND_EMERALD = '#047857';

export const MOROCCO_CITIES: readonly MoroccoCity[] = [

  // ── CASABLANCA ─────────────────────────────────────────────────────────────
  {
    slug:         'casablanca',
    nameFr:       'Casablanca',
    nameAr:       'الدار البيضاء',
    nameDarija:   'كازا',
    region:       'Grand Casablanca-Settat',
    regionAr:     'الدار البيضاء الكبرى-سطات',
    lat:          33.5731,
    lng:          -7.5898,
    population:   3_752_000,
    commerceRank: 1,
    accentColor:  BRAND_EMERALD,
    landmark:     'Mosquée Hassan II',
    landmarkAr:   'مسجد الحسن الثاني',
    delivery: {
      standardMin:      24,
      standardMax:      48,
      expressAvailable: true,
      expressHours:     4,
      feeMad:           10,
      freeThreshold:    299,
      codAvailable:     true,
      pickupAvailable:  true,
      prepTime:         2,
      noteFr:  'Livraison express disponible en 4h pour Casablanca intra-muros',
      noteAr:  'التوصيل السريع خلال 4 ساعات داخل الدار البيضاء',
    },
    keywordsFr: [
      'livraison casablanca',
      'acheter casablanca',
      'smartphone casablanca',
      'achat en ligne casablanca',
      'ecommerce casablanca',
      'boutique en ligne casablanca',
      'telecom casablanca',
      'livraison rapide casa',
    ],
    keywordsAr: [
      'توصيل الدار البيضاء',
      'شراء اونلاين الدار البيضاء',
      'هاتف الدار البيضاء',
      'تسوق الدار البيضاء',
    ],
    nearbyCities: ['Mohammedia', 'Settat', 'El Jadida', 'Benslimane', 'Berrechid'],
    descriptionFr: 'Capitale économique du Maroc, Casablanca bénéficie de notre service de livraison le plus rapide. Commandez avant 14h pour une livraison le jour même ou express en 4h.',
    descriptionAr:  'العاصمة الاقتصادية للمغرب، الدار البيضاء تستفيد من أسرع خدمة توصيل. اطلب قبل الساعة 14:00 للتوصيل في نفس اليوم أو السريع خلال 4 ساعات.',
  },

  // ── RABAT ──────────────────────────────────────────────────────────────────
  {
    slug:         'rabat',
    nameFr:       'Rabat',
    nameAr:       'الرباط',
    nameDarija:   'الرباط',
    region:       'Rabat-Salé-Kénitra',
    regionAr:     'الرباط-سلا-القنيطرة',
    lat:          33.9716,
    lng:          -6.8498,
    population:   1_932_000,
    commerceRank: 2,
    accentColor:  BRAND_EMERALD,
    landmark:     'Tour Hassan',
    landmarkAr:   'صومعة حسان',
    delivery: {
      standardMin:      24,
      standardMax:      48,
      expressAvailable: true,
      expressHours:     6,
      feeMad:           10,
      freeThreshold:    299,
      codAvailable:     true,
      pickupAvailable:  true,
      prepTime:         2,
      noteFr:  'Livraison express Rabat-Salé disponible en 6h',
      noteAr:  'توصيل سريع الرباط-سلا في 6 ساعات',
    },
    keywordsFr: [
      'livraison rabat',
      'acheter rabat',
      'smartphone rabat',
      'achat en ligne rabat',
      'ecommerce rabat',
      'livraison rabat sale',
      'boutique en ligne rabat',
    ],
    keywordsAr: [
      'توصيل الرباط',
      'شراء اونلاين الرباط',
      'هاتف الرباط',
      'تسوق الرباط',
    ],
    nearbyCities: ['Salé', 'Témara', 'Kénitra', 'Skhirat'],
    descriptionFr: 'Capitale administrative du Maroc, Rabat et sa région (Salé, Témara) bénéficient de livraisons rapides en 24-48h avec paiement à la livraison disponible.',
    descriptionAr:  'العاصمة الإدارية للمغرب، الرباط ومنطقتها (سلا، تمارة) تستفيد من توصيل سريع في 24-48 ساعة مع إمكانية الدفع عند الاستلام.',
  },

  // ── MARRAKECH ──────────────────────────────────────────────────────────────
  {
    slug:         'marrakech',
    nameFr:       'Marrakech',
    nameAr:       'مراكش',
    nameDarija:   'مراكش',
    region:       'Marrakech-Safi',
    regionAr:     'مراكش-آسفي',
    lat:          31.6295,
    lng:          -7.9811,
    population:   1_070_000,
    commerceRank: 3,
    accentColor:  BRAND_EMERALD,
    landmark:     'Jemaa el-Fna',
    landmarkAr:   'جامع الفناء',
    delivery: {
      standardMin:      48,
      standardMax:      72,
      expressAvailable: false,
      feeMad:           20,
      freeThreshold:    399,
      codAvailable:     true,
      pickupAvailable:  false,
      prepTime:         4,
      noteFr:  'Livraison Marrakech sous 48-72h, paiement à la livraison disponible',
      noteAr:  'توصيل مراكش خلال 48-72 ساعة، الدفع عند الاستلام متاح',
    },
    keywordsFr: [
      'livraison marrakech',
      'acheter marrakech',
      'smartphone marrakech',
      'achat en ligne marrakech',
      'ecommerce marrakech',
      'boutique en ligne marrakech',
    ],
    keywordsAr: [
      'توصيل مراكش',
      'شراء اونلاين مراكش',
      'هاتف مراكش',
      'تسوق مراكش',
    ],
    nearbyCities: ['Safi', 'Essaouira', 'Beni Mellal', 'Kelaa des Sraghna'],
    descriptionFr: 'La Ville Ocre bénéficie de notre réseau de livraison fiable en 48-72h. Commandez en ligne depuis Marrakech avec paiement à la livraison.',
    descriptionAr:  'المدينة الحمراء تستفيد من شبكة التوصيل الموثوقة في 48-72 ساعة. اطلب اونلاين من مراكش مع الدفع عند الاستلام.',
  },

  // ── TANGER ─────────────────────────────────────────────────────────────────
  {
    slug:         'tanger',
    nameFr:       'Tanger',
    nameAr:       'طنجة',
    nameDarija:   'طنجة',
    region:       'Tanger-Tétouan-Al Hoceïma',
    regionAr:     'طنجة-تطوان-الحسيمة',
    lat:          35.7595,
    lng:          -5.8340,
    population:   1_065_000,
    commerceRank: 4,
    accentColor:  BRAND_EMERALD,
    landmark:     'Détroit de Gibraltar',
    landmarkAr:   'مضيق جبل طارق',
    delivery: {
      standardMin:      48,
      standardMax:      72,
      expressAvailable: false,
      feeMad:           20,
      freeThreshold:    399,
      codAvailable:     true,
      pickupAvailable:  false,
      prepTime:         4,
      noteFr:  'Livraison Tanger sous 48-72h vers Tanger, Tétouan et la région nord',
      noteAr:  'توصيل طنجة في 48-72 ساعة نحو طنجة وتطوان والشمال',
    },
    keywordsFr: [
      'livraison tanger',
      'acheter tanger',
      'smartphone tanger',
      'achat en ligne tanger',
      'ecommerce tanger',
      'livraison tanger tetouan',
    ],
    keywordsAr: [
      'توصيل طنجة',
      'شراء اونلاين طنجة',
      'هاتف طنجة',
      'تسوق طنجة',
    ],
    nearbyCities: ['Tétouan', 'Larache', 'Al Hoceïma', 'Fnideq', 'Mdiq'],
    descriptionFr: 'Porte de l\'Europe et capitale économique du nord, Tanger et sa région (Tétouan, Larache) sont livrés en 48-72h avec paiement à la livraison.',
    descriptionAr:  'بوابة أوروبا والعاصمة الاقتصادية للشمال، طنجة ومنطقتها (تطوان، العرائش) يتم توصيلها خلال 48-72 ساعة مع الدفع عند الاستلام.',
  },

  // ── AGADIR ─────────────────────────────────────────────────────────────────
  {
    slug:         'agadir',
    nameFr:       'Agadir',
    nameAr:       'أكادير',
    nameDarija:   'أكادير',
    region:       'Souss-Massa',
    regionAr:     'سوس-ماسة',
    lat:          30.4278,
    lng:          -9.5981,
    population:   700_000,
    commerceRank: 5,
    accentColor:  BRAND_EMERALD,
    landmark:     'Plage d\'Agadir',
    landmarkAr:   'شاطئ أكادير',
    delivery: {
      standardMin:      48,
      standardMax:      96,
      expressAvailable: false,
      feeMad:           25,
      freeThreshold:    499,
      codAvailable:     true,
      pickupAvailable:  false,
      prepTime:         6,
      noteFr:  'Livraison Agadir et région Souss-Massa sous 2-4 jours',
      noteAr:  'توصيل أكادير ومنطقة سوس-ماسة في 2-4 أيام',
    },
    keywordsFr: [
      'livraison agadir',
      'acheter agadir',
      'smartphone agadir',
      'achat en ligne agadir',
      'ecommerce agadir',
      'livraison souss massa',
    ],
    keywordsAr: [
      'توصيل أكادير',
      'شراء اونلاين أكادير',
      'هاتف أكادير',
      'تسوق أكادير',
    ],
    nearbyCities: ['Tiznit', 'Taroudant', 'Inezgane', 'Ait Melloul'],
    descriptionFr: 'Capitale du Souss, Agadir et toute la région Souss-Massa sont desservies en 48-96h avec paiement à la livraison disponible sur tous les articles.',
    descriptionAr:  'عاصمة سوس، أكادير وجميع منطقة سوس-ماسة تُخدم خلال 48-96 ساعة مع الدفع عند الاستلام على جميع المنتجات.',
  },

  // ── FÈS ────────────────────────────────────────────────────────────────────
  {
    slug:         'fes',
    nameFr:       'Fès',
    nameAr:       'فاس',
    nameDarija:   'فاس',
    region:       'Fès-Meknès',
    regionAr:     'فاس-مكناس',
    lat:          34.0181,
    lng:          -5.0078,
    population:   1_112_000,
    commerceRank: 6,
    accentColor:  BRAND_EMERALD,
    landmark:     'Médina de Fès',
    landmarkAr:   'مدينة فاس العتيقة',
    delivery: {
      standardMin:      48,
      standardMax:      72,
      expressAvailable: false,
      feeMad:           20,
      freeThreshold:    399,
      codAvailable:     true,
      pickupAvailable:  false,
      prepTime:         4,
      noteFr:  'Livraison Fès-Meknès sous 48-72h, paiement à la livraison disponible',
      noteAr:  'توصيل فاس-مكناس خلال 48-72 ساعة، الدفع عند الاستلام متاح',
    },
    keywordsFr: [
      'livraison fes',
      'acheter fes',
      'smartphone fes',
      'achat en ligne fes',
      'ecommerce fes',
      'livraison fes meknes',
    ],
    keywordsAr: [
      'توصيل فاس',
      'شراء اونلاين فاس',
      'هاتف فاس',
      'تسوق فاس',
    ],
    nearbyCities: ['Meknès', 'Ifrane', 'Taza', 'Sefrou'],
    descriptionFr: 'Capitale spirituelle du Maroc, Fès et la région Fès-Meknès bénéficient de livraisons fiables en 48-72h avec paiement à la livraison sur tous vos achats.',
    descriptionAr:  'العاصمة الروحية للمغرب، فاس ومنطقة فاس-مكناس تستفيد من توصيل موثوق في 48-72 ساعة مع الدفع عند الاستلام على جميع مشترياتك.',
  },

] as const;

// ── Lookup helpers ────────────────────────────────────────────────────────────

const CITY_MAP = new Map(MOROCCO_CITIES.map(c => [c.slug, c]));

export function getCity(slug: string): MoroccoCity | undefined {
  return CITY_MAP.get(slug as CitySlug);
}

export function getAllCities(): readonly MoroccoCity[] {
  return MOROCCO_CITIES;
}

export function getCitiesSortedByRank(): readonly MoroccoCity[] {
  return [...MOROCCO_CITIES].sort((a, b) => a.commerceRank - b.commerceRank);
}

/** Formatted delivery range string */
export function formatDeliveryTime(city: MoroccoCity, locale: 'fr' | 'ar'): string {
  const { standardMin, standardMax } = city.delivery;

  if (standardMin < 24) {
    return locale === 'ar' ? `${standardMax} ساعة` : `${standardMax}h`;
  }

  const minDays = standardMin / 24;
  const maxDays = standardMax / 24;

  if (minDays === maxDays) {
    return locale === 'ar' ? `${minDays} يوم` : `${minDays}j`;
  }

  return locale === 'ar'
    ? `${minDays}-${maxDays} أيام`
    : `${minDays}-${maxDays}j`;
}

/** Delivery fee (MAD) that checkout charges for this city — see lib/geo/facts.ts */
export function getCityShippingFee(city: MoroccoCity): number {
  return shippingFeeForCity(city.nameFr);
}

/** Format delivery fee */
export function formatDeliveryFee(city: MoroccoCity, locale: 'fr' | 'ar'): string {
  const fee = getCityShippingFee(city);
  if (fee === 0) return locale === 'ar' ? 'مجاني' : 'Gratuit';
  return locale === 'ar' ? `${fee} درهم` : `${fee} MAD`;
}

/** Get delivery badge label (short) */
export function getDeliveryBadge(city: MoroccoCity, locale: 'fr' | 'ar'): string {
  const time = formatDeliveryTime(city, locale);
  if (locale === 'ar') return `توصيل ${city.nameAr} ${time}`;
  return `Livraison ${city.nameFr} ${time}`;
}

/** All city slugs for generateStaticParams */
export const CITY_SLUGS = MOROCCO_CITIES.map(c => c.slug);
