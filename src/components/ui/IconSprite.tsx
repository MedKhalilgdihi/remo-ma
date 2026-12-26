'use client';

import { ArrowRight, Banknote, Eye, Heart, PackageCheck, Plus, RotateCcw, Truck } from 'lucide-react';

/** Icons shown many times on one page (product cards, bar above the header, links). */
const REPEATED = {
  arrow:    ArrowRight,
  banknote: Banknote,
  eye:      Eye,
  heart:    Heart,
  package:  PackageCheck,
  plus:     Plus,
  return:   RotateCcw,
  truck:    Truck,
} as const;

export type RepeatedIcon = keyof typeof REPEATED;

/** Their drawings, once per page. Put in app/[locale]/layout.tsx, before every use. */
export default function IconSprite() {
  return (
    <svg className="hidden" aria-hidden="true">
      {Object.entries(REPEATED).map(([id, Icon]) => (
        <symbol key={id} id={`i-${id}`} viewBox="0 0 24 24"><Icon /></symbol>
      ))}
    </svg>
  );
}

/**
 * One of them, drawn from the sprite: 60 bytes instead of 210. Same props as a
 * lucide icon. Icons used once or twice on a page stay plain lucide icons.
 */
export function SpriteIcon({ name, size, strokeWidth, className }: {
  name:         RepeatedIcon;
  size:         number;
  strokeWidth?: number;
  className?:   string;
}) {
  return (
    <svg
      width={size}
      height={size}
      strokeWidth={strokeWidth === 2 ? undefined : strokeWidth}
      className={className ? `lucide ${className}` : 'lucide'}
      aria-hidden="true"
    >
      <use href={`#i-${name}`} />
    </svg>
  );
}
