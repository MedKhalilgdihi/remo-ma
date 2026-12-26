'use client';

/**
 * ShopLink — the link of every page of the shop. Use it instead of next/link
 * (src/__tests__/static-pages.test.ts fails otherwise).
 *
 * next/link asks the server for the page behind EVERY link that appears on
 * screen: 15 requests when the homepage opens, 45 after scrolling a category,
 * most of them for pages the visitor never opens (measured Dec 2026). They
 * competed with the photos on the phone's connection and kept our single
 * server busy while other visitors waited for their first byte.
 *
 * Here the page is fetched only when the visitor shows intent: finger down,
 * mouse over, keyboard focus. That is still before the click, and stored pages
 * answer at once. If the network is slow, a thin bar at the top of the screen
 * shows that the tap was taken into account (.nav-pending in globals.css).
 *
 * An explicit `prefetch` prop is passed on unchanged.
 */

import { useState, type ComponentProps } from 'react';
import { createPortal } from 'react-dom';
import NextLink, { useLinkStatus } from 'next/link';

function PendingBar() {
  const { pending } = useLinkStatus();
  return pending
    ? createPortal(<span className="nav-pending" aria-hidden="true" />, document.body)
    : null;
}

export default function ShopLink({
  prefetch,
  onTouchStart,
  onMouseEnter,
  onFocus,
  children,
  ...props
}: ComponentProps<typeof NextLink>) {
  const [intent, setIntent] = useState(false);

  return (
    <NextLink
      {...props}
      prefetch={prefetch ?? (intent ? null : false)}
      onTouchStart={e => { setIntent(true); onTouchStart?.(e); }}
      onMouseEnter={e => { setIntent(true); onMouseEnter?.(e); }}
      onFocus={e => { setIntent(true); onFocus?.(e); }}
    >
      {children}
      <PendingBar />
    </NextLink>
  );
}
