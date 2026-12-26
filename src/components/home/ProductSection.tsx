/**
 * ProductSection — Reusable product section.
 * Simple: bold title left + "Voir tout" right, horizontal rail, centered CTA.
 * marjanemall-style: no editorial complexity, just clear commerce UX.
 */

import Link from '@/components/ui/ShopLink';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SectionShell } from '@/components/ui/commerce';
import { DS } from '@/lib/ds';
import ProductRail from './ProductRail';
import { toCardProducts } from '@/lib/product/card';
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
    <SectionShell
      tier="base"
      bg="white"
      label={title}
      className={className}
      fullBleed
    >
      {/* Section header */}
      <div
        className={cn(
          'container-remo flex items-center justify-between mb-5',
          isRTL && 'flex-row-reverse',
        )}
      >
        <div className={cn('flex items-center gap-2.5', isRTL && 'flex-row-reverse')}>
          {accentColor && (
            <span
              className="w-1 h-5 rounded-full flex-none"
              style={{ background: accentColor }}
              aria-hidden="true"
            />
          )}
          <h2 className="text-[length:var(--text-section-sm)] sm:text-[length:var(--text-section-lg)] font-black tracking-[-0.02em] text-[var(--color-text-primary)]">
            {title}
          </h2>
        </div>

        <Link
          href={href}
          className={cn(DS.type.viewAll, isRTL && 'flex-row-reverse')}
        >
          {isRTL ? viewAllAr : viewAllFr}
          <ArrowRight size={11} strokeWidth={2.5} className={cn(isRTL && 'rotate-180')} />
        </Link>
      </div>

      {/* Product rail */}
      <ProductRail
        products={toCardProducts(products)}
        showRank={showRank}
        alwaysShowDiscount={alwaysShowDiscount}
        trendingIds={trendingIds}
        viewerCountMap={viewerCountMap}
      />

      {/* CTA button */}
      <div className="container-remo flex justify-center mt-6">
        <Link
          href={href}
          className={cn(DS.cta.pill, isRTL && 'flex-row-reverse')}
        >
          {isRTL ? viewAllAr : viewAllFr}
          <ArrowRight size={13} strokeWidth={2.5} className={cn(isRTL && 'rotate-180')} />
        </Link>
      </div>
    </SectionShell>
  );
}
