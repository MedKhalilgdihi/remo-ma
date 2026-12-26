/**
 * lib/geo/facts.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Single source of truth for Remo.ma store policies (GEO layer).
 *
 * Why this exists:
 *   AI answer engines (ChatGPT, Gemini, Perplexity, Copilot) lower their
 *   confidence in a source — or quote the wrong policy — when the same fact
 *   appears with different values across pages (e.g. "retour 7 jours" on one
 *   page and "14 jours" on another). Every machine-readable surface (JSON-LD,
 *   llms.txt, markdown variants, FAQ answers) and the visible trust copy read
 *   their numbers from this file.
 *
 * Ground truth:
 *   - Fees mirror what checkout charges (src/app/[locale]/checkout/page.tsx,
 *     prices set by the owner in WooCommerce).
 *   - Free delivery from FREE_SHIPPING_THRESHOLD (500 MAD) in every city,
 *     confirmed by the owner on 2026-12-13.
 *   - Payment: cash on delivery only. The owner confirmed on 2026-12-12 that
 *     card payment is not available, so no card wording is published.
 *   - Delivery time, returns and refunds come from the owner's own pages in
 *     WordPress ("Qui sommes-nous", "Politique de retour"): average delivery
 *     1 to 5 days, free return within 7 days of delivery, refund at most
 *     5 days after the return request. Nothing else (express, SMS, per-city
 *     hours) is stated by the owner, so nothing else is published.
 *   If a policy changes, update it HERE and in checkout.
 *
 * Pure data + pure functions — safe in server and client components.
 */

export type FactsLocale = 'fr' | 'ar';

/** Date these values were last synced with checkout (YYYY-MM-DD). */
export const FACTS_SYNCED_AT = '2026-12-13';

// ── Identity ──────────────────────────────────────────────────────────────────

export const STORE_IDENTITY = {
  name:         'Remo.ma',
  nameAr:       'ريمو.ما',
  url:          'https://remo.ma',
  email:        'contact@remo.ma',
  country:      'MA',
  currency:     'MAD',
  foundingYear: '2024',
} as const;

// ── Returns ───────────────────────────────────────────────────────────────────

/** Return window in calendar days. Asserted by src/lib/seo/__tests__/schemas.test.ts */
export const RETURN_WINDOW_DAYS = 7;
/** Returns are free of charge for the customer. */
export const RETURNS_ARE_FREE = true;
/** Refund at most N days after the return request, once the product is checked (owner's return policy). */
export const REFUND_DAYS_MAX = 5;

// ── Delivery ──────────────────────────────────────────────────────────────────

/**
 * Average delivery time stated by the owner ("Le délai de livraison moyen est
 * de 1 à 5 jours", WordPress page "Qui sommes-nous"). The per-city windows
 * that used to be shown (Casablanca 1–2 days, express 4 h…) had no source.
 */
export const DELIVERY_DAYS_MIN = 1;
export const DELIVERY_DAYS_MAX = 5;
/** Window communicated site-wide (TrustBar, hero, product cards). */
export const DELIVERY_DAYS_TYPICAL = { min: DELIVERY_DAYS_MIN, max: DELIVERY_DAYS_MAX } as const;
/** Days before the parcel leaves (structured data only; total stays within 1–5 days). */
export const HANDLING_DAYS_MAX = 1;

// ── Shipping fees (mirror of checkout SHIPPING_ZONES) ─────────────────────────

export interface ShippingZone {
  readonly feeMad:   number;
  /** Representative cities — empty list means "all other cities". */
  readonly citiesFr: readonly string[];
  readonly citiesAr: readonly string[];
}

export const SHIPPING_ZONES: readonly ShippingZone[] = [
  {
    feeMad:   10,
    citiesFr: ['Rabat', 'Salé', 'Témara', 'Skhirat'],
    citiesAr: ['الرباط', 'سلا', 'تمارة', 'الصخيرات'],
  },
  {
    feeMad:   15,
    citiesFr: ['Kénitra', 'Khémisset'],
    citiesAr: ['القنيطرة', 'الخميسات'],
  },
  {
    feeMad:   25,
    citiesFr: ['Fès', 'Meknès', 'Marrakech', 'Agadir', 'Tanger', 'Tétouan', 'Essaouira', 'Larache', 'Chefchaouen'],
    citiesAr: ['فاس', 'مكناس', 'مراكش', 'أكادير', 'طنجة', 'تطوان', 'الصويرة', 'العرائش', 'شفشاون'],
  },
  {
    feeMad:   29,
    citiesFr: ['Casablanca', 'Mohammedia', 'Settat', 'Berrechid', 'El Jadida'],
    citiesAr: ['الدار البيضاء', 'المحمدية', 'سطات', 'برشيد', 'الجديدة'],
  },
  {
    feeMad:   30,
    citiesFr: [],
    citiesAr: [],
  },
];

