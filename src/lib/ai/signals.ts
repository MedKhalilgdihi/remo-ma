/**
 * lib/ai/signals.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Behavioral signal collection for Remo.ma AI commerce layer.
 *
 * This module captures anonymous purchase-intent signals client-side,
 * persists them in localStorage (no PII, no cookies), and exposes them
 * to the personalization engine.
 *
 * Signal taxonomy:
 *  VIEW      — user viewed a product detail page
 *  DWELL     — user spent >15s on a product (strong intent)
 *  CATEGORY  — user browsed a category
 *  SEARCH    — user ran a search query
 *  CART_ADD  — user added to cart (highest-weight intent signal)
 *  CART_DROP — user removed from cart
 *  WISHLIST  — user wishlisted a product
 *  PURCHASE  — user completed a purchase (strongest signal)
 *
 * Privacy: all data is device-local. No data is sent to any server.
 * Signals are stored as anonymous product/category IDs + timestamps only.
 */

'use client';

// ── Types ─────────────────────────────────────────────────────────────────────

export type SignalType =
  | 'view'
  | 'dwell'
  | 'category'
  | 'search'
  | 'cart_add'
  | 'cart_drop'
  | 'wishlist'
  | 'purchase';

export interface BehaviorSignal {
  type:        SignalType;
  /** Product slug, category slug, or search query */
  entityId:    string;
  entityType:  'product' | 'category' | 'query';
  timestamp:   number;
  /** Weight: higher = stronger purchase intent (1-10) */
  weight:      number;
}

export interface UserProfile {
  /** Category slugs ranked by affinity (most preferred first) */
  topCategories:  string[];
  /** Product slugs recently viewed */
  recentViews:    string[];
  /** Product slugs added to cart (ever) */
  cartHistory:    string[];
  /** Total interaction count (engagement proxy) */
  engagementScore: number;
  /** Timestamp of last interaction */
  lastActive:      number;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const STORAGE_KEY  = 'remo_signals';
const MAX_SIGNALS  = 200; // keep last N signals
const SIGNAL_WEIGHTS: Record<SignalType, number> = {
  view:      1,
  dwell:     3,
  category:  1,
  search:    2,
  cart_add:  7,
  cart_drop: -2,
  wishlist:  4,
  purchase:  10,
};

// ── Storage helpers ───────────────────────────────────────────────────────────

function readSignals(): BehaviorSignal[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as BehaviorSignal[]) : [];
  } catch {
    return [];
  }
}

function writeSignals(signals: BehaviorSignal[]): void {
  try {
    // Keep only the most recent MAX_SIGNALS
    const trimmed = signals.slice(-MAX_SIGNALS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Storage quota exceeded — silently ignore
  }
}

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Record a behavioral signal.
 * Fire-and-forget — never throws.
 */
export function recordSignal(
  type: SignalType,
  entityId: string,
  entityType: BehaviorSignal['entityType'] = 'product',
): void {
  try {
    const signal: BehaviorSignal = {
      type,
      entityId,
      entityType,
      timestamp: Date.now(),
      weight: SIGNAL_WEIGHTS[type] ?? 1,
    };
    const signals = readSignals();
    signals.push(signal);
    writeSignals(signals);
  } catch {
    // Never throw from signal tracking
  }
}

/**
 * Build a lightweight user profile from all collected signals.
 * Used by the personalization engine to rank recommendations.
 */
export function buildUserProfile(): UserProfile {
  const signals = readSignals();
  const now     = Date.now();
  const DECAY   = 7 * 24 * 60 * 60 * 1000; // 7 days

  // Score each entity with recency decay
  const categoryScores: Record<string, number> = {};
  const recentViews:    string[] = [];
  const cartHistory:    string[] = [];
  let   engagement      = 0;
  let   lastActive      = 0;

  for (const s of signals) {
    const age    = now - s.timestamp;
    const decay  = Math.max(0, 1 - age / DECAY);
    const score  = s.weight * decay;

    engagement += Math.abs(s.weight);
    if (s.timestamp > lastActive) lastActive = s.timestamp;

    if (s.entityType === 'category') {
      categoryScores[s.entityId] = (categoryScores[s.entityId] ?? 0) + score;
    }
    if (s.entityType === 'product' && s.type === 'view') {
      if (!recentViews.includes(s.entityId)) recentViews.unshift(s.entityId);
    }
    if (s.type === 'cart_add') {
      if (!cartHistory.includes(s.entityId)) cartHistory.push(s.entityId);
    }
  }

  const topCategories = Object.entries(categoryScores)
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id)
    .slice(0, 5);

  return {
    topCategories,
    recentViews:    recentViews.slice(0, 20),
    cartHistory:    cartHistory.slice(0, 30),
    engagementScore: Math.min(100, engagement),
    lastActive,
  };
}

/**
 * Clear all signals (useful for testing or user privacy requests).
 */
export function clearSignals(): void {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
}
