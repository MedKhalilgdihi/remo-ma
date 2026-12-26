/**
 * lib/homepage/orchestrator.ts — Homepage Rendering Orchestration Engine
 * ─────────────────────────────────────────────────────────────────────────────
 * The single intelligence layer between the static config and the page render.
 *
 * Pipeline:
 *
 *  1. CLASSIFY     — Tag each section with visualType, act, paceRole, weight
 *  2. FILTER       — Suppress sections with insufficient product data
 *  3. SIGNAL       — Extract campaign signals from live product data
 *  4. BOOST        — Apply campaign boosts to section scores
 *  5. SORT         — Sort sections within each act by finalScore
 *  6. FLATTEN      — Merge acts back into a single ordered list
 *  7. RHYTHM       — Apply rhythm rules (no consecutive grids, etc.)
 *  8. REPORT       — Return the render plan with diagnostics
 *
 * The output HomepageRenderPlan is consumed by page.tsx to drive rendering.
 * SectionRenderer receives sections in the orchestrated order with no changes.
 *
 * Server-only: relies on product data available only at request time.
 */
import 'server-only';

import type { HomepageSection }      from '@/config/homepage.config';
import type { HomepageData }         from '@/lib/homepage.server';
import type {
  OrchestratedSection,
  SectionDataStatus,
  HomepageRenderPlan,
  Act,
} from './types';

import { getSectionWeight }              from './sectionWeights';
import { extractCampaignSignals, computeCampaignBoosts } from './campaignEngine';
import { enforceRhythm }                 from './rhythmEngine';

// ── Step 1: Data availability check ──────────────────────────────────────────

function checkDataStatus(
  section:  HomepageSection,
  data:     HomepageData,
): SectionDataStatus {
  // Sections that never need products
  const alwaysRenderable = new Set([
    'hero', 'trust-bar', 'social-proof', 'stats',
    'banners', 'faq', 'brand-statement', 'editorial-break',
    'collection-story', 'live-orders', 'wide-banner', 'offer',
  ]);

  if (alwaysRenderable.has(section.type)) {
    return { isRenderable: true, productCount: 0 };
  }

  if (section.type === 'categories') {
    return { isRenderable: data.categories.length > 0, productCount: data.categories.length };
  }

  if (section.type === 'subcategories-strip') {
    const subs = data.subcategoriesMap?.[section.categorySlug] ?? [];
    return { isRenderable: subs.length > 0, productCount: subs.length };
  }

  if (section.type === 'brand-banners') {
    // Needs two sub-categories (after the offset) that have product photos
    const subs = (data.subcategoriesMap?.[section.categorySlug] ?? [])
      .filter(c => (c.productCount ?? 0) > 0)
      .sort((a, b) => (b.productCount ?? 0) - (a.productCount ?? 0))
      .slice(section.offset ?? 0)
      .filter(c => (data.subcategoryProducts?.[c.slug] ?? []).length > 0);
    return { isRenderable: subs.length >= 2, productCount: subs.length };
  }

  if (section.type === 'reviews') {
    return { isRenderable: true, productCount: 0 };
  }

  // Product-dependent sections
  if ('source' in section && section.source) {
    const products = data.productsMap[section.source] ?? [];
    const { minProducts } = getSectionWeight(section);
    const count = products.filter(p => !!p.images[0]?.url).length;
    return { isRenderable: count >= minProducts, productCount: count };
  }

  if (section.type === 'flash-deals') {
    const products = data.productsMap['on-sale'] ?? [];
    return { isRenderable: products.length >= 2, productCount: products.length };
  }

  return { isRenderable: false, productCount: 0 };
}

// ── Step 2: Classify a single section ────────────────────────────────────────

function classifySection(
  section:    HomepageSection,
  data:       HomepageData,
): OrchestratedSection {
  const weight     = getSectionWeight(section);
  const dataStatus = checkDataStatus(section, data);

  return {
    section,
    visualType:    weight.visualType,
    act:           weight.act,
    paceRole:      weight.paceRole,
    baseWeight:    weight.weight,
    campaignBoost: 0,
    finalScore:    weight.weight,
    dataStatus,
  };
}

// ── Step 3: Sort within acts ──────────────────────────────────────────────────

function sortWithinActs(sections: OrchestratedSection[]): OrchestratedSection[] {
  // Group by act
  const acts = new Map<Act, OrchestratedSection[]>();
  for (const s of sections) {
    const group = acts.get(s.act) ?? [];
    group.push(s);
    acts.set(s.act, group);
  }

  // For each act: sort by finalScore descending, BUT preserve anchor at top
  const result: OrchestratedSection[] = [];
  const actOrder: Act[] = [1, 2, 3, 4, 5, 6];

  for (const act of actOrder) {
    const group = acts.get(act);
    if (!group) continue;

    const anchors = group.filter(s => s.paceRole === 'anchor');
    const others  = group.filter(s => s.paceRole !== 'anchor')
                         .sort((a, b) => b.finalScore - a.finalScore);

    result.push(...anchors, ...others);
  }

  return result;
}

// ── Step 4: Hero pinning ──────────────────────────────────────────────────────

function pinHeroFirst(sections: OrchestratedSection[]): OrchestratedSection[] {
  const heroIdx = sections.findIndex(s => s.section.type === 'hero');
  if (heroIdx <= 0) return sections;

  const result = [...sections];
  const [hero]  = result.splice(heroIdx, 1);
  return [hero, ...result];
}

// ── Main orchestrator ─────────────────────────────────────────────────────────

/**
 * Orchestrate the homepage section list into a strategic render plan.
 *
 * @param sections  - Raw sections from homepageSections config
 * @param data      - Fetched product + category data
 * @returns         HomepageRenderPlan ready for page.tsx
 */
export function orchestrateHomepage(
  sections: HomepageSection[],
  data:     HomepageData,
): HomepageRenderPlan {
  const suppressed:  string[] = [];
  const reordered:   string[] = [];

  // ── 1. Classify + filter disabled/empty ───────────────────────────────────
  const classified = sections
    .filter(s => s.enabled !== false)
    .map(s => classifySection(s, data));

  // ── 2. Suppress sections without enough data ──────────────────────────────
  const renderable = classified.filter(os => {
    if (!os.dataStatus.isRenderable) {
      suppressed.push(os.section.id);
      return false;
    }
    return true;
  });

  // ── 3. Extract campaign signals ────────────────────────────────────────────
  const campaignSignals = extractCampaignSignals(data.productsMap);

  // ── 4. Apply campaign boosts ───────────────────────────────────────────────
  const boosts = computeCampaignBoosts(renderable, campaignSignals);

  const boosted = renderable.map(os => {
    const boost = boosts.get(os.section.id) ?? 0;
    if (boost > 0) reordered.push(os.section.id);
    return {
      ...os,
      campaignBoost: boost,
      finalScore:    os.baseWeight + boost,
    };
  });

  // ── 5. Sort within acts ────────────────────────────────────────────────────
  const sorted = sortWithinActs(boosted);

  // ── 6. Pin hero to position 0 ─────────────────────────────────────────────
  const pinned = pinHeroFirst(sorted);

  // ── 7. Apply rhythm rules ──────────────────────────────────────────────────
  const { sections: rhythmChecked, violations } = enforceRhythm(pinned);

  // ── 8. Assemble report ────────────────────────────────────────────────────
  const rhythmReport = {
    inputCount:  classified.length,
    outputCount: rhythmChecked.length,
    suppressed,
    reordered,
    violations,
  };

  return {
    sections:        rhythmChecked,
    campaignSignals,
    rhythmReport,
  };
}
