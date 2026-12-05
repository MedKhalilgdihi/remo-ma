'use client';

/**
 * TiltCard — 3D perspective tilt on mouse move + subtle glow edge.
 *
 * Use sparingly — great for hero showcase cards, featured product cards,
 * promo banners. Not intended for grid product cards (too heavy in a grid).
 *
 * Design:
 *  • Max tilt: ±12deg (restrained — premium, not game-like)
 *  • Specular glow follows cursor — subtle radial gradient overlay
 *  • Spring physics: feels physical and responsive
 *  • Resets smoothly on mouse leave
 *
 * Usage:
 *   <TiltCard className="rounded-[var(--radius-lg)]">
 *     <img ... />
 *   </TiltCard>
 */

import { useRef, ReactNode } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

interface TiltCardProps {
  children:   ReactNode;
  className?: string;
  maxTilt?:   number;   // degrees (default 10)
  glowColor?: string;   // CSS color for specular (default white)
}

export default function TiltCard({
  children,
  className = '',
  maxTilt   = 10,
  glowColor = 'rgba(255,255,255,0.10)',
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0.5); // normalised 0..1
  const mouseY = useMotionValue(0.5);

  const springConfig = { stiffness: 220, damping: 24, mass: 0.7 };
  const rotateX = useSpring(
    useTransform(mouseY, [0, 1], [maxTilt, -maxTilt]),
    springConfig,
  );
  const rotateY = useSpring(
    useTransform(mouseX, [0, 1], [-maxTilt, maxTilt]),
    springConfig,
  );

  // Specular glow position
  const glowX = useSpring(useTransform(mouseX, [0, 1], ['0%',  '100%']), springConfig);
  const glowY = useSpring(useTransform(mouseY, [0, 1], ['0%',  '100%']), springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const { left, top, width, height } = el.getBoundingClientRect();
    mouseX.set((e.clientX - left) / width);
    mouseY.set((e.clientY - top)  / height);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
        perspective: 800,
      }}
      className={`relative ${className}`}
    >
      {children}

      {/* Specular glow overlay */}
      <motion.div
        aria-hidden="true"
        style={{
          background: `radial-gradient(circle at ${glowX} ${glowY}, ${glowColor} 0%, transparent 65%)`,
        }}
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
      />
    </motion.div>
  );
}
