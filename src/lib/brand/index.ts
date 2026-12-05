/**
 * lib/brand — Remo.ma Brand System
 * ─────────────────────────────────────────────────────────────────────────────
 * Import from '@/lib/brand' for all brand voice, copy and tone.
 *
 * Quick usage:
 *   import { BRAND, voice, CTA, TRUST, COPY } from '@/lib/brand';
 *   const label = voice(CTA.addToCart, locale);
 */

export {
  BRAND,
  CTA,
  TRUST,
  COPY,
  voice,
} from './voice';

export type {
  BilingualString,
  BrandContext,
} from './voice';
