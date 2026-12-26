/**
 * CommerceHeading — Universal section heading for Remo.ma.
 * RSC — no 'use client', no Framer Motion. CSS fade-up animation.
 *
 * Pattern (Apple / Stripe):
 *   [EYEBROW]              [Voir tout →]
 *   Section Title
 *   Optional subtitle
 */

import Link from '@/components/ui/ShopLink';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DS } from '@/lib/ds';

interface CommerceHeadingProps {
  titleFr:    string;
  titleAr?:   string;
  eyebrowFr?: string;
  eyebrowAr?: string;
  subFr?:     string;
  subAr?:     string;
  href?:      string;
  viewAllFr?: string;
  viewAllAr?: string;
  locale:     string;
  isRTL?:     boolean;
  surface?:   'light' | 'dark';
  size?:      'h2' | 'h3';
  gap?:       string;
  className?: string;
  /** Kept for API compatibility — no-op, animation is CSS-driven */
  noMotion?:  boolean;
}

export default function CommerceHeading({
  titleFr,
  titleAr,
  eyebrowFr,
  eyebrowAr,
  subFr,
  subAr,
  href,
  viewAllFr = 'Voir tout',
  viewAllAr = 'عرض الكل',
  locale,
  isRTL   = false,
  surface = 'light',
  size    = 'h2',
  gap,
  className,
}: CommerceHeadingProps) {
  const isDark  = surface === 'dark';
  const title   = isRTL && titleAr   ? titleAr   : titleFr;
  const eyebrow = isRTL && eyebrowAr ? eyebrowAr : eyebrowFr;
  const sub     = isRTL && subAr     ? subAr     : subFr;
  const viewAll = isRTL ? viewAllAr : viewAllFr;

  return (
    <div
      className={cn(
        'flex items-start justify-between gap-4 animate-fade-up',
        gap ?? DS.heading.gap,
        isRTL && 'flex-row-reverse',
        className,
      )}
      style={{ animationFillMode: 'both' }}
    >
      {/* Left: eyebrow + title + sub */}
      <div className={cn('min-w-0', isRTL && 'text-right')}>
        {eyebrow && (
          <p className={cn('mb-2', isDark ? DS.type.eyebrowDark : DS.type.eyebrow)}>
            {eyebrow}
          </p>
        )}
        <h2 className={cn(
          size === 'h2' ? (isDark ? DS.type.h2Dark : DS.type.h2) : DS.type.h3,
        )}>
          {title}
        </h2>
        {sub && (
          <p className={cn('mt-2', isDark ? DS.type.subDark : DS.type.sub)}>
            {sub}
          </p>
        )}
      </div>

      {/* Right: "Voir tout" link */}
      {href && (
        <Link
          href={`/${locale}${href.startsWith('/') ? href : `/${href}`}`}
          className={cn(isDark ? DS.type.viewAllDark : DS.type.viewAll, 'mt-1')}
        >
          {viewAll}
          <ArrowRight size={11} strokeWidth={2.5} className={cn(isRTL && 'rotate-180')} />
        </Link>
      )}
    </div>
  );
}
