/**
 * SectionShell — Universal section wrapper for Remo.ma
 * ─────────────────────────────────────────────────────
 * Enforces consistent:
 *  • vertical padding (3 tiers)
 *  • background colour
 *  • container max-width + horizontal padding
 *  • content-visibility: auto for off-screen performance
 *  • optional aria-label for accessibility
 *
 * Every homepage section must use this instead of raw <section>.
 */

import { cn } from '@/lib/utils';
import { DS, type SectionTier, type SectionBg } from '@/lib/ds';

interface SectionShellProps {
  children:    React.ReactNode;
  tier?:       SectionTier;
  bg?:         SectionBg;
  /** Skip container-remo wrapper — use when you need full-bleed sub-sections */
  fullBleed?:  boolean;
  /** Disable content-visibility: auto (use for above-the-fold sections) */
  noLazy?:     boolean;
  label?:      string;
  className?:  string;
  id?:         string;
  dir?:        'ltr' | 'rtl';
}

export default function SectionShell({
  children,
  tier    = 'base',
  bg      = 'white',
  fullBleed = false,
  noLazy  = false,
  label,
  className,
  id,
  dir,
}: SectionShellProps) {
  return (
    <section
      id={id}
      dir={dir}
      aria-label={label}
      className={cn(
        DS.section[tier],
        DS.bg[bg],
        !noLazy && 'cv-auto',
        className,
      )}
    >
      {fullBleed ? children : (
        <div className="container-remo">
          {children}
        </div>
      )}
    </section>
  );
}
