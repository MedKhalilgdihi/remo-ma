/**
 * lib/homepage/sectionWeights.ts -- Section weight & classification config
 *
 * Defines the strategic weight, visual type, act assignment, and pace role
 * for every possible homepage section type.
 *
 * Design intent:
 *  - Weight (0-100) controls intra-act priority. Higher = renders earlier
 *    within its act when campaign boosting is applied.
 *  - Act (1-6) defines which "chapter" of the cinematic arc a section belongs to.
 *  - PaceRole controls the emotional rhythm role.
 *  - VisualType drives rhythm engine collision detection.
 *
 * These are DEFAULTS -- the campaign engine can add dynamic boosts on top.
 */

import type { HomepageSection, ProductSource } from '@/config/homepage.config';
import type { VisualType, Act, PaceRole } from './types';

// -- Weight descriptor --------------------------------------------------------

export interface SectionWeight {
  visualType: VisualType;
  act:        Act;
  paceRole:   PaceRole;
  /** Base importance 0-100 */
  weight:     number;
  /**
   * Min products required to render this section.
   * 0 = always renders (non-product sections).
   */
  minProducts: number;
}

// -- Per-type weight table ----------------------------------------------------

const SECTION_WEIGHTS: Record<HomepageSection['type'], SectionWeight> = {
  // -- Act I: Entry ------------------------------------------------------------
  'hero': {
    visualType:  'immersive',
    act:          1,
    paceRole:    'anchor',
    weight:       100,
    minProducts:  0,
  },
  // Offer box: right after the hero, before the departments (85)
  'offer': {
    visualType:  'editorial',
    act:          1,
    paceRole:    'breath',
    weight:       95,
    minProducts:  0,
  },
  'brand-statement': {
    visualType:  'editorial',
    act:          1,
    paceRole:    'breath',
    weight:       70,
    minProducts:  0,
  },
  'categories': {
    visualType:  'commerce-action',
    act:          1,
    paceRole:    'beat',
    weight:       85,
    minProducts:  0,
  },
  // Brands rail -- discovery layer, Act I
  'brands': {
    visualType:  'commerce-action',
    act:          1,
    paceRole:    'beat',
    weight:       83,
    minProducts:  0,
  },

  // -- Act II: Commerce urgency ------------------------------------------------
  // Promotions open Act III (Dec 2026) so Act II reads: best sellers, then
  // the brand banners — a visual break between product grids.
  'flash-deals': {
    visualType:  'commerce-action',
    act:          3,
    paceRole:    'climax',
    weight:       90,
    minProducts:  2,
  },
  // Large photo banners for sub-categories — editorial break after best sellers
  'brand-banners': {
    visualType:  'editorial',
    act:          2,
    paceRole:    'breath',
    weight:       60,
    minProducts:  0,
  },
  // Wide banners ('finder' / 'services') — act usually pinned in the config
  'wide-banner': {
    visualType:  'immersive',
    act:          4,
    paceRole:    'breath',
    weight:       66,
    minProducts:  0,
  },
  // Act III (was II): opens the discovery act, so it always separates the
  // best-sellers grid (Act II) from the new-arrivals grid (Act III).
  'trust-bar': {
    visualType:  'trust',
    act:          3,
    paceRole:    'breath',
    weight:       80,
    minProducts:  0,
  },

  // -- Act III: Discovery ------------------------------------------------------
  'editorial-break': {
    visualType:  'editorial',
    act:          3,
    paceRole:    'breath',
    weight:       55,
    minProducts:  0,
  },
  'collection-story': {
    visualType:  'editorial',
    act:          3,
    paceRole:    'breath',
    weight:       52,
    minProducts:  0,
  },
  'subcategory-cards': {
    visualType:  'commerce-action',
    act:          3,
    paceRole:    'beat',
    weight:       60,
    minProducts:  0,
  },

  // -- Act IV: Trust -----------------------------------------------------------
  // "Petits prix": banner + products — its own act, after trust (Act III)
  'price-block': {
    visualType:  'commerce-action',
    act:          4,
    paceRole:    'beat',
    weight:       70,
    minProducts:  2,
  },
  'social-proof': {
    visualType:  'trust',
    act:          4,
    paceRole:    'anchor',
    weight:       75,
    minProducts:  0,
  },
  'live-orders': {
    visualType:  'trust',
    act:          4,
    paceRole:    'beat',
    weight:       50,
    minProducts:  0,
  },
  'reviews': {
    visualType:  'trust',
    act:          4,
    paceRole:    'close',
    weight:       60,
    minProducts:  0,
  },
  // Act I (was IV): "Choisissez votre téléphone" is the main way into the
  // phone cases, four products out of five — right after the departments (85).
  'subcategories-strip': {
    visualType:  'commerce-action',
    act:          1,
    paceRole:    'beat',
    weight:       84,
    minProducts:  0,
  },

  // -- Act V: Premium curation -------------------------------------------------
  'featured-product': {
    visualType:  'immersive',
    act:          5,
    paceRole:    'climax',
    weight:       78,
    minProducts:  1,
  },
  'ecosystem': {
    visualType:  'immersive',
    act:          5,
    paceRole:    'climax',
    weight:       72,
    minProducts:  2,
  },
  'curated-collection': {
    visualType:  'product-grid',
    act:          5,
    paceRole:    'beat',
    weight:       65,
    minProducts:  3,
  },

  // -- Act VI: Closure ---------------------------------------------------------
  'stats': {
    visualType:  'utility',
    act:          6,
    paceRole:    'anchor',
    weight:       55,
    minProducts:  0,
  },
  'banners': {
    visualType:  'utility',
    act:          6,
    paceRole:    'beat',
    weight:       50,
    minProducts:  0,
  },
  'faq': {
    visualType:  'utility',
    act:          6,
    paceRole:    'close',
    weight:       45,
    minProducts:  0,
  },

  // -- Product grids -- act assigned dynamically ------------------------------
  'product-grid': {
    visualType:  'product-grid',
    act:          2,
    paceRole:    'beat',
    weight:       65,
    minProducts:  2,
  },
};

// -- Product-grid act overrides by source ------------------------------------
// best-sellers -> Act II (commerce authority)
// new-arrivals -> Act III (discovery)
// on-sale      -> Act II (urgency)
// featured     -> Act V  (curation)
// category/tag -> Act III (discovery)

export function getProductGridAct(source: ProductSource): Act {
  if (source === 'best-sellers') return 2;
  if (source === 'on-sale')      return 2;
  // Act V (Dec 2026): after "Petits prix" (Act IV), so two grids never touch
  if (source === 'new-arrivals') return 5;
  if (source === 'featured')     return 5;
  return 3;
}

// -- Lookup ------------------------------------------------------------------

export function getSectionWeight(section: HomepageSection): SectionWeight {
  const base = SECTION_WEIGHTS[section.type] ?? {
    visualType:  'utility' as VisualType,
    act:          6 as Act,
    paceRole:    'close' as PaceRole,
    weight:       30,
    minProducts:  0,
  };

  if (section.type === 'product-grid') {
    const src = section.source;
    return { ...base, act: getProductGridAct(src) };
  }

  // Services banner: a quiet editorial row that closes the page (before FAQ)
  if (section.type === 'wide-banner' && section.variant === 'services') {
    return { ...base, visualType: 'editorial', weight: 50, act: section.act ?? 6 };
  }

  // Config may pin a banner to an act (keeps banners spread across the page)
  if ((section.type === 'brand-banners' || section.type === 'wide-banner') && section.act) {
    return { ...base, act: section.act };
  }

  return base;
}
