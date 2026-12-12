/**
 * REMO.MA — LSO (Local Search Optimization)
 * Morocco Cities Config — canonical data layer
 *
 * Covers: 6 major Moroccan cities + regional reach
 * Each city has:
 * - Canonical slug, names (FR/AR/Darija)
 * - Geographic data (coords, region)
 * - Delivery config (COD; fee and timing come from lib/geo/facts.ts)
 * - SEO signals (population, rank, keywords)
 * - Nearby cities for regional coverage
 *
 * Delivery FEES are not read from `delivery.feeMad` anymore: they come from
 * lib/geo/facts.ts (the exact table checkout charges) so city pages, JSON-LD
 * and AI answers can never quote a different price than checkout.
 */

import { shippingFeeForCity, DELIVERY_DAYS_TYPICAL } from '@/lib/geo/facts';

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
  /**
   * Cash on delivery (owner: "paiement en cash à la livraison", whole country).
   * Removed Dec 2026, no source: per-city hours, express 4 h / 6 h,
   * "same day before 14h", free delivery thresholds (checkout never gives
   * free delivery), pickup points, preparation times.
   */
  readonly codAvailable: boolean;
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
    delivery: { codAvailable: true },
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
    descriptionFr: 'Capitale économique du Maroc. Remo.ma livre à Casablanca et dans les villes voisines (Mohammedia, Settat, El Jadida…), avec paiement à la livraison.',
    descriptionAr:  'العاصمة الاقتصادية للمغرب. يوصل Remo.ma إلى الدار البيضاء والمدن المجاورة (المحمدية، سطات، الجديدة…) مع الدفع عند الاستلام.',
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
    delivery: { codAvailable: true },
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
    descriptionFr: 'Capitale du Maroc. Remo.ma livre à Rabat, Salé, Témara et Skhirat, avec paiement à la livraison.',
    descriptionAr:  'عاصمة المغرب. يوصل Remo.ma إلى الرباط وسلا وتمارة والصخيرات مع الدفع عند الاستلام.',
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
    delivery: { codAvailable: true },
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
    descriptionFr: 'Remo.ma livre à Marrakech et dans sa région, avec paiement à la livraison.',
    descriptionAr:  'يوصل Remo.ma إلى مراكش ونواحيها مع الدفع عند الاستلام.',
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
    delivery: { codAvailable: true },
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
    descriptionFr: 'Remo.ma livre à Tanger et dans le nord du Maroc (Tétouan, Larache…), avec paiement à la livraison.',
    descriptionAr:  'يوصل Remo.ma إلى طنجة وشمال المغرب (تطوان، العرائش…) مع الدفع عند الاستلام.',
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
    delivery: { codAvailable: true },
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
    descriptionFr: 'Remo.ma livre à Agadir et dans la région Souss-Massa, avec paiement à la livraison.',
    descriptionAr:  'يوصل Remo.ma إلى أكادير وجهة سوس ماسة مع الدفع عند الاستلام.',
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
    delivery: { codAvailable: true },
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
    descriptionFr: 'Remo.ma livre à Fès, Meknès et dans leur région, avec paiement à la livraison.',
    descriptionAr:  'يوصل Remo.ma إلى فاس ومكناس ونواحيهما مع الدفع عند الاستلام.',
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

/**
 * Delivery window shown for a city. The owner states one average for the
 * whole country (lib/geo/facts.ts), so every city shows the same window.
 */
export function formatDeliveryTime(city: MoroccoCity, locale: 'fr' | 'ar'): string {
  const { min, max } = DELIVERY_DAYS_TYPICAL;
  return locale === 'ar' ? `${min}-${max} أيام` : `${min}-${max} j`;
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
