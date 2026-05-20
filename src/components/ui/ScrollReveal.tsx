'use client';

/**
 * ScrollReveal — Viewport-triggered fade+slide animation.
 *
 * Wraps any children and animates them in when they scroll into view.
 * Powered by Framer Motion whileInView — no manual observer needed.
 *
 * Usage:
 *   <ScrollReveal>
 *     <SomeSection />
 *   </ScrollReveal>
 *
 *   <ScrollReveal delay={0.15} direction="left">
 *     <Card />
 *   </ScrollReveal>
 */

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface ScrollRevealProps {
  children:   ReactNode;
  delay?:     number;           // seconds
  duration?:  number;           // seconds
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  distance?:  number;           // px
  className?: string;
  once?:      boolean;          // animate only once (default true)
}

const OFFSETS: Record<NonNullable<ScrollRevealProps['direction']>, { x?: number; y?: number }> = {
  up:    { y: 28 },
  down:  { y: -28 },
  left:  { x: 28 },
  right: { x: -28 },
  none:  {},
};

export default function ScrollReveal({
  children,
  delay     = 0,
  duration  = 0.55,
  direction = 'up',
  className,
  once      = true,
}: ScrollRevealProps) {
  const offset = OFFSETS[direction];

  return (
    <motion.div
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once, margin: '-60px' }}
      transition={{
        duration,
        delay,
        ease: [0.21, 0.47, 0.32, 0.98],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
