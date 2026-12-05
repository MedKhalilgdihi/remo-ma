/**
 * lib/ai — Remo.ma AI Commerce Layer
 * ─────────────────────────────────────────────────────────────────────────────
 * Client-side personalization and behavioral signal infrastructure.
 * All computation is local — no API calls, no user data leaves the device.
 *
 * Signal collection:
 *   import { recordSignal } from '@/lib/ai/signals';
 *   recordSignal('view', product.slug);
 *   recordSignal('cart_add', product.slug);
 *   recordSignal('category', category.slug, 'category');
 *
 * Personalization:
 *   import { personalizeProducts } from '@/lib/ai/personalization';
 *   const ranked = personalizeProducts(products, profile, 'homepage');
 *
 * React hooks:
 *   import { usePersonalization, useProductDwell } from '@/hooks/usePersonalization';
 */

export {
  recordSignal,
  buildUserProfile,
  clearSignals,
  type SignalType,
  type BehaviorSignal,
  type UserProfile,
} from './signals';

export {
  personalizeProducts,
  getPersonalizedRelated,
  classifyUser,
} from './personalization';
