/**
 * lib/homepage/campaignEngine.ts — Dynamic campaign priority system
 * ─────────────────────────────────────────────────────────────────────────────
 * Reads live product data signals and computes:
 *  1. CampaignSignals  — what commerce events are happening right now
 *  2. Campaign boosts  — per-section-id score bonuses to inject urgency
 *
 * The campaign engine answers: "Given the current product catalogue,
 * which sections deserve MORE prominence today?"
 *
 * Current campaign triggers:
 *  - URGENT_DEALS    → many products at >20% discount → boost flash-deals
 *  - FRESH_ARRIVALS  → many new products → boost new-arrivals grids
 *  - SOCIAL_MOMENTUM → rich best-seller pool → boost ranked grids
 *  - SCARCITY        → low-stock heroes exist → boost featured-product
 *
 * Future extension points:
 *  - Time-of-day campaigns (morning commute vs evening browse)
 *  - Day-of-week campaigns (weekend deal mode)
 *  - Seasonal campaigns (Ramadan, Aïd, Back-to-school)
 *  - External campaign config injected from CMS
 */

import type { Product } from '@/types';
import type { CampaignSignals, OrchestratedSection } from './types';

// ── Campaign thresholds ───────────────────────────────────────────────────────

const THRESHOLDS = {
  URGENT_DEAL_PCT:    20,   // Discount % to qualify as "urgent"
  URGENT_DEAL_COUNT:  4,    // Min products to trigger URGENT_DEALS campaign
  FRESH_ARRIVAL_COUNT: 3,   // Min new products to trigger FRESH_ARRIVALS
  SOCIAL_POOL_SIZE:   8,    // Min best-sellers to trigger SOCIAL_MOMENTUM
  SCARCITY_STOCK:     5,    // Stock ≤ this triggers SCARCITY
  SCARCITY_COUNT:     2,    // Min scarce products to trigger campaign
} as const;

// ── Boost amounts ─────────────────────────────────────────────────────────────

const BOOST = {
  URGENT_DEALS_flash:     20,
  URGENT_DEALS_trust:     10,
  FRESH_ARRIVALS_grid:    15,
  SOCIAL_MOMENTUM_ranked: 12,
  SCARCITY_featured:      18,
} as const;

// ── Signal extraction ─────────────────────────────────────────────────────────

/**
 * Derive campaign signals from the current product data map.
 */
export function extractCampaignSignals(
  productsMap: Record<string, Product[]>,
): CampaignSignals {
  const allProducts = Object.values(productsMap).flat();
  const seen = new Set<string>();
  const unique: Product[] = [];
  for (const p of allProducts) {
    if (!seen.has(p.id)) { seen.add(p.id); unique.push(p); }
  }

  const onSale = unique.filter(p =>
    p.originalPrice && p.originalPrice > p.price
  );

  const dealCount = onSale.length;
  const maxDiscountPct = onSale.reduce((max, p) => {
    const pct = p.originalPrice
      ? Math.round((1 - p.price / p.originalPrice) * 100)
      : 0;
    return Math.max(max, pct);
  }, 0);

  const urgentDeals = onSale.filter(p => {
    const pct = p.originalPrice
      ? (1 - p.price / p.originalPrice) * 100
      : 0;
    return pct >= THRESHOLDS.URGENT_DEAL_PCT;
  });

  const newArrivals   = unique.filter(p => p.isNew);
  const bestSellers   = productsMap['best-sellers'] ?? [];
  const scarceItems   = unique.filter(p => p.stock > 0 && p.stock <= THRESHOLDS.SCARCITY_STOCK);

  return {
    dealCount,
    maxDiscountPct,
    hasUrgentDeals:    urgentDeals.length  >= THRESHOLDS.URGENT_DEAL_COUNT,
    hasFreshArrivals:  newArrivals.length  >= THRESHOLDS.FRESH_ARRIVAL_COUNT,
    hasSocialMomentum: bestSellers.length  >= THRESHOLDS.SOCIAL_POOL_SIZE,
    hasScarcity:       scarceItems.length  >= THRESHOLDS.SCARCITY_COUNT,
  };
}

// ── Boost computation ─────────────────────────────────────────────────────────

/**
 * Compute campaign boost for each section ID.
 * Returns a map of sectionId → boost amount.
 */
export function computeCampaignBoosts(
  sections:  OrchestratedSection[],
  signals:   CampaignSignals,
): Map<string, number> {
  const boosts = new Map<string, number>();

  for (const os of sections) {
    let boost = 0;
    const type = os.section.type;
    const id   = os.section.id;

    // URGENT_DEALS campaign
    if (signals.hasUrgentDeals) {
      if (type === 'flash-deals')                  boost += BOOST.URGENT_DEALS_flash;
      if (type === 'trust-bar')                    boost += BOOST.URGENT_DEALS_trust;
    }

    // FRESH_ARRIVALS campaign
    if (signals.hasFreshArrivals) {
      if (
        type === 'product-grid' &&
        'source' in os.section &&
        os.section.source === 'new-arrivals'
      ) {
        boost += BOOST.FRESH_ARRIVALS_grid;
      }
    }

    // SOCIAL_MOMENTUM campaign
    if (signals.hasSocialMomentum) {
      if (
        type === 'product-grid' &&
        'layoutVariant' in os.section &&
        os.section.layoutVariant === 'ranked-grid'
      ) {
        boost += BOOST.SOCIAL_MOMENTUM_ranked;
      }
    }

    // SCARCITY campaign
    if (signals.hasScarcity) {
      if (type === 'featured-product') boost += BOOST.SCARCITY_featured;
    }

    if (boost > 0) boosts.set(id, boost);
  }

  return boosts;
}
