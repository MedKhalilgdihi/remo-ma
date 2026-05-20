'use client';

/**
 * ParallaxSection — Scroll-driven vertical parallax for content layers.
 *
 * Wraps a section and applies a mild Y-translate relative to scroll.
 * Default: 0.08 scroll factor — subtle depth, not dizzying.
 * Disabled on mobile (< 768px) to avoid layout jank on touch devices.
 *
 * Usage:
 *   <ParallaxSection factor={0.06}>
 *     <HeroSection />
 *   </ParallaxSection>
 */

import { useRef, ReactNode } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

interface ParallaxSectionProps {
  children:  ReactNode;
  factor?:   number;    // 0..1 — parallax strength (default 0.08)
  className?: string;
}

export default function ParallaxSection({
  children,
  factor    = 0.08,
  className,
}: ParallaxSectionProps) {
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target:  ref,
    offset:  ['start end', 'end start'],
  });

  // Transform: element scrolls slightly slower than viewport
  const y = useTransform(scrollYProgress, [0, 1], [
    `${-factor * 100}%`,
    `${factor * 100}%`,
  ]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className ?? ''}`}>
      {/* Parallax layer — md+ only, static on mobile */}
      <motion.div
        style={{ y }}
        className="hidden md:block w-full"
      >
        {children}
      </motion.div>
      {/* Mobile fallback — no transform */}
      <div className="md:hidden w-full">
        {children}
      </div>
    </div>
  );
}
