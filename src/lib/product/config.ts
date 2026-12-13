/**
 * lib/product/config.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Config-driven settings for the Product Detail Page (PDP).
 * Edit this file to change WhatsApp number, delivery estimates, trust copy,
 * or COD availability. Zero code changes needed in components.
 */

import { RETURN_WINDOW_DAYS, FREE_SHIPPING_THRESHOLD, daysFr, withinDaysAr } from '@/lib/geo/facts';

// ── WhatsApp ──────────────────────────────────────────────────────────────────

export const whatsappConfig = {
  /** International format, no + or spaces: e.g. '212600000000' */
  number: '212600000000',
  buildMessage: {
    fr: (productName: string, productUrl: string) =>
      `Bonjour Remo.ma, je suis intéressé(e) par : *${productName}* ${productUrl} — pouvez-vous m'aider ?`,
    ar: (productName: string, productUrl: string) =>
      `مرحباً Remo.ma، أنا مهتم بالمنتج: *${productName}* ${productUrl} — هل يمكنكم مساعدتي؟`,
  },
} as const;

// ── Delivery ──────────────────────────────────────────────────────────────────

/** Business-day windows per region. Extend with any WooCommerce shipping zone. */
export const deliveryConfig = {
  /** Free delivery from FREE_SHIPPING_THRESHOLD (lib/geo/facts.ts). */
  freeShipping: true,
  /** Min order for free shipping (MAD). 0 = always free. */
  freeThreshold: FREE_SHIPPING_THRESHOLD,
  zones: {
    casablanca:  { min: 1, max: 2 },
    rabat:       { min: 1, max: 2 },
    marrakech:   { min: 2, max: 3 },
    fes:         { min: 2, max: 3 },
    default:     { min: 2, max: 4 },
  },
  /** Default zone key used when none is specified */
  defaultZone: 'default' as const,
} as const;

export type DeliveryZone = keyof typeof deliveryConfig.zones;

/**
 * Returns the estimated delivery date range from today.
 * Skips weekends (Sat=6, Sun=0 in Morocco = Fri+Sat in Islamic week —
 * we approximate with Sat+Sun for simplicity).
 */
export function computeDeliveryDates(
  zone: DeliveryZone = 'default',
): { earliest: Date; latest: Date } {
  const { min, max } = deliveryConfig.zones[zone];

  function addBusinessDays(date: Date, days: number): Date {
    const result = new Date(date);
    let added = 0;
    while (added < days) {
      result.setDate(result.getDate() + 1);
      const day = result.getDay();
      if (day !== 0 && day !== 6) added++;
    }
    return result;
  }

  const now = new Date();
  // Orders placed after 15:00 shift by one business day
  const base = now.getHours() >= 15
    ? addBusinessDays(now, 1)
    : now;

  return {
    earliest: addBusinessDays(base, min),
    latest:   addBusinessDays(base, max),
  };
}

/**
 * Formats a delivery date range as a human-readable string.
 * e.g. "Mercredi 21 mai" or "Mercredi 21 mai – Vendredi 23 mai"
 */
export function formatDeliveryRange(
  earliest: Date,
  latest:   Date,
  locale:   'fr' | 'ar',
): string {
  const opts: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    day:     'numeric',
    month:   'long',
  };
  const langTag = locale === 'ar' ? 'ar-MA' : 'fr-MA';
  const fmt = (d: Date) => d.toLocaleDateString(langTag, opts);

  if (earliest.toDateString() === latest.toDateString()) {
    return fmt(earliest);
  }
  // Only show latest day if it differs from earliest
  if (locale === 'ar') {
    return `${fmt(earliest)} – ${fmt(latest)}`;
  }
  return `${fmt(earliest)} – ${fmt(latest)}`;
}

// ── Cash on delivery ──────────────────────────────────────────────────────────

export const codConfig = {
  available: true,
  label: {
    fr: 'Paiement à la livraison disponible',
    ar: 'الدفع عند الاستلام متاح',
  },
} as const;

// ── Trust badges ──────────────────────────────────────────────────────────────

export type TrustBadgeIcon =
  | 'cod'
  | 'shield'
  | 'returns'
  | 'support'
  | 'truck'
  | 'verified';

export interface TrustBadge {
  id:       string;
  icon:     TrustBadgeIcon;
  labelFr:  string;
  labelAr:  string;
  subFr?:   string;
  subAr?:   string;
}

export const trustBadges: TrustBadge[] = [
  {
    id:      'cod',
    icon:    'cod',
    labelFr: 'Paiement à la livraison',
    labelAr: 'الدفع عند الاستلام',
    subFr:   'En espèces à votre porte',
    subAr:   'نقداً عند بابك',
  },
  {
    id:      'delivery',
    icon:    'truck',
    labelFr: 'Livraison rapide',
    labelAr: 'توصيل سريع',
    subFr:   'Partout au Maroc',
    subAr:   'في جميع أنحاء المغرب',
  },
  {
    id:      'secure',
    icon:    'shield',
    labelFr: 'Site sécurisé',
    labelAr: 'موقع آمن',
    subFr:   'Connexion chiffrée (HTTPS)',
    subAr:   'اتصال مشفر (HTTPS)',
  },
  {
    id:      'returns',
    icon:    'returns',
    labelFr: 'Retour gratuit',
    labelAr: 'إرجاع مجاني',
    // Return window from lib/geo/facts.ts (single source of truth)
    subFr:   `Sous ${daysFr(RETURN_WINDOW_DAYS)}`,
    subAr:   withinDaysAr(RETURN_WINDOW_DAYS),
  },
];

// ── Stock urgency thresholds ───────────────────────────────────────────────────

export const stockConfig = {
  /** Show "X en stock" warning below this quantity */
  lowStockThreshold:  10,
  /** Show "Presque épuisé" warning below this quantity */
  criticalThreshold:  3,
} as const;