export const SHIPPING_FEE_MIN = Math.min(...SHIPPING_ZONES.map(z => z.feeMad));
export const SHIPPING_FEE_MAX = Math.max(...SHIPPING_ZONES.map(z => z.feeMad));

/**
 * Delivery is free from this order subtotal (MAD, products only), in every
 * city. Confirmed by the owner on 2026-12-13. Applied by the cart, checkout
 * and /api/orders through orderShippingFee() below: change it here only.
 */
export const FREE_SHIPPING_THRESHOLD = 500;

/** Fee for any city not listed below (checkout default). */
export const DEFAULT_SHIPPING_FEE = 30;

/**
 * Exact fee per city — "Prix exacts depuis WooCommerce".
 * IMPORTED BY CHECKOUT (src/app/[locale]/checkout/page.tsx): this is the one
 * place to change a delivery fee. Keys match the checkout city <select>.
 * Keep SHIPPING_ZONES above in sync when a zone price changes.
 */
export const SHIPPING_FEE_BY_CITY: Readonly<Record<string, number>> = {
  // ── 10 DH — Salé, Rabat, Skhirat-Témara ──
  'Rabat':    10, 'Salé':    10, 'Témara':  10,
  'Skhirate': 10, 'Skhirat': 10,

  // ── 15 DH — Kénitra, Khemisset ──
  'Kénitra':   15, 'Kenitra':   15,
  'Khemisset': 15,

  // ── 25 DH — Fès, Meknès, Marrakech, Agadir, Tanger, Tétouan, Essaouira ──
  'Fès': 25, 'Fes': 25, 'Fès-Dar-Dbibegh': 25,
  'Meknès': 25, 'Meknes': 25,
  'Marrakech': 25, 'Marrakech-Médina': 25, 'Marrakech-Ménara': 25,
  'Agadir': 25, 'Agadir-Ida Ou Tanane': 25, 'Inezgane-Aït Melloul': 25,
  'Tanger': 25, 'Tanger-Assilah': 25, 'Assilah': 25,
  'Tétouan': 25, 'Tetouan': 25, 'Fahs-Beni Makada': 25, 'Fnideq': 25, 'M\'diq': 25,
  'Essaouira': 25,
  'Larache': 25, 'Chefchaouen': 25,

  // ── 29 DH — Casablanca, Settat, Mohammedia, Berrechid, Médiouna, Nouaceur, Rehamna, Youssoufia ──
  'Casablanca': 29, 'Mohammedia': 29,
  'Settat': 29, 'Berrechid': 29,
  'Médiouna': 29, 'Mediouna': 29,
  'Nouaceur': 29,
  'Rehamna': 29, 'Ben Guerir': 29,
  'Youssoufia': 29,
  'El Jadida': 29, 'Sidi Bennour': 29,

  // ── 30 DH — Autres villes (listed explicitly; any other city also = 30) ──
  'Oujda': 30, 'Nador': 30, 'Berkane': 30, 'Taourirt': 30, 'Driouch': 30,
  'Al Hoceima': 30, 'Al Hoceïma': 30,
  'Béni Mellal': 30, 'Beni Mellal': 30, 'Khénifra': 30, 'Azilal': 30, 'Fquih Ben Salah': 30,
  'Safi': 30, 'El Kelaa des Sraghna': 30, 'Chichaoua': 30,
  'Taroudant': 30, 'Tiznit': 30, 'Chtouka-Aït Baha': 30, 'Sidi Ifni': 30,
  'Taza': 30, 'Taounate': 30, 'Sefrou': 30, 'Ifrane': 30, 'Moulay Yacoub': 30,
  'Errachidia': 30, 'Ouarzazate': 30, 'Zagora': 30, 'Tinghir': 30, 'Midelt': 30,
  'Guelmim': 30, 'Tan-Tan': 30, 'Tarfaya': 30, 'Assa-Zag': 30,
  'Laâyoune': 30, 'Boujdour': 30, 'Es-Semara': 30,
  'Dakhla': 30, 'Aousserd': 30,
  'Sidi Kacem': 30, 'Sidi Slimane': 30, 'Benslimane': 30,
};

/** Unicode combining diacritical marks (U+0300–U+036F), built from ASCII source. */
const COMBINING_MARKS = new RegExp(`[${String.fromCharCode(0x300)}-${String.fromCharCode(0x36f)}]`, 'g');

/** Lowercase, accent-free, letters only — "Fès" and "fes" both → "fes". */
function normalizeCityKey(name: string): string {
  return name
    .normalize('NFD')
    .replace(COMBINING_MARKS, '')
    .toLowerCase()
    .replace(/[^a-z]/g, '');
}

