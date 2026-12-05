'use client';

/**
 * CartBadgeClient — reads itemCount from Zustand cart store.
 * Rendered client-side only (ssr: false) to avoid hydration mismatch
 * since localStorage cart isn't available on the server.
 */

import { useSyncExternalStore } from 'react';
import { useCartStore } from '@/store/cartStore';

// Avoid useEffect+setState pattern — use useSyncExternalStore for hydration-safe mounting
const subscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

export default function CartBadgeClient() {
  const mounted = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const itemCount = useCartStore((s) => s.itemCount);

  if (!mounted || itemCount === 0) return null;

  return (
    <span
      className="absolute -top-1 -right-1 min-w-[15px] h-[15px] flex items-center justify-center px-[3px] bg-[var(--color-text-primary)] text-white text-[9px] font-bold rounded-full leading-none tabular-nums"
      aria-label={`${itemCount} articles`}
    >
      {itemCount > 9 ? '9+' : itemCount}
    </span>
  );
}
