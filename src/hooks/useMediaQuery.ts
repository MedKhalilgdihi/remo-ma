'use client';

import { useCallback, useSyncExternalStore } from 'react';

const serverSnapshot = () => false;

/**
 * true when the CSS media query matches. false on the server and during
 * hydration (so the first client render matches the server HTML), then the
 * real value; follows later changes (rotation, window resize).
 * (No useEffect + setState: that pattern fails the build's ESLint rule.)
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback((onChange: () => void) => {
    const mq = window.matchMedia(query);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  const snapshot = useCallback(() => window.matchMedia(query).matches, [query]);

  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}
