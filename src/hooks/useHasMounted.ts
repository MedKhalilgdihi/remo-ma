'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

/**
 * false on the server and during hydration, true afterwards.
 * Use it before showing values restored from localStorage (cart count),
 * so the first client render matches the server HTML.
 * (No useEffect + setState: that pattern fails the build's ESLint rule.)
 */
export function useHasMounted(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