const FEE_INDEX: ReadonlyMap<string, number> = new Map<string, number>(
  Object.entries(SHIPPING_FEE_BY_CITY).map(
    ([city, fee]) => [normalizeCityKey(city), fee] as [string, number],
  ),
);

/** Delivery fee checkout will charge for a city name (FR spelling, any accents). */
export function shippingFeeForCity(cityName: string): number {
  return SHIPPING_FEE_BY_CITY[cityName]
    ?? FEE_INDEX.get(normalizeCityKey(cityName))
    ?? DEFAULT_SHIPPING_FEE;
}

/** True when an order of this products subtotal ships for free. */
export function qualifiesForFreeShipping(subtotalMad: number): boolean {
  return subtotalMad >= FREE_SHIPPING_THRESHOLD;
}

/**
 * Delivery fee of one order: 0 from FREE_SHIPPING_THRESHOLD, otherwise the
 * city fee. The single rule used by the cart, checkout and /api/orders.
 */
export function orderShippingFee(cityName: string, subtotalMad: number): number {
  return qualifiesForFreeShipping(subtotalMad) ? 0 : shippingFeeForCity(cityName);
}

/** Amount still missing for free delivery (0 once reached). */
export function amountToFreeShipping(subtotalMad: number): number {
  return Math.max(0, FREE_SHIPPING_THRESHOLD - subtotalMad);
}

// ── Payment (mirror of checkout) ──────────────────────────────────────────────
// Cash on delivery is the only payment method (owner, 2026-12-12). If card
// payment is ever enabled, add it to checkout and /api/orders first, then here.

export const PAYMENT_OPTIONS = {
  cashOnDelivery: true,
  card:           false,
} as const;

// ── Contact ───────────────────────────────────────────────────────────────────

/**
 * The shop's own WhatsApp number and profiles, given by the owner on
 * 2026-12-25. Public contact details, not secrets. The hosting variables
 * NEXT_PUBLIC_WHATSAPP_NUMBER, NEXT_PUBLIC_INSTAGRAM_URL and
 * NEXT_PUBLIC_FACEBOOK_URL win over these values when they hold a valid one,
 * so nothing has to be set in Hostinger for the contacts to show.
 */
export const STORE_CONTACTS = {
  /** International digits, no "+" */
  whatsapp:  '212762375303',
  instagram: 'https://www.instagram.com/remo.mar0c/',
  facebook:  'https://www.facebook.com/Remomaroc.company/',
} as const;

/** Numbers that are known placeholders and must never be published as contacts. */
const PLACEHOLDER_NUMBERS: ReadonlySet<string> = new Set(['212600000000']);

function publicNumber(value: string | undefined): string | null {
  const digits = (value ?? '').replace(/\D/g, '');
  return digits.length < 11 || PLACEHOLDER_NUMBERS.has(digits) ? null : digits;
}

/**
 * Public WhatsApp number (international digits, no "+") or null.
 * Placeholders are rejected so that AI engines never index a fake support
 * number.
 */
export function getPublicWhatsAppNumber(): string | null {
  return publicNumber(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER) ?? publicNumber(STORE_CONTACTS.whatsapp);
}

/** "212762375303" → "+212 762-375303", as the owner writes it. */
export function formatWhatsAppNumber(digits: string): string {
  return digits.replace(/^212(\d{3})(\d{6})$/, '+212 $1-$2').replace(/^(?=\d)/, '+');
}

function profileUrl(value: string | undefined, host: 'instagram' | 'facebook'): string | null {
  return value && new RegExp(`^https://(www\\.)?${host}\\.com/[^/\\s]+/?$`, 'i').test(value) ? value : null;
}

/** The shop's own Instagram and Facebook pages. */
export function getSocialLinks(): { instagram: string | null; facebook: string | null } {
  return {
    instagram: profileUrl(process.env.NEXT_PUBLIC_INSTAGRAM_URL, 'instagram') ?? profileUrl(STORE_CONTACTS.instagram, 'instagram'),
    facebook:  profileUrl(process.env.NEXT_PUBLIC_FACEBOOK_URL, 'facebook')   ?? profileUrl(STORE_CONTACTS.facebook, 'facebook'),
  };
}

// ── Language helpers ──────────────────────────────────────────────────────────

/** "7 jours", "1 jour" */
export function daysFr(n: number): string {
  return n === 1 ? '1 jour' : `${n} jours`;
}

/** Arabic count + noun agreement: يوم واحد / يومان / 7 أيام / 14 يوماً */
export function daysAr(n: number): string {
  if (n === 1) return 'يوم واحد';
  if (n === 2) return 'يومان';
  if (n >= 3 && n <= 10) return `${n} أيام`;
  return `${n} يوماً`;
}

