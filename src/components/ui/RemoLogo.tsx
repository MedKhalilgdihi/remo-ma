import { LOGO_AR, LOGO_COLORS, LOGO_FR } from '@/lib/brand/logo-paths';
import { cn } from '@/lib/utils';

/**
 * The Remo logo: « ريمو » on Arabic pages, « remo » elsewhere.
 *
 * Inline SVG, so it is painted with the first HTML (no request, no layout
 * shift). The word takes the text colour, which turns white in dark mode; the
 * tile keeps its emerald. The tile has the same height in both languages; the
 * Arabic word goes a little below it, so the Arabic box is 11% taller.
 *
 * The header draws it (id="remo-logo"); the footer and the phone menu `reuse`
 * that drawing, so its 2 KB of shapes are in each page once.
 *
 * Decorative by default: the link around it carries the accessible name.
 */
const HEIGHTS = {
  /** Small on 320 px phones, so the menu, search, theme and cart still fit */
  header: {
    fr: 'h-[22px] min-[360px]:h-[27px] sm:h-[31px]',
    ar: 'h-[24.4px] min-[360px]:h-[30px] sm:h-[34.4px]',
  },
  footer: { fr: 'h-[36px]', ar: 'h-[40px]' },
} as const;

export default function RemoLogo({
  locale,
  size = 'header',
  reuse = false,
  className,
}: {
  locale: string;
  size?: keyof typeof HEIGHTS;
  /** Show the header's drawing instead of a second copy of it */
  reuse?: boolean;
  className?: string;
}) {
  const isAr = locale === 'ar';
  const logo = isAr ? LOGO_AR : LOGO_FR;
  return (
    <svg
      viewBox={`0 0 ${logo.width} ${logo.height}`}
      aria-hidden="true"
      focusable="false"
      className={cn('block w-auto flex-none text-[var(--color-text-primary)]', HEIGHTS[size][isAr ? 'ar' : 'fr'], className)}
    >
      {reuse ? <use href="#remo-logo" /> : (
        <g id="remo-logo">
          <path fill={LOGO_COLORS.emerald} d={logo.tile} />
          <path fill={LOGO_COLORS.white} d={logo.latin} />
          <path fill={LOGO_COLORS.mint} d={logo.arabic} />
          <path fill="currentColor" d={logo.word} />
        </g>
      )}
    </svg>
  );
}
