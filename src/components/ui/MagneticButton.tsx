'use client';

/**
 * MagneticButton — Subtle magnetic cursor attraction on hover.
 *
 * Wraps any element and applies a mild translation toward the cursor.
 * The effect is restrained (max ±14px) — adds tactile delight without
 * feeling gimmicky.
 *
 * Usage:
 *   <MagneticButton strength={0.35}>
 *     <button>Découvrir</button>
 *   </MagneticButton>
 */

import { useRef, ReactNode } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

interface MagneticButtonProps {
  children:  ReactNode;
  strength?: number;    // 0..1 — how strongly it attracts (default 0.3)
  className?: string;
}

export default function MagneticButton({
  children,
  strength  = 0.3,
  className,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const x = useSpring(rawX, { stiffness: 260, damping: 20, mass: 0.6 });
  const y = useSpring(rawY, { stiffness: 260, damping: 20, mass: 0.6 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el   = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx   = rect.left + rect.width  / 2;
    const cy   = rect.top  + rect.height / 2;
    rawX.set((e.clientX - cx) * strength);
    rawY.set((e.clientY - cy) * strength);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{ x, y, display: 'inline-flex' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={className}
    >
      {children}
    </motion.div>
  );
}
