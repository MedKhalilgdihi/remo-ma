/**
 * ProductSection — Reusable product section.
 * Simple: bold title left + "Voir tout" right, horizontal rail, centered CTA.
 * marjanemall-style: no editorial complexity, just clear commerce UX.
 */

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import ProductRail from './ProductRail';
import type { Product } from '@/types';

interface ProductSectionProps {
  locale:      string;
  titleFr:             string;
  titleAr:             string;
  products:            Product[];
  href:                string;
  viewAllFr?:          string;
  viewAllAr?:          string;
  showRank?:           boolean;
  alwaysShowDiscount?: boolean;
  accentColor?:        string;
  className?:          string;
  trendingIds?:        string[];
  viewerCountMap?:     Record<string, number>;
}

export default function ProductSection({
  titleFr,
  titleAr,
  products,
  href,
  viewAllFr  = 'Voir tout',
  viewAllAr  = 'عرض الكل',
  showRank   = false,
  alwaysShowDiscount = false,
  accentColor,
  className,
  trendingIds    = [],
  locale,
  viewerCountMap = {},
}: ProductSectionProps) {
  const isRTL  = locale === 'ar';
  const title  = isRTL ? titleAr : titleFr;

  if (products.length === 0) return null;

  return (
    <section
      className={cn('section-remo bg-white cv-auto', className)}
      aria-label={title}
    >
      {/* Section header */}
      <div
        className={cn(
          'container-remo flex items-center justify-between',
          isRTL && 'flex-row-reverse',
        )}
        style={{ marginBottom: '20px' }}
      >
        <div className={cn('flex items-center gap-2.5', isRTL && 'flex-row-reverse')}>
          {accentColor && (
            <span
              className="w-1 h-5 rounded-full flex-none"
              style={{ background: accentColor }}
              aria-hidden="true"
            />
          )}
          <h2 className="text-[18px] sm:text-[22px] font-black tracking-[-0.02em] text-[var(--color-text-primary)]">
            {title}
          </h2>
        </div>

        <Link
          href={href}
          className={cn(
            'inline-flex items-center gap-1.5 shrink-0',
            'text-[11px] font-semibold uppercase tracking-[0.07em]',
            'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]',
            'transition-colors duration-200',
            isRTL && 'flex-row-reverse',
          )}
        >
          {isRTL ? viewAllAr : viewAllFr}
          <ArrowRight size={11} strokeWidth={2.5} className={cn(isRTL && 'rotate-180')} />
        </Link>
      </div>

      {/* Product rail */}
      <ProductRail
        products={products}
        showRank={showRank}
        alwaysShowDiscount={alwaysShowDiscount}
        trendingIds={trendingIds}
        viewerCountMap={viewerCountMap}
      />

      {/* CTA button */}
      <div className="container-remo flex justify-center" style={{ marginTop: '24px' }}>
        <Link
          href={href}
          className={cn(
            'inline-flex items-center gap-2 px-7 py-2.5 rounded-full',
            'text-[12px] font-bold uppercase tracking-[0.08em]',
            'border-2 border-[var(--color-surface-border)] text-[var(--color-text-secondary)]',
            'hover:border-[var(--color-text-primary)] hover:text-[var(--color-text-primary)]',
            'transition-all duration-200',
            isRTL && 'flex-row-reverse',
       
          )}
        >
          {isRTL ? viewAllAr : viewAllFr}
          <ArrowRight size={13} strokeWidth={2.5} className={cn(isRTL && 'rotate-180')} />
        </Link>
      </div>
    </section>
  );
}
