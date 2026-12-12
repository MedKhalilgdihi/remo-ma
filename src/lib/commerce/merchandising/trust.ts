/**
 * lib/commerce/merchandising/trust.ts — Unified trust signal system
 * ─────────────────────────────────────────────────────────────────────────────
 * Single source of truth for ALL trust signals across the site.
 *
 * Previously duplicated across:
 *  - TrustPillars (homepage desktop)
 *  - TrustBadges (PDP)
 *  - MobileTrustStrip (homepage mobile)
 *  - CODReassurance (PDP — COD-specific)
 *  - SecurePaymentBlock (PDP — payment)
 *  - TrustBar (layout header)
 *
 * Now: all trust rendering derives from `getTrustConfig(context)`.
 *
 * Moroccan market trust priority (based on buyer psychology research):
 *  1. COD — "Est-ce que je peux payer a la livraison ?" (biggest anxiety)
 *  2. Fast delivery — "Quand est-ce que ca arrive ?"
 *  3. Easy returns — "Et si ca ne me convient pas ?"
 *  4. Secure payment — "Est-ce que mon argent est en securite ?"
 *  5. Authentic products — "Est-ce que le produit est original ?"
 *  6. Customer support — "Y a-t-il quelqu'un si ca se passe mal ?"
 *  7. Warranty — "Y a-t-il une garantie ?"
 *  8. Verified reviews — "Est-ce que les avis sont vrais ?"
 *
 * Pure functions — no I/O, no side effects.
 */

import type { MerchandisingContext, TrustConfig, TrustItem, TrustItemKey } from './types';
import { DELIVERY_DAYS_TYPICAL } from '@/lib/geo/facts';

// ── Trust item registry ───────────────────────────────────────────────────────

/**
 * Master registry of all trust items.
 * Each component renders a subset based on context.
 */
const TRUST_REGISTRY: Record<TrustItemKey, TrustItem> = {
  'cod': {
    key:      'cod',
    labelFr:  'Paiement a la livraison',
    labelAr:  'الدفع عند الاستلام',
    iconName: 'Package',
    color:    '#2D9A60',
    bg:       '#F0FAF5',
    priority: 1,
  },
  'fast-delivery': {
    key:      'fast-delivery',
    labelFr:  `Livraison ${DELIVERY_DAYS_TYPICAL.min}-${DELIVERY_DAYS_TYPICAL.max} jours`,
    labelAr:  `توصيل خلال ${DELIVERY_DAYS_TYPICAL.min}-${DELIVERY_DAYS_TYPICAL.max} أيام`,
    iconName: 'Truck',
    color:    '#1D6FA4',
    bg:       '#EEF5FB',
    priority: 2,
  },
  'easy-returns': {
    key:      'easy-returns',
    labelFr:  'Retour sous 7 jours',
    labelAr:  'إرجاع خلال 7 أيام',
    iconName: 'RotateCcw',
    color:    '#9C5C00',
    bg:       '#FFF8EC',
    priority: 3,
  },
  'secure-payment': {
    key:      'secure-payment',
    labelFr:  'Site sécurisé (HTTPS)',
    labelAr:  'موقع آمن (HTTPS)',
    iconName: 'ShieldCheck',
    color:    '#6B5CE7',
    bg:       '#F3F1FE',
    priority: 4,
  },
  'authentic': {
    key:      'authentic',
    labelFr:  'Compatibilité indiquée',
    labelAr:  'التوافق مذكور',
    iconName: 'BadgeCheck',
    color:    '#1D6FA4',
    bg:       '#EEF5FB',
    priority: 5,
  },
  'customer-support': {
    key:      'customer-support',
    labelFr:  'Contact par email',
    labelAr:  'تواصل عبر البريد',
    iconName: 'Phone',
    color: 'var(--color-primary)',
    bg:       '#FEF0F1',
    priority: 6,
  },
  'warranty': {
    key:      'warranty',
    labelFr:  'Remboursement sous 5 jours',
    labelAr:  'استرجاع المبلغ خلال 5 أيام',
    iconName: 'Shield',
    color:    '#374151',
    bg:       '#F3F4F6',
    priority: 7,
  },
  'reviews': {
    key:      'reviews',
    labelFr:  'Avis clients',
    labelAr:  'آراء العملاء',
    iconName: 'Star',
    color:    '#F0A800',
    bg:       '#FFF9E6',
    priority: 8,
  },
};

