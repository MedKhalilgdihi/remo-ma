/**
 * CommerceGrid — Unified product grid layouts for Remo.ma
 * ─────────────────────────────────────────────────────────
 * Standardises every grid used across homepage sections.
 * All column counts, gaps, and responsive breakpoints are defined here.
 *
 * Variants:
 *   products   — 2→3→4 cols (main product grids)
 *   editorial  — asymmetric hero + supporting (FeaturedGrid)
 *   categories — 3→6 cols (category shortcuts, SubcategoriesStrip)
 *   halves     — 1→2 cols 50/50 (split sections)
 *   thirds     — 1→3 cols (trust pillars, feature callouts)
 */

import { cn } from '@/lib/utils';

type GridVariant = 'products' | 'editorial' | 'categories' | 'halves' | 'thirds';

interface CommerceGridProps {
  children:   React.ReactNode;
  variant?:   GridVariant;
  /** Override gap */
  gap?:       string;
  className?: string;
  isRTL?:     boolean;
}

const GRID_CLASSES: Record<GridVariant, string> = {
  products:   'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4',
  editorial:  'grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6',
  categories: 'grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-4',
  halves:     'grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8',
  thirds:     'grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6',
};

export default function CommerceGrid({
  children,
  variant   = 'products',
  gap,
  className,
  isRTL     = false,
}: CommerceGridProps) {
  return (
    <div
      className={cn(
        gap
          ? GRID_CLASSES[variant].replace(/gap-\S+/g, '').trim() + ` ${gap}`
          : GRID_CLASSES[variant],
        isRTL && 'direction-rtl',
        className,
      )}
    >
      {children}
    </div>
  );
}
