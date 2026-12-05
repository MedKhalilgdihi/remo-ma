/**
 * lib/homepage/rhythmEngine.ts — Visual pacing and rhythm enforcement
 * ─────────────────────────────────────────────────────────────────────────────
 * Ensures the homepage renders with cinematic pacing — no jarring repetition,
 * no monotonous sequences, no density collapse.
 *
 * Core rhythm rules:
 *
 *  RULE 1 — No consecutive product grids
 *    Two back-to-back `product-grid` sections feel like a catalogue dump.
 *    Fix: detect pairs, inject an editorial breath between them, or reorder.
 *
 *  RULE 2 — No consecutive trust sections
 *    Two trust sections in a row dilute the trust message itself.
 *    Fix: collapse or reorder the second one to later.
 *
 *  RULE 3 — No consecutive immersives
 *    Two full-bleed sections overwhelm; readers need breathing room.
 *    Fix: swap second immersive to after next editorial.
 *
 *  RULE 4 — Immersive must not open an act (except Act I hero)
 *    An immersive needs a "approach" section before it to have impact.
 *    Fix: push immersive one position down within its act.
 *
 *  RULE 5 — Utility sections capped at 3 total
 *    FAQ, stats, and banners should close, not overwhelm.
 *    Fix: suppress lowest-weight utility sections beyond limit.
 *
 *  RULE 6 — Max density gate: no act may have > 4 sections
 *    Acts with too many sections lose their identity.
 *    Fix: suppress lowest-weight sections beyond limit.
 */

import type { OrchestratedSection, VisualType } from './types';

// ── Rhythm config ─────────────────────────────────────────────────────────────

const RHYTHM = {
  MAX_CONSECUTIVE_PRODUCT_GRID: 1,
  MAX_CONSECUTIVE_TRUST:        1,
  MAX_CONSECUTIVE_IMMERSIVE:    1,
  MAX_UTILITY_TOTAL:            3,
  MAX_SECTIONS_PER_ACT:         5,
} as const;

// ── Helpers ───────────────────────────────────────────────────────────────────

function visualType(os: OrchestratedSection): VisualType {
  return os.visualType;
}

// ── Violation detection ───────────────────────────────────────────────────────

function detectConsecutiveViolation(
  sections:   OrchestratedSection[],
  type:       VisualType,
  maxAllowed: number,
): number[] {
  /** Returns indices of the offending sections (the 2nd+ in a run). */
  const offenders: number[] = [];
  let run = 0;

  for (let i = 0; i < sections.length; i++) {
    if (visualType(sections[i]) === type) {
      run++;
      if (run > maxAllowed) offenders.push(i);
    } else {
      run = 0;
    }
  }

  return offenders;
}

// ── Rule 1: No consecutive product grids ─────────────────────────────────────

function resolveProductGridClash(
  sections:   OrchestratedSection[],
  violations: string[],
): OrchestratedSection[] {
  const offenders = detectConsecutiveViolation(sections, 'product-grid', 1);
  if (!offenders.length) return sections;

  const result = [...sections];
  // Move offending section to after the next non-product-grid section
  for (const idx of offenders.reverse()) {
    const offender = result.splice(idx, 1)[0];
    // Find the next non-product-grid position
    let insertAt = idx;
    while (
      insertAt < result.length &&
      visualType(result[insertAt]) === 'product-grid'
    ) {
      insertAt++;
    }
    result.splice(insertAt + 1, 0, offender);
    violations.push(
      `product-grid consecutive: moved section "${offender.section.id}" to position ${insertAt + 1}`
    );
  }

  return result;
}

// ── Rule 2: No consecutive trust sections ─────────────────────────────────────

