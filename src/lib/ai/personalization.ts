/**
 * lib/ai/personalization.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Personalization engine for Remo.ma.
 *
 * Takes a product catalogue + user profile and returns a personalized ranking.
 * Runs entirely client-side — no API call, no latency, no privacy concerns.
 *
 * Algorithm:
 *  1. Base score from the Merchandising Brain (sales velocity, stock, recency)
 *  2. Category affinity boost (user has browsed this category)
 *  3. Recency penalty for already-viewed products (reduce repetition)
 *  4. Cart history penalty (don't re-show already-carted items)
 *  5. New-user fallback: use bestseller ranking when no signals exist
 */

'use client';

import type { Product } from '@/types';
import type { UserProfile } from './signals';

// ── Scoring ───────────────────────────────────────────────────────────────────

interface PersonalizedProduct {
  product: Product;
  score:   number;
  reason:  'affinity' | 'trending' | 'new' | 'default';
}

/**
 * Score and rank a product list based on the user's behavior profile.
 *
 * @param products    Raw list from the merchandising brain
 * @param profile     User profile from buildUserProfile()
 * @param context     Where this ranking is shown (affects weights)
 */
export function personalizeProducts(
  products: Product[],
  profile: UserProfile | null,
  context: 'homepage' | 'related' | 'search' | 'category' = 'homepage',
): PersonalizedProduct[] {
  // No profile = new user — return merchandising order as-is
  if (!profile || profile.engagementScore < 3) {
    return products.map((p, i) => ({
      product: p,
      score:   products.length - i,
      reason:  'default',
    }));
  }

  const scored = products.map((product, baseRank): PersonalizedProduct => {
    let score = products.length - baseRank; // base: reverse rank (higher = better)
    let reason: PersonalizedProduct['reason'] = 'default';

    // Category affinity boost
    const catIdx = profile.topCategories.indexOf(product.categoryId ?? '');
    if (catIdx >= 0) {
      const boost = Math.max(0, (5 - catIdx)) * 2; // rank 0 = +10, rank 4 = +2
      score += boost;
      reason = 'affinity';
    }

    // New product boost for engaged users
    if (product.isNew && profile.engagementScore > 20) {
      score += 3;
      if (reason === 'default') reason = 'new';
    }

    // Already viewed penalty (show diversity)
    if (profile.recentViews.includes(product.slug)) {
      score -= 4;
    }

    // Already in cart — skip entirely in related/homepage contexts
    if (context !== 'category' && profile.cartHistory.includes(product.slug)) {
      score -= 8;
    }

    return { product, score, reason };
  });

  return scored.sort((a, b) => b.score - a.score);
}

/**
 * Get a personalized "You might also like" rail for the PDP.
 * Prioritizes same-category products the user hasn't seen yet.
 */
export function getPersonalizedRelated(
  relatedProducts: Product[],
  profile: UserProfile | null,
  maxItems: number = 8,
): Product[] {
  const ranked = personalizeProducts(relatedProducts, profile, 'related');
  return ranked.slice(0, maxItems).map(r => r.product);
}

/**
 * Detect if the user is a returning engaged buyer (3+ sessions, cart activity).
 * Use to show personalized greeting or unlock premium sections.
 */
export function classifyUser(profile: UserProfile | null): 'new' | 'browsing' | 'buyer' | 'loyal' {
  if (!profile || profile.engagementScore < 3)  return 'new';
  if (profile.cartHistory.length === 0)          return 'browsing';
  if (profile.cartHistory.length < 3)            return 'buyer';
  return 'loyal';
}
