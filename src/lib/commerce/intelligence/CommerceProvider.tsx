/**
 * CommerceProvider.tsx — Commerce Intelligence Bootstrap
 * ─────────────────────────────────────────────────────────────────────────────
 * Client component that seeds server-computed data (trending IDs) into the
 * Zustand intelligence store on mount.
 *
 * Usage (in a Server Component layout/page):
 *
 *   import { computeTrendingIds } from '@/lib/commerce/graph/trending.server';
 *   import CommerceProvider from '@/lib/commerce/intelligence/CommerceProvider';
 *
 *   const trending = computeTrendingIds(products);
 *   return (
 *     <CommerceProvider trending={trending}>
 *       {children}
 *     </CommerceProvider>
 *   );
 *
 * Architecture notes:
 *  - This component is 'use client' so it can call hooks
 *  - trending[] comes from the server as a plain prop (RSC→Client boundary)
 *  - seedTrending() is idempotent — safe to call on every mount
 *  - The store persists to sessionStorage; this only refreshes the trending slice
 */
'use client';

import { useEffect } from 'react';
import { useIntelligenceStore } from './store';

// ── Types ─────────────────────────────────────────────────────────────────────

interface CommerceProviderProps {
  /** Server-computed trending product IDs — seeded into the intelligence store */
  trending?: string[];
  children:  React.ReactNode;
}

// ── Provider ──────────────────────────────────────────────────────────────────

export default function CommerceProvider({
  children,
  trending = [],
}: CommerceProviderProps) {
  const seedTrending = useIntelligenceStore(s => s.seedTrending);

  useEffect(() => {
    if (trending.length > 0) {
      seedTrending(trending);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run once on mount — trending is stable for the page lifetime

  return <>{children}</>;
}
