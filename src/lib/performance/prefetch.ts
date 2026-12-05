/**
 * lib/performance/prefetch.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Intelligent prefetch helpers for Remo.ma.
 *
 * Strategy:
 *  1. Product links — prefetch on hover (desktop) or scroll-into-view (mobile)
 *  2. Cart/Checkout — prefetch on cart item add (high purchase intent)
 *  3. Category links — prefetch on category rail visibility
 *
 * All prefetch calls are fire-and-forget with a 150ms hover intent delay
 * to avoid prefetching every card the cursor passes over.
 */

'use client';

import { useRouter }    from 'next/navigation';
import { useCallback, useRef } from 'react';
import { useLocale }    from 'next-intl';

// ── Hook: prefetch product on hover ──────────────────────────────────────────

/**
 * Returns handlers for a product card that prefetch the PDP on hover.
 * 150ms delay prevents prefetching every card the cursor passes through.
 *
 * Usage:
 *   const { onMouseEnter, onMouseLeave } = useProductPrefetch(product.slug);
 *   <div onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
 */
export function useProductPrefetch(slug: string) {
  const router  = useRouter();
  const locale  = useLocale();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prefetched = useRef(false);

  const onMouseEnter = useCallback(() => {
    if (prefetched.current) return;
    timerRef.current = setTimeout(() => {
      router.prefetch(`/${locale}/product/${slug}`);
      prefetched.current = true;
    }, 150);
  }, [router, locale, slug]);

  const onMouseLeave = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  return { onMouseEnter, onMouseLeave };
}

// ── Hook: prefetch checkout after cart action ─────────────────────────────────

/**
 * Call warmCheckout() immediately after a successful add-to-cart.
 * The user has signalled high purchase intent — preload checkout now.
 *
 * Usage:
 *   const { warmCheckout } = useCheckoutPrefetch();
 *   // ... after addItem()
 *   warmCheckout();
 */
export function useCheckoutPrefetch() {
  const router  = useRouter();
  const locale  = useLocale();
  const warmed  = useRef(false);

  const warmCheckout = useCallback(() => {
    if (warmed.current) return;
    warmed.current = true;
    // Prefetch both cart and checkout in sequence (cart is the gateway)
    router.prefetch(`/${locale}/cart`);
    setTimeout(() => {
      router.prefetch(`/${locale}/checkout`);
    }, 500);
  }, [router, locale]);

  return { warmCheckout };
}

// ── Utility: prefetch a category on rail scroll ───────────────────────────────

/**
 * One-shot prefetch for a category URL.
 * Call this from an IntersectionObserver when a category card enters the viewport.
 */
export function prefetchCategory(router: ReturnType<typeof useRouter>, locale: string, slug: string) {
  router.prefetch(`/${locale}/category/${slug}`);
}

// ── Link rel=prefetch injection ───────────────────────────────────────────────

/**
 * Returns a link rel="prefetch" href for embedding in <head> via generateMetadata.
 * Use for pages with near-certain next navigation (e.g. deal page -> product page).
 */
export function getPrefetchHref(locale: string, path: string): string {
  return `/${locale}${path}`;
}
