/**
 * hooks/usePersonalization.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * React hook that hydrates the user profile from localStorage and exposes
 * personalization utilities to client components.
 *
 * Designed for zero-flicker: returns null on server, profile on client.
 * Components that depend on this must handle the null state gracefully
 * (show the default merchandising ranking until profile is ready).
 *
 * Usage:
 *   const { profile, record, userType } = usePersonalization();
 *
 *   // Track a product view
 *   useEffect(() => { record('view', product.slug); }, [product.slug]);
 *
 *   // Personalize a list
 *   const sorted = personalizeProducts(products, profile);
 */

'use client';

import { useReducer, useEffect, useCallback } from 'react';
import {
  buildUserProfile,
  recordSignal,
  type UserProfile,
  type SignalType,
} from '@/lib/ai/signals';
import { classifyUser } from '@/lib/ai/personalization';

export type UserType = 'new' | 'browsing' | 'buyer' | 'loyal';

interface UsePersonalizationResult {
  /** Null until client hydration is complete */
  profile:   UserProfile | null;
  /** Record a behavioral signal */
  record:    (type: SignalType, entityId: string, entityType?: 'product' | 'category' | 'query') => void;
  /** Classification of this user */
  userType:  UserType;
  /** True after hydration */
  ready:     boolean;
}

// ── Reducer — single dispatch atomically sets profile + ready ─────────────────

type PersonalizationState = { profile: UserProfile | null; ready: boolean };
type PersonalizationAction =
  | { type: 'HYDRATE'; profile: UserProfile }
  | { type: 'REFRESH'; profile: UserProfile };

function personalizationReducer(
  state: PersonalizationState,
  action: PersonalizationAction,
): PersonalizationState {
  switch (action.type) {
    case 'HYDRATE': return { profile: action.profile, ready: true };
    case 'REFRESH': return { ...state, profile: action.profile };
    default:        return state;
  }
}

export function usePersonalization(): UsePersonalizationResult {
  const [{ profile, ready }, dispatch] = useReducer(
    personalizationReducer,
    { profile: null, ready: false },
  );

  // Single dispatch on mount — avoids SSR mismatch and cascading renders.
  // Two separate setStates (setProfile + setReady) would violate
  // react-hooks/set-state-in-effect; single dispatch is the React 19 fix.
  useEffect(() => {
    dispatch({ type: 'HYDRATE', profile: buildUserProfile() });
  }, []);

  // Wrap recordSignal to also refresh the profile in state
  const record = useCallback((
    type: SignalType,
    entityId: string,
    entityType: 'product' | 'category' | 'query' = 'product',
  ) => {
    recordSignal(type, entityId, entityType);
    // Debounce profile rebuild — only update state on meaningful signals
    if (type === 'cart_add' || type === 'purchase' || type === 'dwell') {
      dispatch({ type: 'REFRESH', profile: buildUserProfile() });
    }
  }, []);

  return {
    profile,
    record,
    userType: classifyUser(profile),
    ready,
  };
}

// Dwell tracking hook

/**
 * useProductDwell -- tracks if a user has dwelled on a product for 15+ seconds.
 * Records a 'dwell' signal automatically when the threshold is met.
 *
 * Usage (in ProductInfo or ProductPage):
 *   useProductDwell(product.slug);
 */
export function useProductDwell(productSlug: string, thresholdMs = 15_000): void {
  useEffect(() => {
    const timer = setTimeout(() => {
      recordSignal('dwell', productSlug, 'product');
    }, thresholdMs);
    return () => clearTimeout(timer);
  }, [productSlug, thresholdMs]);
}
