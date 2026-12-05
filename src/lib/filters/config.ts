/**
 * src/lib/filters/config.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Central definition of all faceted filter options for category pages.
 *
 * Architecture:
 *  - TAG_FILTERS   → WC product tag slugs (boolean toggles)
 *  - BRAND_OPTIONS → known brands from taxonomy (client-side match on product.brand)
 *  - SORT_OPTIONS  → WC orderby/order pairs + smart labels
 *
 * URL param conventions:
 *  ?sort=price_asc          sort order
 *  ?min=100&max=500         price range
 *  ?sale=1                  on_sale flag
 *  ?brand=Samsung           brand filter (case-insensitive)
 *  ?tags=magsafe,gaming     comma-separated tag slugs
 */

// ── Sort ──────────────────────────────────────────────────────────────────────

export type SortOption =
  | 'default'
  | 'price_asc'
  | 'price_desc'
  | 'newest'
  | 'bestsellers'
  | 'trending'
  | 'premium'
  | 'rating';

export const SORT_OPTIONS: {
  value: SortOption;
  fr:    string;
  ar:    string;
  icon?: string;
}[] = [
  { value: 'default',     fr: 'Pertinence',          ar: 'الأكثر صلة',      icon: '✦' },
  { value: 'bestsellers', fr: 'Meilleures ventes',   ar: 'الأكثر مبيعاً',   icon: '🔥' },
  { value: 'trending',    fr: 'Tendances',            ar: 'الأكثر رواجاً',   icon: '📈' },
  { value: 'newest',      fr: 'Nouveautés',           ar: 'الأحدث',          icon: '🆕' },
  { value: 'rating',      fr: 'Mieux notés',          ar: 'الأعلى تقييماً',  icon: '⭐' },
  { value: 'premium',     fr: 'Premium d\'abord',     ar: 'الأعلى جودة',     icon: '👑' },
  { value: 'price_asc',   fr: 'Prix croissant',       ar: 'السعر: الأدنى',   icon: '↑' },
  { value: 'price_desc',  fr: 'Prix décroissant',     ar: 'السعر: الأعلى',   icon: '↓' },
];

/** Map SortOption → WooCommerce REST API query params */
export function sortToWC(sort: SortOption): { orderby: string; order: string } {
  switch (sort) {
    case 'price_asc':   return { orderby: 'price',      order: 'asc'  };
    case 'price_desc':  return { orderby: 'price',      order: 'desc' };
    case 'newest':      return { orderby: 'date',       order: 'desc' };
    case 'bestsellers': return { orderby: 'popularity', order: 'desc' };
    case 'trending':    return { orderby: 'popularity', order: 'desc' };
    case 'premium':     return { orderby: 'price',      order: 'desc' };
    case 'rating':      return { orderby: 'rating',     order: 'desc' };
    default:            return { orderby: 'date',       order: 'desc' };
  }
}

// ── Feature tag filters ───────────────────────────────────────────────────────
// Each entry maps to a WooCommerce product tag slug.
// Products tagged with these slugs in WC will match when the filter is active.

export interface TagFilter {
  /** URL param key (also used as React key) */
  id:       string;
  /** WC product tag slug */
  tagSlug:  string;
  fr:       string;
  ar:       string;
  icon:     string;
  /** Visual accent color for active state */
  accent?:  string;
}

export const TAG_FILTERS: TagFilter[] = [
  { id: 'magsafe',    tagSlug: 'magsafe',      fr: 'MagSafe',        ar: 'ماجسيف',        icon: '🔵', accent: '#3b82f6' },
  { id: 'gaming',     tagSlug: 'gaming',       fr: 'Gaming',         ar: 'جيمينج',        icon: '🎮', accent: '#8b5cf6' },
  { id: 'premium',    tagSlug: 'premium',      fr: 'Premium',        ar: 'بريميوم',       icon: '👑', accent: '#d97706' },
  { id: 'antichoc',   tagSlug: 'anti-choc',    fr: 'Anti-choc',      ar: 'مقاوم للصدمات', icon: '🛡️', accent: '#dc2626' },
  { id: 'transparent',tagSlug: 'transparent',  fr: 'Transparent',    ar: 'شفاف',          icon: '🪟', accent: '#06b6d4' },
  { id: 'silicone',   tagSlug: 'silicone',     fr: 'Silicone',       ar: 'سيليكون',       icon: '🤍', accent: '#6b7280' },
  { id: 'wallet',     tagSlug: 'portefeuille', fr: 'Portefeuille',   ar: 'محفظة',         icon: '💳', accent: '#059669' },
  { id: 'cuir',       tagSlug: 'cuir',         fr: 'Cuir',           ar: 'جلد',           icon: '🤎', accent: '#92400e' },
  { id: 'frosted',    tagSlug: 'frosted',      fr: 'Givré',          ar: 'مثلج',          icon: '❄️', accent: '#7dd3fc' },
  { id: 'slim',       tagSlug: 'slim',         fr: 'Ultra-slim',     ar: 'رفيع',          icon: '📏', accent: '#10b981' },
];

// ── Brand filter options ──────────────────────────────────────────────────────
// Used for the brand dropdown. Values matched case-insensitively against product.brand.

export interface BrandOption {
  value: string;   // exact brand string as stored in product.brand (from WC meta _brand)
  label: string;   // display label
  labelAr: string;
}

export const BRAND_OPTIONS: BrandOption[] = [
  { value: 'Samsung',  label: 'Samsung',  labelAr: 'سامسونج'  },
  { value: 'Apple',    label: 'Apple',    labelAr: 'أبل'      },
  { value: 'Xiaomi',   label: 'Xiaomi',   labelAr: 'شاومي'    },
  { value: 'Huawei',   label: 'Huawei',   labelAr: 'هواوي'    },
  { value: 'Oppo',     label: 'OPPO',     labelAr: 'أوبو'     },
  { value: 'OnePlus',  label: 'OnePlus',  labelAr: 'ون بلس'   },
  { value: 'Realme',   label: 'Realme',   labelAr: 'ريلمي'    },
  { value: 'Vivo',     label: 'Vivo',     labelAr: 'فيفو'     },
  { value: 'Nothing',  label: 'Nothing',  labelAr: 'ناثينج'   },
  { value: 'Google',   label: 'Google',   labelAr: 'غوغل'     },
  { value: 'Sony',     label: 'Sony',     labelAr: 'سوني'     },
];

// ── Price range presets (optional quick-selects) ──────────────────────────────

export interface PricePreset {
  label: string;
  labelAr: string;
  min?: number;
  max?: number;
}

export const PRICE_PRESETS: PricePreset[] = [
  { label: 'Moins de 100 DH',   labelAr: 'أقل من 100 درهم',         max: 100  },
  { label: '100 – 300 DH',      labelAr: '100 – 300 درهم',           min: 100, max: 300  },
  { label: '300 – 600 DH',      labelAr: '300 – 600 درهم',           min: 300, max: 600  },
  { label: 'Plus de 600 DH',    labelAr: 'أكثر من 600 درهم',         min: 600  },
];
