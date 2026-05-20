/**
 * lib/search/config.ts
 * Edit trending searches, categories, and localStorage key here.
 * Zero code changes needed in components.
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
} as const;

export interface TrendingTerm {
  fr: string;
  ar: string;
}

/** Trending searches — update weekly based on analytics */
export const TRENDING_SEARCHES: TrendingTerm[] = [
  { fr: 'iPhone',          ar: 'آيفون'         },
  { fr: 'Samsung Galaxy',  ar: 'سامسونج'       },
  { fr: 'Chaussures Nike', ar: 'أحذية نايك'    },
  { fr: 'Casque Bluetooth',ar: 'سماعة بلوتوث'  },
  { fr: 'Montre connectée', ar: 'ساعة ذكية'  },
  { fr: 'Aspirateur',      ar: 'مكنسة كهربائية'},
];

/** Category quick-links shown in empty state */
export const QUICK_CATEGORIES = [
  { slug: 'electronique',  fr: 'Électronique', ar: 'الإلكترونيات' },
  { slug: 'mode',          fr: 'Mode',           ar: 'الأزياء'       },
  { slug: 'maison',        fr: 'Maison & Déco', ar: 'المنزل'      },
  { slug: 'beaute',        fr: 'Beauté',       ar: 'الجمال'        },
  { slug: 'sport',         fr: 'Sport',           ar: 'الرياضة'       },
] as const;

export type QuickCategory = (typeof QUICK_CATEGORIES)[number];
