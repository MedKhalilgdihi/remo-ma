'use client';

/**
 * LiveOrdersFeedWrapper — Client-side wrapper for LiveOrdersFeed.
 *
 * Next.js 15 does NOT allow `ssr: false` inside Server Components.
 * This thin 'use client' wrapper isolates the dynamic import with
 * `ssr: false` to the client boundary, keeping SectionRenderer a
 * pure Server Component.
 */

import dynamic from 'next/dynamic';

const LiveOrdersFeed = dynamic(
  () => import('@/components/trust/LiveOrdersFeed'),
  { ssr: false }
);

export default function LiveOrdersFeedWrapper() {
  return <LiveOrdersFeed />;
}
