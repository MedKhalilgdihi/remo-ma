/**
 * hooks/useNetworkQuality.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Morocco context: 28% of users are on 3G or slower (ANRT 2024).
 * This hook detects connection quality and lets components adapt:
 *  - Slow connections: skip Framer Motion, reduce image quality
 *  - Fast connections: full animations, AVIF images
 *
 * Falls back to 'fast' on browsers without NetworkInformation API (Safari).
 *
 * Usage:
 *   const { quality, isSlow } = useNetworkQuality();
 *   {!isSlow && <motion.div animate={...} />}
 */

'use client';

import { useReducer, useEffect } from 'react';

export type NetworkQuality = 'fast' | 'medium' | 'slow' | 'unknown';

interface NetworkQualityResult {
  quality:    NetworkQuality;
  /** True for 2G / slow-2G — skip heavy animations */
  isSlow:     boolean;
  /** True for 4G / wifi — enable all features */
  isFast:     boolean;
  /** Raw effective connection type if available */
  effectiveType: string | null;
}

// Minimal NetworkInformation type (not in TS lib)
interface NetworkInformation extends EventTarget {
  effectiveType: 'slow-2g' | '2g' | '3g' | '4g';
  downlink:      number;
  saveData:      boolean;
}

// Proper Navigator intersection type — avoids @ts-ignore / any casts
type NavigatorWithConnection = Navigator & { connection?: NetworkInformation };

function readConn(): NetworkInformation | null {
  if (typeof navigator === 'undefined') return null;
  return (navigator as NavigatorWithConnection).connection ?? null;
}

function getQuality(conn: NetworkInformation | null): NetworkQuality {
  if (!conn) return 'unknown';
  if (conn.saveData) return 'slow';
  switch (conn.effectiveType) {
    case 'slow-2g':
    case '2g':      return 'slow';
    case '3g':      return 'medium';
    case '4g':      return 'fast';
    default:        return 'unknown';
  }
}

// ── Reducer ───────────────────────────────────────────────────────────────────
// Atomic update of quality + effectiveType — single dispatch per event.

type NetState  = { quality: NetworkQuality; effectiveType: string | null };
type NetAction = { type: 'UPDATE'; conn: NetworkInformation };

function netReducer(_state: NetState, action: NetAction): NetState {
  return {
    quality:       getQuality(action.conn),
    effectiveType: action.conn.effectiveType ?? null,
  };
}

export function useNetworkQuality(): NetworkQualityResult {
  // Lazy initial state: read connection once at mount.
  // Avoids mount-effect setState entirely; falls back to 'fast' on
  // browsers without the NetworkInformation API (Safari, Firefox).
  const [{ quality, effectiveType }, dispatch] = useReducer(
    netReducer,
    undefined,
    (): NetState => {
      const conn = readConn();
      return {
        quality:       conn ? getQuality(conn) : 'fast',
        effectiveType: conn?.effectiveType ?? null,
      };
    },
  );

  // Effect only subscribes to 'change' events — no synchronous setState.
  // Dispatching in event handler is not a set-state-in-effect violation.
  useEffect(() => {
    const conn = readConn();
    if (!conn) return;
    const update = () => { dispatch({ type: 'UPDATE', conn }); };
    conn.addEventListener('change', update);
    return () => { conn.removeEventListener('change', update); };
  }, []);

  return {
    quality,
    isSlow: quality === 'slow',
    isFast: quality === 'fast' || quality === 'unknown',
    effectiveType,
  };
}

// Server-side hint: Save-Data header

/**
 * Parse the Save-Data header from a request.
 * Returns true if the user has requested reduced data usage.
 * Use in Server Components to conditionally skip heavy image variants.
 *
 * Usage in page.tsx:
 *   import { headers } from 'next/headers';
 *   const saveData = getSaveDataHint(await headers());
 */
export function getSaveDataHint(hdrs: Headers): boolean {
  return hdrs.get('Save-Data') === 'on';
}
