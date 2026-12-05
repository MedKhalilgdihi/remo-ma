/**
 * lib/mobile/config.ts — Remo.ma Mobile Commerce Configuration
 * ─────────────────────────────────────────────────────────────────────────────
 * Single source of truth for mobile UX constraints.
 *
 * Android-first Moroccan e-commerce behavior:
 *  - Most users on Android mid-range phones (360–390px width)
 *  - Right-thumb dominant usage (bottom-right CTA quadrant is prime)
 *  - Low patience for slow transitions (< 250 ms feel instant)
 *  - COD preference — trust is critical
 *  - French UI preferred over Arabic for most active buyers
 */

// ── Viewport thresholds ───────────────────────────────────────────────────────

export const MOBILE_BREAKPOINTS = {
  /** Below this = phone, above = tablet */
  TABLET:  768,
  /** Below this = small phone (Galaxy A series, older Samsungs) */
  SMALL:   375,
  /** Below this = very small (rare but exists in Morocco) */
  TINY:    360,
} as const;

// ── Touch target minimums (WCAG 2.5.8 + Material guidance) ───────────────────

export const TOUCH_TARGETS = {
  /** Minimum touch target size in px (Google recommended: 48px) */
  MIN_SIZE:    48,
  /** Comfortable touch target for primary CTAs */
  PRIMARY_CTA: 54,
  /** Pill/chip targets (secondary actions) */
  CHIP:        36,
  /** Icon-only buttons */
  ICON:        40,
  /** Bottom nav tab height */
  NAV_TAB:     58,
} as const;

// ── Thumb ergonomics — Natural reach zones on a ~390px phone ─────────────────
//
// Based on Steven Hoober research + Moroccan Android usage patterns.
//
//   ┌─────────────────────────┐  0px  (top)
//   │   Stretch zone (avoid)  │
//   │   ~0–220px from top     │
//   ├─────────────────────────┤  220px
//   │   Natural zone          │
//   │   ~220–440px from top   │  ← Right-thumb comfortable reach
//   ├─────────────────────────┤  440px
//   │   Prime zone            │
//   │   ~440–580px from top   │  ← Bottom-right: highest conversion
//   ├─────────────────────────┤  580px
//   │   Nav bar               │  ← MobileBottomNav lives here
//   └─────────────────────────┘
//
// Horizontal: right-hand thumb naturally rests at ~75% from left edge
//

export const THUMB_ZONES = {
  /** Primary CTA should live here (bottom-right on LTR, bottom-left on RTL) */
  PRIME_QUADRANT: 'bottom-right',
  /** Avoid placing critical actions above this viewport % */
  AVOID_TOP_PCT: 35,
  /** Right-hand comfortable horizontal reach from right edge */
  RIGHT_REACH_PX: 140,
} as const;

// ── Animation durations — optimized for perceived speed on mid-range Android ──

export const MOBILE_DURATIONS = {
  /** Instant feedback (tap ripple, state change) */
  INSTANT:    100,
  /** Quick transitions (modal slide, sheet open) */
  FAST:       200,
  /** Standard transitions */
  STANDARD:   300,
  /** Slow/deliberate (hero entrance, page load) */
  DELIBERATE: 450,
} as const;

// ── Bottom sheet config ───────────────────────────────────────────────────────

export const BOTTOM_SHEET = {
  /** Border radius of the sheet top corners */
  RADIUS:           20,
  /** Handle bar dimensions */
  HANDLE_W:         36,
  HANDLE_H:         4,
  /** Minimum drag distance to dismiss (px) */
  DISMISS_THRESHOLD: 80,
  /** Backdrop opacity when sheet is open */
  BACKDROP_OPACITY:  0.45,
  /** Max height as % of viewport */
  MAX_HEIGHT_VH:     90,
} as const;

// ── Moroccan commerce specifics ───────────────────────────────────────────────

export const MOROCCO_COMMERCE = {
  /** COD is the dominant payment method — always surface it first */
  PREFERRED_PAYMENT: 'cod',
  /** Primary trust concern: is the product real / will it arrive? */
  TRUST_PRIORITY: ['cod-available', 'returns', 'delivery-time', 'secure-payment'] as const,
  /** Average mobile connection speed in Morocco (Mbps) — image budget constraint */
  AVG_MOBILE_MBPS:  15,
  /** Image quality target for mobile (affects placeholder strategy) */
  IMAGE_QUALITY:    75,
  /** Max product images to preload on PDP mobile */
  MAX_PRELOAD_IMGS:  2,
} as const;

// ── Swipe gesture config ──────────────────────────────────────────────────────

export const SWIPE_CONFIG = {
  /** Min horizontal movement to register as intentional swipe (px) */
  MIN_SWIPE_DISTANCE:  40,
  /** Max vertical drift allowed during a horizontal swipe (px) */
  MAX_VERTICAL_DRIFT:  20,
  /** Velocity threshold to trigger snap-next (px/ms) */
  VELOCITY_THRESHOLD:  0.3,
} as const;