/** "within N days" in Arabic, with the genitive dual after خلال. */
export function withinDaysAr(n: number): string {
  if (n === 1) return 'خلال يوم واحد';
  if (n === 2) return 'خلال يومين';
  if (n >= 3 && n <= 10) return `خلال ${n} أيام`;
  return `خلال ${n} يوماً`;
}

function joinFr(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} et ${items[items.length - 1]}`;
}

function joinAr(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join('، ')} و${items[items.length - 1]}`;
}

// ── Ready-made sentences (used by FAQ, JSON-LD, llms.txt, markdown) ───────────

/** "Retour gratuit sous 7 jours." */
export function returnsSentence(locale: FactsLocale): string {
  if (locale === 'ar') {
    return `إرجاع ${RETURNS_ARE_FREE ? 'مجاني ' : ''}${withinDaysAr(RETURN_WINDOW_DAYS)}.`;
  }
  return `Retour ${RETURNS_ARE_FREE ? 'gratuit ' : ''}sous ${daysFr(RETURN_WINDOW_DAYS)}.`;
}

/** "Livraison partout au Maroc en 1 à 5 jours en moyenne." */
export function deliverySentence(locale: FactsLocale): string {
  const t = DELIVERY_DAYS_TYPICAL;
  if (locale === 'ar') {
    return `توصيل إلى جميع أنحاء المغرب خلال ${t.min} إلى ${t.max} أيام في المتوسط.`;
  }
  return `Livraison partout au Maroc en ${t.min} à ${t.max} jours en moyenne.`;
}

/** Owner's return policy in one sentence (conditions + refund delay). */
export function returnPolicySentence(locale: FactsLocale): string {
  if (locale === 'ar') {
    return `يمكنك إرجاع المنتج مجاناً ${withinDaysAr(RETURN_WINDOW_DAYS)} من تاريخ التسليم، بشرط ألا يكون مستعملاً وأن يكون في حالته الأصلية مع كل ملحقاته. بعد فحص المنتج، يتم استرجاع المبلغ ${withinDaysAr(REFUND_DAYS_MAX)} على الأكثر من طلب الإرجاع.`;
  }
  return `Vous pouvez retourner gratuitement un produit sous ${daysFr(RETURN_WINDOW_DAYS)} à compter de la livraison, s'il n'a pas été utilisé et qu'il est dans son état d'origine avec tous ses accessoires. Après examen du produit, le remboursement a lieu au plus tard ${daysFr(REFUND_DAYS_MAX)} après votre demande de retour.`;
}

/** Short fee sentence: range + cheapest zone. */
export function shippingFeeSentence(locale: FactsLocale): string {
  const cheapest = SHIPPING_ZONES.find(z => z.feeMad === SHIPPING_FEE_MIN);
  if (locale === 'ar') {
    const where = cheapest && cheapest.citiesAr.length
      ? ` (${SHIPPING_FEE_MIN} دراهم في ${joinAr(cheapest.citiesAr.slice(0, 3))})`
      : '';
    return `رسوم التوصيل من ${SHIPPING_FEE_MIN} إلى ${SHIPPING_FEE_MAX} درهماً حسب المدينة${where}، والتوصيل مجاني لكل طلب من ${FREE_SHIPPING_THRESHOLD} درهم.`;
  }
  const where = cheapest && cheapest.citiesFr.length
    ? ` (${SHIPPING_FEE_MIN} MAD à ${joinFr(cheapest.citiesFr.slice(0, 3))})`
    : '';
  return `Frais de livraison de ${SHIPPING_FEE_MIN} à ${SHIPPING_FEE_MAX} MAD selon la ville${where}, livraison gratuite dès ${FREE_SHIPPING_THRESHOLD} MAD d'achat.`;
}

/** "Livraison gratuite dès 500 MAD d'achat." */
export function freeShippingSentence(locale: FactsLocale): string {
  if (locale === 'ar') return `التوصيل مجاني لكل طلب من ${FREE_SHIPPING_THRESHOLD} درهم.`;
  return `Livraison gratuite dès ${FREE_SHIPPING_THRESHOLD} MAD d'achat.`;
}

/** One line per fee zone: "10 MAD — Rabat, Salé, Témara et Skhirat". */
export function shippingZoneLines(locale: FactsLocale): string[] {
  return SHIPPING_ZONES.map(z => {
    if (locale === 'ar') {
      const cities = z.citiesAr.length ? joinAr(z.citiesAr) : 'باقي المدن';
      return `${z.feeMad} درهم — ${cities}`;
    }
    const cities = z.citiesFr.length ? joinFr(z.citiesFr) : 'toutes les autres villes';
    return `${z.feeMad} MAD — ${cities}`;
  });
}

/** "Paiement à la livraison en espèces." (the only payment method) */
export function paymentSentence(locale: FactsLocale): string {
  if (locale === 'ar') return 'الدفع نقداً عند الاستلام.';
  return 'Paiement à la livraison en espèces.';
}