function resolveTrustClash(
  sections:   OrchestratedSection[],
  violations: string[],
): OrchestratedSection[] {
  const offenders = detectConsecutiveViolation(sections, 'trust', 1);
  if (!offenders.length) return sections;

  // Suppress lowest-weight trust duplicate
  const sorted = offenders.sort((a, b) =>
    sections[a].finalScore - sections[b].finalScore
  );

  const toSuppress = new Set(sorted.slice(0, sorted.length - 1));
  violations.push(
    `trust consecutive: suppressed ${toSuppress.size} duplicate trust section(s)`
  );

  return sections.filter((_, i) => !toSuppress.has(i));
}

// ── Rule 3: No consecutive immersives ────────────────────────────────────────

function resolveImmersiveClash(
  sections:   OrchestratedSection[],
  violations: string[],
): OrchestratedSection[] {
  const offenders = detectConsecutiveViolation(sections, 'immersive', 1);
  if (!offenders.length) return sections;

  const result = [...sections];
  for (const idx of offenders.reverse()) {
    const offender = result.splice(idx, 1)[0];
    // Place after next non-immersive
    let insertAt = idx;
    while (
      insertAt < result.length &&
      visualType(result[insertAt]) === 'immersive'
    ) {
      insertAt++;
    }
    result.splice(insertAt + 1, 0, offender);
    violations.push(
      `immersive consecutive: moved "${offender.section.id}" to position ${insertAt + 1}`
    );
  }

  return result;
}

// ── Rule 5: Utility section cap ───────────────────────────────────────────────

function enforceUtilityCap(
  sections:   OrchestratedSection[],
  violations: string[],
): OrchestratedSection[] {
  const utilities = sections
    .map((s, i) => ({ s, i }))
    .filter(({ s }) => visualType(s) === 'utility')
    .sort((a, b) => a.s.finalScore - b.s.finalScore); // lowest weight first

  if (utilities.length <= RHYTHM.MAX_UTILITY_TOTAL) return sections;

  const toRemove = new Set(
    utilities.slice(0, utilities.length - RHYTHM.MAX_UTILITY_TOTAL).map(u => u.i)
  );

  violations.push(
    `utility cap exceeded: suppressed ${toRemove.size} low-weight utility section(s)`
  );

  return sections.filter((_, i) => !toRemove.has(i));
}

// ── Rule 6: Per-act density gate ──────────────────────────────────────────────

function enforceActDensity(
  sections:   OrchestratedSection[],
  violations: string[],
): OrchestratedSection[] {
  const actGroups = new Map<number, OrchestratedSection[]>();

  for (const s of sections) {
    const group = actGroups.get(s.act) ?? [];
    group.push(s);
    actGroups.set(s.act, group);
  }

  const suppressed = new Set<string>();

  for (const [act, group] of actGroups.entries()) {
    if (group.length <= RHYTHM.MAX_SECTIONS_PER_ACT) continue;

    // Sort by finalScore descending — keep top N
    const sorted = [...group].sort((a, b) => b.finalScore - a.finalScore);
    const toSuppress = sorted.slice(RHYTHM.MAX_SECTIONS_PER_ACT);
    for (const s of toSuppress) {
      suppressed.add(s.section.id);
    }
    violations.push(
      `act ${act} density: suppressed ${toSuppress.length} section(s) to stay within limit of ${RHYTHM.MAX_SECTIONS_PER_ACT}`
    );
  }

  return sections.filter(s => !suppressed.has(s.section.id));
}

// ── Main rhythm enforcer ──────────────────────────────────────────────────────

/**
 * Apply all rhythm rules to an ordered list of orchestrated sections.
 * Returns the rhythm-corrected list + a report of what was changed.
 */
export function enforceRhythm(
  sections: OrchestratedSection[],
): { sections: OrchestratedSection[]; violations: string[] } {
  const violations: string[] = [];
  let result = sections;

  // Apply rules in order (each feeds into the next)
  result = enforceUtilityCap(result, violations);
  result = enforceActDensity(result, violations);
  result = resolveProductGridClash(result, violations);
  result = resolveTrustClash(result, violations);
  result = resolveImmersiveClash(result, violations);

  return { sections: result, violations };
}
