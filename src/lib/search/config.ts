/**
 * lib/search/config.ts
 * Search settings and trending searches. The category chips come from
 * WooCommerce (lib/search/quick-categories.ts), with a fallback list here.
 */

export const SEARCH_CONFIG = {
  /** localStorage key for recent searches */
  recentKey:   'remo_recent_searches',
  /** Max recent searches to persist */
  recentLimit: 6,
  /** Debounce delay (ms) before API call fires */
  debounceMs:  280,
  /** Min query length before fetching */
  minChars:    2,
  /** Product suggestions to show */
  maxProducts: 6,
  /** Category suggestions to show */
  maxCategories: 3,
  /** Category chips shown before typing */
  maxQuickCategories: 8,
} as const;

/**
 * Trending searches — phone models (Latin letters in both languages, as
 * shoppers type them) and one product of each other department. Every term
 * found products in the live shop on 2026-12-26. Replace a term only by one
 * that does.
 */
export const TRENDING_SEARCHES: Readonly<Record<'fr' | 'ar', readonly string[]>> = {
  fr: ['iPhone 16', 'Galaxy S25', 'Redmi Note 13', 'Chargeur USB-C', 'Écouteurs', 'Support voiture', 'Câble HDMI', 'Manette'],
  ar: ['iPhone 16', 'Galaxy S25', 'Redmi Note 13', 'شاحن', 'سماعات', 'حامل سيارة', 'كابل HDMI', 'يد تحكم'],
};

export interface QuickCategory {
  slug: string;
  fr:   string;
  ar:   string;
}

/**
 * Category chips used only when WooCommerce is unreachable. The live list
 * comes from searchQuickCategories (lib/search/quick-categories.ts).
 * Slugs exist in WooCommerce and hold products (live shop, 2026-12-26).
 */
export const FALLBACK_QUICK_CATEGORIES: readonly QuickCategory[] = [
  { slug: 'coques-samsung',    fr: 'Coques Samsung',  ar: 'أغطية سامسونج' },
  { slug: 'pochette-xiaomi',   fr: 'Coques Xiaomi',   ar: 'أغطية شاومي'   },
  { slug: 'coques-iphone',     fr: 'Coques iPhone',   ar: 'أغطية آيفون'   },
  { slug: 'chargeurs-rapides', fr: 'Chargeurs',       ar: 'شواحن'         },
  { slug: 'cables',            fr: 'Câbles',          ar: 'كابلات'        },
  { slug: 'ecouteurs-tws',     fr: 'Écouteurs',       ar: 'سماعات'        },
  { slug: 'supports-telephone', fr: 'Supports téléphone', ar: 'حوامل الهاتف' },
];
