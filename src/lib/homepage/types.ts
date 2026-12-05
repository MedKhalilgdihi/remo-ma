/**
 * lib/homepage/types.ts — Homepage Orchestration Engine Types
 * ─────────────────────────────────────────────────────────────────────────────
 * Defines the full type system for the orchestration layer that transforms
 * the static section config into a cinematic, paced, weighted render plan.
 */

import type { HomepageSection } from '@/config/homepage.config';

// ── Visual taxonomy ───────────────────────────────────────────────────────────

/**
 * Visual "weight class" of a section.
 * Used by the rhythm engine to prevent visual monotony.
 *
 *  immersive       — full-bleed visual impact (hero, ecosystem, featured)
 *  product-grid    — commerce listing (rail, ranked, spotlight)
 *  editorial       — story/text content (brand-statement, editorial-break)
 *  trust           — social proof (trust-bar, reviews, social-proof)
 *  commerce-action — deal/urgency action (flash-deals, categories)
 *  utility         — functional (stats, faq, banners)
 */
export type VisualType =
  | 'immersive'
  | 'product-grid'
  | 'editorial'
  | 'trust'
  | 'commerce-action'
  | 'utility';

// ── Cinematic act system ──────────────────────────────────────────────────────

/**
 * Six-act cinematic arc — mirrors premium retail storytelling.
 *
 *  1 — Entry:      Brand arrival, universe display, category discovery
 *  2 — Commerce:   Urgency, deals, social proof via rankings
 *  3 — Discovery:  Story, new arrivals, editorial depth
 *  4 — Trust:      Human voices, social proof, reassurance
 *  5 — Curation:   Editorial picks, ecosystem, prestige
 *  6 — Closure:    Stats, promo, FAQ, final conversion
 */
export type Act = 1 | 2 | 3 | 4 | 5 | 6;

// ── Pace roles ────────────────────────────────────────────────────────────────

/**
 * Emotional role of a section within its act.
 *
 *  anchor    — defines the act's identity; must appear (hero, best-sellers)
 *  climax    — emotional peak of the act (featured-product, ecosystem)
 *  beat      — commerce pulse — drives conversion (flash-deals, product grids)
 *  breath    — editorial pause — resets attention (editorial-break, brand-statement)
 *  close     — act or page closure (stats, faq, banners)
 */
export type PaceRole = 'anchor' | 'climax' | 'beat' | 'breath' | 'close';

// ── Campaign signals ──────────────────────────────────────────────────────────

/**
 * Commerce signals extracted from live product data.
 * Used by the campaign engine to dynamically boost section priority.
 */
export interface CampaignSignals {
  /** Number of available on-sale products */
  dealCount:        number;
  /** Maximum discount percentage available */
  maxDiscountPct:   number;
  /** True if strong urgency deals exist (>20% discount, >4 products) */
  hasUrgentDeals:   boolean;
  /** True if fresh new arrivals exist (>3 products isNew=true) */
  hasFreshArrivals: boolean;
  /** True if best-seller pool is rich (>8 products) */
  hasSocialMomentum: boolean;
  /** True if any products have stock ≤ 5 */
  hasScarcity:      boolean;
}

// ── Section density metadata ──────────────────────────────────────────────────

/**
 * Data availability snapshot for a section.
 * Sections with insufficient data are suppressed before rhythm logic runs.
 */
export interface SectionDataStatus {
  /** Whether the section has enough data to render meaningfully */
  isRenderable:  boolean;
  /** Number of products available (0 for non-product sections) */
  productCount:  number;
}

// ── Orchestrated section ──────────────────────────────────────────────────────

/**
 * A section augmented with orchestration metadata.
 * This is what the page renderer receives — not the raw config.
 */
export interface OrchestratedSection {
  /** Original config section */
  section:        HomepageSection;

  /** Visual weight class for rhythm detection */
  visualType:     VisualType;

  /** Cinematic act (1–6) */
  act:            Act;

  /** Emotional role within the act */
  paceRole:       PaceRole;

  /** Base importance weight (0–100) from sectionWeights config */
  baseWeight:     number;

  /** Campaign boost added dynamically (0–30) */
  campaignBoost:  number;

  /** Final combined score used for intra-act sorting */
  finalScore:     number;

  /** Data status at render time */
  dataStatus:     SectionDataStatus;
}

// ── Rhythm report ─────────────────────────────────────────────────────────────

/**
 * Diagnostic output from the rhythm engine.
 * Useful for development and future analytics integration.
 */
export interface RhythmReport {
  /** Original section count (from config, minus disabled) */
  inputCount:     number;
  /** Rendered section count after orchestration */
  outputCount:    number;
  /** Section IDs that were suppressed (insufficient data) */
  suppressed:     string[];
  /** Section IDs that were reordered by campaign boosts */
  reordered:      string[];
  /** Rhythm violations detected and resolved */
  violations:     string[];
}

// ── Full render plan ──────────────────────────────────────────────────────────

/**
 * The complete orchestration output consumed by page.tsx.
 */
export interface HomepageRenderPlan {
  sections:        OrchestratedSection[];
  campaignSignals: CampaignSignals;
  rhythmReport:    RhythmReport;
}
