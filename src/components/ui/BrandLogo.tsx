/**
 * BrandLogo — one-colour phone brand logo, inline SVG.
 *
 * Server-safe (no hooks, no 'use client'). The logo is filled with
 * `currentColor`: set the colour with a text-* class on a parent.
 *
 * Optical sizing: a wide wordmark (SAMSUNG, OPPO) and a compact mark
 * (Apple, Motorola) in the same box never look the same size, so every
 * logo gets the same visual area instead (brandLogoSize).
 *
 * Decorative by default (aria-hidden): the brand name is always written
 * next to it. Pass `title` when the logo stands alone.
 */

import { BRAND_LOGOS, brandLogoSize, type BrandLogoId } from '@/lib/catalog/brand-logos';

interface BrandLogoProps {
  id:          BrandLogoId;
  /** Largest width in px (wordmarks reach it) */
  maxWidth?:   number;
  /** Largest height in px (tall marks reach it) */
  maxHeight?:  number;
  /** Visual area in px² shared by every logo */
  area?:       number;
  /** Accessible name; omit when the brand name is already shown */
  title?:      string;
  className?:  string;
}

export default function BrandLogo({
  id,
  maxWidth  = 48,
  maxHeight = 28,
  area      = 600,
  title,
  className,
}: BrandLogoProps) {
  const logo = BRAND_LOGOS[id];
  const { width, height } = brandLogoSize(logo.viewBox, {
    maxWidth, maxHeight, area, weight: logo.weight,
  });

  return (
    <svg
      viewBox={logo.viewBox}
      width={width}
      height={height}
      fill="currentColor"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      <path d={logo.d} />
    </svg>
  );
}
