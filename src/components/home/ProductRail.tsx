'use client';

/**
 * ProductRail — horizontal swipeable product row.
 *
 * Mobile UX improvements (v2):
 *  + Smaller card width on mobile (2 visible = clear swipe affordance)
 *  + Scroll progress bar below rail (mobile only)
 *  + touch-action: pan-x for smoother momentum scroll
 *  + snap-align: start for precise card locking
 *
 * Desktop unchanged: chevron arrows, fade edges, full card width.
 */
import { useRef, useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLocale } from 'next-intl';
import { cn } from '@/lib/utils';
import ProductCard from '@/components/product/ProductCard';
import type { Product } from '@/types';

interface ProductRailProps {
  products:            Product[];
  showStockBar?:       boolean;
  stockSoldMap?:       Record<string, number>;
  alwaysShowDiscount?: boolean;
  showRank?:           boolean;
  trendingIds?:        string[];
  viewerCountMap?:     Record<string, number>;
  className?:          string;
}

function ProductCardSkeleton() {
  return (
    <div className="flex-none w-[172px] sm:w-[240px] lg:w-[290px]">
      <div className="aspect-[3/4] w-full rounded-[var(--radius-card)] skeleton" aria-hidden="true" />
      <div className="pt-3 flex flex-col gap-2">
        <div className="h-[8px]  w-[35%] rounded-full skeleton" aria-hidden="true" />
        <div className="h-[11px] w-[88%] rounded-full skeleton" aria-hidden="true" />
        <div className="h-[11px] w-[60%] rounded-full skeleton" aria-hidden="true" />
        <div className="h-[13px] w-[42%] rounded-full skeleton mt-0.5" aria-hidden="true" />
      </div>
    </div>
  );
}

const CARD_W    = 290 + 24; // desktop scroll delta
const SKELETONS = 5;