// ── Context configuration ─────────────────────────────────────────────────────

/**
 * Which trust items appear in each context, in priority order.
 * Contexts that need ALL trust items (e.g. PDP) get the full set.
 */
const CONTEXT_TRUST: Record<MerchandisingContext, {
  keys:    TrustItemKey[];
  variant: TrustConfig['variant'];
}> = {
  // Homepage hero — COD + delivery (the two that drive first-time buyer trust)
  'homepage-hero': {
    keys:    ['cod', 'fast-delivery', 'easy-returns'],
    variant: 'strip',
  },
  // Standard homepage grids — same as hero
  'homepage-grid': {
    keys:    ['cod', 'fast-delivery', 'easy-returns'],
    variant: 'strip',
  },
  // Ranked / best-sellers — add social proof
  'homepage-ranked': {
    keys:    ['cod', 'fast-delivery', 'easy-returns', 'reviews'],
    variant: 'strip',
  },
  // Flash deals — urgency context, emphasise COD + returns
  'homepage-flash': {
    keys:    ['cod', 'easy-returns', 'fast-delivery'],
    variant: 'inline',
  },
  // Category grid — full trust, grid layout
  'category-grid': {
    keys:    ['cod', 'fast-delivery', 'easy-returns', 'secure-payment'],
    variant: 'grid',
  },
  // Search results — compact trust, let products breathe
  'search-results': {
    keys:    ['cod', 'fast-delivery'],
    variant: 'compact',
  },
  // PDP related — no trust needed (already on PDP trust blocks)
  'pdp-related': {
    keys:    [],
    variant: 'compact',
  },
  // PDP accessories — same
  'pdp-accessories': {
    keys:    [],
    variant: 'compact',
  },
  // Cart upsell — just COD to maintain momentum
  'cart-upsell': {
    keys:    ['cod', 'easy-returns'],
    variant: 'inline',
  },
  // Checkout — full reassurance (most anxiety point in funnel)
  'checkout-reassurance': {
    keys:    ['cod', 'secure-payment', 'easy-returns', 'fast-delivery', 'customer-support'],
    variant: 'grid',
  },
};

// ── Main API ──────────────────────────────────────────────────────────────────

/**
 * Get context-appropriate trust configuration.
 *
 * @param context   - The merchandising context
 * @param overrides - Optional keys to include/exclude
 */
export function getTrustConfig(
  context:   MerchandisingContext,
  overrides?: {
    include?: TrustItemKey[];
    exclude?: TrustItemKey[];
    variant?: TrustConfig['variant'];
  },
): TrustConfig {
  const cfg     = CONTEXT_TRUST[context] ?? CONTEXT_TRUST['homepage-grid'];
  let keys      = cfg.keys;
  const variant = overrides?.variant ?? cfg.variant;

  if (overrides?.include) {
    const extra = overrides.include.filter(k => !keys.includes(k));
    keys = [...keys, ...extra];
  }

  if (overrides?.exclude) {
    const excluded = new Set(overrides.exclude);
    keys = keys.filter(k => !excluded.has(k));
  }

  const items = keys
    .map(k => TRUST_REGISTRY[k])
    .filter(Boolean)
    .sort((a, b) => a.priority - b.priority);

  return { items, variant };
}

/**
 * Get a single trust item by key.
 * Useful when composing custom trust layouts.
 */
export function getTrustItem(key: TrustItemKey): TrustItem {
  return TRUST_REGISTRY[key];
}

/**
 * Get all trust items sorted by priority.
 * Used for full trust pages or exhaustive trust sections.
 */
export function getAllTrustItems(): TrustItem[] {
  return Object.values(TRUST_REGISTRY).sort((a, b) => a.priority - b.priority);
}
