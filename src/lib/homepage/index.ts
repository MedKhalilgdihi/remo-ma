/**
 * lib/homepage — Homepage Orchestration Engine (server-only)
 * ─────────────────────────────────────────────────────────────────────────────
 * Import from '@/lib/homepage' in Server Components and Route Handlers.
 * Never import in 'use client' files.
 */

export type {
  VisualType,
  Act,
  PaceRole,
  CampaignSignals,
  SectionDataStatus,
  OrchestratedSection,
  RhythmReport,
  HomepageRenderPlan,
} from './types';

export { orchestrateHomepage } from './orchestrator';
export { extractCampaignSignals, computeCampaignBoosts } from './campaignEngine';
export { enforceRhythm } from './rhythmEngine';
export { getSectionWeight } from './sectionWeights';