export default function ProductRail({
  products,
  showStockBar         = false,
  stockSoldMap         = {},
  alwaysShowDiscount   = false,
  showRank             = false,
  trendingIds          = [],
  viewerCountMap       = {},
  className,
}: ProductRailProps) {
  const locale    = useLocale();
  const isRTL     = locale === 'ar';
  const trackRef  = useRef<HTMLDivElement>(null);
  const [canLeft,        setCanLeft]        = useState(false);
  const [canRight,       setCanRight]       = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const isLoading = !products || products.length === 0;

  const updateState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const scrollLeft = Math.abs(el.scrollLeft); // RTL gives negative values in some browsers
    const max = el.scrollWidth - el.clientWidth;
    setCanLeft(scrollLeft > 12);
    setCanRight(scrollLeft + el.clientWidth < el.scrollWidth - 12);
    setScrollProgress(max > 0 ? Math.min(scrollLeft / max, 1) : 0);
  }, []);

  const scrollBy = useCallback((dir: 'left' | 'right') => {
    const el = trackRef.current;
    if (!el) return;
    const delta = dir === 'left' ? -CARD_W * 3 : CARD_W * 3;
    el.scrollBy({ left: isRTL ? -delta : delta, behavior: 'smooth' });
  }, [isRTL]);

  return (
    <div
      className={cn('relative', className)}
      style={{ maxWidth: '1376px', marginLeft: 'auto', marginRight: 'auto' }}
    >
      {/* ── Desktop fade edges ── */}
      {canLeft && !isLoading && (
        <div
          className="absolute left-0 top-0 bottom-0 w-16 z-10 pointer-events-none hidden md:block"
          style={{ background: 'linear-gradient(to right, var(--color-bg,#fff) 0%, transparent 100%)' }}
          aria-hidden="true"
        />
      )}
      {!isLoading && (
        <div
          className="absolute right-0 top-0 bottom-0 w-16 z-10 pointer-events-none hidden md:block"
          style={{ background: 'linear-gradient(to left, var(--color-bg,#fff) 0%, transparent 100%)' }}
          aria-hidden="true"
        />
      )}

      {/* ── Desktop arrow buttons ── */}
      {!isLoading && canLeft && (
        <button
          onClick={() => scrollBy('left')}
          aria-label={isRTL ? 'السابق' : 'Précédent'}
          className={cn(
            'hidden md:flex',
            'absolute left-3 top-[calc(50%-60px)] z-20',
            'w-9 h-9 rounded-full',
            'bg-white border border-[var(--color-surface-border)]',
            'shadow-[0_2px_12px_rgba(0,0,0,0.09)]',
            'items-center justify-center',
            'text-[var(--color-text-secondary)]',
            'hover:shadow-[0_3px_16px_rgba(0,0,0,0.13)] hover:text-[var(--color-text-primary)]',
            'transition-all duration-200 active:scale-95',
          )}
        >
          {isRTL ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      )}
      {!isLoading && canRight && (
        <button
          onClick={() => scrollBy('right')}
          aria-label={isRTL ? 'التالي' : 'Suivant'}
          className={cn(
            'hidden md:flex',
            'absolute right-3 top-[calc(50%-60px)] z-20',
            'w-9 h-9 rounded-full',
            'bg-white border border-[var(--color-surface-border)]',
            'shadow-[0_2px_12px_rgba(0,0,0,0.09)]',
            'items-center justify-center',
            'text-[var(--color-text-secondary)]',
            'hover:shadow-[0_3px_16px_rgba(0,0,0,0.13)] hover:text-[var(--color-text-primary)]',
            'transition-all duration-200 active:scale-95',
          )}
        >
          {isRTL ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
        </button>
      )}

      {/* ── Scroll track ── */}
      <div
        ref={trackRef}
        onScroll={updateState}
        className={cn(
          'flex gap-4 sm:gap-6',
          'overflow-x-auto snap-x snap-mandatory',
          'scroll-hide',
          // Momentum scroll on iOS
          'overscroll-x-contain',
          'px-[var(--container-pad,1.25rem)]',
        )}
        style={{
          scrollbarWidth:    'none',
          msOverflowStyle:   'none',
          // Allow pan-x only — prevents accidental page pull-to-refresh during swipe
          touchAction:       'pan-x',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {isLoading
          ? Array.from({ length: SKELETONS }).map((_, i) => (
              <div key={i} className="snap-start flex-none">
                <ProductCardSkeleton />
              </div>
            ))
          : products.map((product, i) => (
              <div key={product.id} className="snap-start flex-none">
                <ProductCard
                  product={product}
                  // Mobile: ~172px shows 1.8 cards on 375px → swipe signal obvious
                  // Tablet: 240px | Desktop: 290px
                  className="w-[172px] sm:w-[240px] lg:w-[290px]"
                  priority={i === 0}
                  showStockBar={showStockBar}
                  stockSold={stockSoldMap[product.id]}
                  alwaysShowDiscount={alwaysShowDiscount}
                  rank={showRank ? i + 1 : undefined}
                  isTrending={trendingIds.includes(product.id)}
                  viewerCount={viewerCountMap[product.id]}
                />
              </div>
            ))
        }
        {/* End spacer matches container padding */}
        <div className="flex-none w-[var(--container-pad,1.25rem)] pointer-events-none" aria-hidden="true" />
      </div>

      {/* ── Mobile scroll progress bar ── */}
      {!isLoading && (
        <div
          className="md:hidden mx-auto mt-4"
          style={{ width: '48px', height: '2px', background: 'var(--color-surface-border)', borderRadius: '99px', overflow: 'hidden' }}
          aria-hidden="true"
        >
          <div
            style={{
              height:           '100%',
              width:            `${scrollProgress * 100}%`,
              background:       'var(--color-text-primary)',
              borderRadius:     '99px',
              transition:       'width 80ms linear',
              minWidth:         scrollProgress > 0 ? '16%' : '0',
            }}
          />
        </div>
      )}
    </div>
  );
}
