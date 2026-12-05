/**
 * ProductSurface — Standard card container for product tiles.
 * RSC — no 'use client', no Framer Motion. CSS stagger animation.
 *
 * Wraps any product tile with:
 *  • Consistent background, radius, border
 *  • Unified hover shadow lift
 *  • Overflow clipping
 *  • CSS entrance animation with index-based delay
 */

import { cn } from '@/lib/utils';
import { DS } from '@/lib/ds';

interface ProductSurfaceProps {
  children:    React.ReactNode;
  variant?:    'standard' | 'editorial' | 'compact';
  /** Stagger index for grid reveals */
  index?:      number;
  /** Kept for API compatibility — CSS handles this automatically */
  noMotion?:   boolean;
  className?:  string;
}

const VARIANTS = {
  standard:  'bg-white rounded-[var(--radius-card)] overflow-hidden border border-[var(--color-surface-border)]',
  editorial: 'bg-[var(--color-surface-muted)] rounded-[var(--radius-lg)] overflow-hidden',
  compact:   'bg-white rounded-[var(--radius-md)] overflow-hidden border border-[var(--color-surface-border)]',
} as const;

export default function ProductSurface({
  children,
  variant  = 'standard',
  index    = 0,
  noMotion = false,
  className,
}: ProductSurfaceProps) {
  return (
    <div
      className={cn(VARIANTS[variant], DS.card.hover, !noMotion && 'animate-fade-up', className)}
      style={!noMotion ? { animationDelay: `${(index * 0.07).toFixed(2)}s`, animationFillMode: 'both' } : undefined}
    >
      {children}
    </div>
  );
}
