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
 * Trending searches — product names written as shoppers type them. Searched
 * as-is in both languages: product titles are in French, so an Arabic word
 * ("آيفون") would find nothing. Every term matches products in the
 * catalogue export of 2026-12-12. Replace a term only by one that does.
 */
export const TRENDING_SEARCHES: readonly string[] = [
  'iPhone 16',
  'Galaxy S25',
  'Redmi Note 13',
  'Honor 200',
  'Poco',
  'iPad',
];

export interface QuickCategory {
  slug: string;
  fr:   string;
  ar:   string;
}

/**
 * Category chips used only when WooCommerce is unreachable. The live list
 * comes from searchQuickCategories (lib/search/quick-categories.ts).
 * Slugs exist in WooCommerce and hold products (catalogue export of
 * 2026-12-12).
 */
export const FALLBACK_QUICK_CATEGORIES: readonly QuickCategory[] = [
  { slug: 'coques-samsung',    fr: 'Coques Samsung',  ar: 'أغطية سامسونج' },
  { slug: 'pochette-xiaomi',   fr: 'Coques Xiaomi',   ar: 'أغطية شاومي'   },
  { slug: 'coques-iphone',     fr: 'Coques iPhone',   ar: 'أغطية آيفون'   },
  { slug: 'pochette-honor',    fr: 'Coques Honor',    ar: 'أغطية أونر'    },
  { slug: 'pochette-motorola', fr: 'Coques Motorola', ar: 'أغطية موتورولا' },
  { slug: 'pochette-oppo',     fr: 'Coques Oppo',     ar: 'أغطية أوبو'    },
];
