/**
 * components/mobile — Mobile-specific commerce components
 * ─────────────────────────────────────────────────────────────────────────────
 * All components are mobile-only (md:hidden) unless otherwise noted.
 * Import individually for best tree-shaking.
 */

export { default as MobileQuickBuy }   from './MobileQuickBuy';
export { default as MobileTrustStrip } from './MobileTrustStrip';
export { default as SwipeProductRail } from './SwipeProductRail';

export type { MobileQuickBuyProps } from './MobileQuickBuy';
