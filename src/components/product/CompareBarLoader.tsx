'use client';

/**
 * CompareBarLoader — loads CompareBar (and framer-motion, ~35 KB gzip) only
 * once a product is in the comparison queue.
 *
 * CompareBar is in the site layout: imported directly, framer-motion was
 * downloaded and run on every page of the site, while the bar is empty for
 * almost every visitor. Once loaded, the bar stays mounted so its exit
 * animation still plays when the queue is emptied.
 */

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { useCompareStore } from '@/store/compareStore';

const CompareBar = dynamic(() => import('./CompareBar'), { ssr: false });

export default function CompareBarLoader() {
  const hasItems = useCompareStore((s) => s.items.length > 0);
  const [load, setLoad] = useState(false);

  // Latch: once there was an item, keep the bar mounted (state adjusted
  // during render — React's pattern for state derived from a store/prop).
  if (hasItems && !load) setLoad(true);

  return load ? <CompareBar /> : null;
}
