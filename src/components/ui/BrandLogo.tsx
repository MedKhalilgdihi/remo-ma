/**
 * BrandLogo — one-colour phone brand logo, drawn from /marques.svg.
 *
 * Works in server and client components: the paths stay on the server, the
 * page only names one (brandLogoImage in lib/catalog/brand-logos.ts). Inline,
 * they added 25 KB to every home page. The logo is filled with
 * `currentColor`: set the colour with a text-* class on a parent.
 *
 * Optical sizing: a wide wordmark (SAMSUNG, OPPO) and a compact mark
 * (Apple, Motorola) in the same box never look the same size, so every
 * logo gets the same visual area instead (brandLogoSize).
 *
 * Decorative (aria-hidden): the brand name is always written next to it.
 */

import type { BrandLogoImage } from '@/lib/catalog/brand-logos';

export default function BrandLogo({ src, width, height }: BrandLogoImage) {
  return (
    <svg width={width} height={height} fill="currentColor" aria-hidden="true">
      <use href={src} />
    </svg>
  );
}
