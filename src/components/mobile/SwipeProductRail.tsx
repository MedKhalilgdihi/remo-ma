'use client';

/**
 * SwipeProductRail — Mobile-first gesture-driven product carousel.
 * ─────────────────────────────────────────────────────────────────────────────
 * Optimized for Android thumb scrolling. Key differences from ProductRail:
 *
 *  1. Peek cards  — shows 2.3 cards to signal swipeability (vs 1.8 in standard)
 *  2. Dot pagination — dots below rail instead of progress bar
 *  3. Quick-buy integration — long-tap opens MobileQuickBuy bottom sheet
 *  4. Inertia boost — `overscroll-x-contain` + `-webkit-overflow-scrolling: touch`
 *  5. Desktop hidden — this component renders on mobile only; use ProductRail on desktop
 *
 * Usage:
 *   <SwipeProductRail products={products} />
 *
 * Replace ProductRail on homepage flash-deals and best-sellers sections
 * where conversion on mobile is the priority.
 */

import { useRef, useState, useCallback } from 'react';
import dynamic  from 'next/dynamic';
import Image    from 'next/image';
import Link     from '@/components/ui/ShopLink';
import { cn, formatPrice, getDiscountPercent } from '@/lib/utils';
import { useLocale }    from 'next-intl';
import { Plus, Check }  from 'lucide-react';
import type { Product } from '@/types';
import { useCartStore }  from '@/store/cartStore';
import { useToastStore } from '@/store/toastStore';

const MobileQuickBuy = dynamic(
  () => import('@/components/mobile/MobileQuickBuy'),
  { ssr: false },
);

// ── Constants ─────────────────────────────────────────────────────────────────

/** Card width on mobile (shows ~2.3 cards on 390px phone) */
const CARD_W_MOBILE = 155;
/** Long-press duration to open quick-buy (ms) */
const LONG_PRESS_MS = 400;

// ── Props ─────────────────────────────────────────────────────────────────────

interface SwipeProductRailProps {
  products:        Product[];
  showRank?:       boolean;
  trendingIds?:    string[];
  viewerCountMap?: Record<string, number>;
  className?:      string;
}

// ── Mini card for mobile — optimized for thumb target + speed ─────────────────

interface MiniCardProps {
  product:    Product;
  index:      number;
  isTrending: boolean;
  locale:     string;
  isRTL:      boolean;
  onLongPress: (product: Product) => void;
  rank?: number;
}

function MiniCard({ product, index, isTrending, locale, isRTL, onLongPress, rank }: MiniCardProps) {
  const addItem   = useCartStore((s) => s.addItem);
  const pushToast = useToastStore((s) => s.push);

  const name      = isRTL ? product.name.ar : product.name.fr;
  const image     = product.images[0];
  const isSoldOut = product.status === 'out_of_stock';
  const isOnSale  = !!product.originalPrice && product.originalPrice > product.price;
  const discount  = isOnSale ? getDiscountPercent(product.originalPrice!, product.price) : 0;
  const pdpHref   = `/${locale}/product/${product.slug}`;

  const [quickAdded, setQuickAdded] = useState(false);

  // Long-press detection
  const pressTimer   = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasMoved     = useRef(false);

  const onTouchStart = useCallback(() => {
    hasMoved.current = false;
    pressTimer.current = setTimeout(() => {
      if (!hasMoved.current) onLongPress(product);
    }, LONG_PRESS_MS);
  }, [product, onLongPress]);

  const onTouchMove = useCallback(() => {
    hasMoved.current = true;
    if (pressTimer.current) clearTimeout(pressTimer.current);
  }, []);

  const onTouchEnd = useCallback(() => {
    if (pressTimer.current) clearTimeout(pressTimer.current);
  }, []);

  const handleQuickAdd = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (quickAdded || isSoldOut) return;
    addItem(product, 1);
    setQuickAdded(true);
    pushToast({
      type:    'cart',
      titleFr: 'Ajouté au panier !',
      titleAr: 'تمت الإضافة للسلة!',
      descFr:  name,
      descAr:  name,
      action:  { labelFr: 'Voir le panier', labelAr: 'عرض السلة', href: `/${locale}/cart` },
      duration: 3500,
    });
    setTimeout(() => setQuickAdded(false), 1100);
  }, [quickAdded, isSoldOut, addItem, product, pushToast, name, locale]);

  return (
    <article
      className="flex-none snap-start"
      style={{ width: CARD_W_MOBILE }}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* Image frame */}
      <div
        className="relative rounded-[var(--radius-card)] overflow-hidden bg-[var(--color-surface-warm)]"
        style={{ aspectRatio: '3/4' }}
      >
        <Link href={pdpHref} tabIndex={-1} aria-hidden="true">
          {image?.url ? (
            <Image
              unoptimized
              src={image.url}
              alt={image.alt || name}
              fill
              sizes="160px"
              quality={70}
              className="object-contain p-2.5"
              priority={index === 0}
            />
          ) : (
            <div className="absolute inset-0 bg-[#EEE]" />
          )}
        </Link>

        {/* Badges */}
        <div className={cn('absolute top-2 z-10 pointer-events-none', isRTL ? 'right-2' : 'left-2')}>
          {isTrending && !isSoldOut && (
            <span className="inline-flex items-center gap-[3px] h-[18px] px-[7px] rounded-full text-[8.5px] font-black text-white bg-gradient-to-r from-[var(--color-primary)] to-[#ff6b35] shadow-[0_2px_6px_rgba(230,57,70,0.35)]">
              <span aria-hidden="true" style={{ fontSize: 8 }}>🔥</span>
              {isRTL ? 'رائج' : 'Trending'}
            </span>
          )}
          {!isTrending && discount >= 10 && !isSoldOut && (
            <span className="inline-flex items-center h-[18px] px-[7px] rounded-full text-[8.5px] font-black text-white bg-[var(--color-primary)]">
              -{discount}%
            </span>
          )}
          {!isTrending && discount < 10 && product.isNew && !isSoldOut && (
            <span className="inline-flex items-center h-[18px] px-[7px] rounded-full text-[8.5px] font-bold text-white bg-[var(--color-success)]">
              {isRTL ? 'جديد' : 'New'}
            </span>
          )}
          {isSoldOut && (
            <span className="inline-flex items-center h-[18px] px-[7px] rounded-full text-[8.5px] font-bold bg-black/70 text-white">
              {isRTL ? 'نفذ' : 'Épuisé'}
            </span>
          )}
        </div>

        {/* Rank badge */}
        {rank && (
          <span className={cn(
            'absolute top-2 z-10 text-[8px] font-black leading-none',
            isRTL ? 'left-2' : 'right-2',
            rank <= 3 ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-subtle)]',
          )}>
            #{rank}
          </span>
        )}

        {/* Mobile quick-add pill */}
        {!isSoldOut && (
          <button
            type="button"
            aria-label={isRTL ? 'إضافة للسلة' : 'Ajouter'}
            onClick={handleQuickAdd}
            className={cn(
              'absolute bottom-2 z-10',
              isRTL ? 'left-2' : 'right-2',
              'w-[34px] h-[34px] rounded-full',
              'flex items-center justify-center',
              'touch-manipulation select-none cursor-pointer',
              'shadow-[0_2px_8px_rgba(0,0,0,0.22)]',
              'active:scale-90 transition-all duration-100',
              quickAdded
                ? 'bg-[var(--color-success)] text-white'
                : 'bg-[var(--color-cta)]/85 backdrop-blur-[6px] text-white',
            )}
          >
            {quickAdded ? (
              <Check size={12} strokeWidth={2.5} />
            ) : (
              <Plus size={13} strokeWidth={2.4} />
            )}
          </button>
        )}
      </div>

      {/* Info */}
      <div className={cn('mt-2.5 flex flex-col gap-[4px]', isRTL && 'items-end text-right')}>
        {product.brand && (
          <p className="text-[8.5px] font-semibold uppercase tracking-[0.13em] text-[var(--color-text-subtle)] leading-none">
            {product.brand}
          </p>
        )}
        <Link
          href={pdpHref}
          className="text-[12px] font-[480] leading-[1.35] text-[var(--color-text-secondary)] line-clamp-2"
        >
          {name}
        </Link>
        <div className={cn('flex items-baseline gap-1.5', isRTL && 'flex-row-reverse')}>
          <span className="text-[13.5px] font-bold tracking-[-0.02em] text-[var(--color-cta)]">
            {formatPrice(product.price)}
          </span>
          {isOnSale && discount >= 5 && (
            <span className="text-[10px] text-[var(--color-text-subtle)] line-through tabular-nums">
              {formatPrice(product.originalPrice!)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

// ── Dot pagination ─────────────────────────────────────────────────────────────

function DotPagination({ total, active }: { total: number; active: number }) {
  const maxDots = 6;
  const count   = Math.min(total, maxDots);
  const dotIdx  = Math.min(Math.round((active / (total - 1)) * (count - 1)), count - 1);

  return (
    <div className="flex items-center justify-center gap-[5px] mt-3" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className="rounded-full transition-all duration-200"
          style={{
            width:      i === dotIdx ? 14 : 5,
            height:     5,
            background: i === dotIdx ? 'var(--color-text-primary)' : 'var(--color-surface-border)',
          }}
        />
      ))}
    </div>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function MiniCardSkeleton() {
  return (
    <div className="flex-none snap-start" style={{ width: CARD_W_MOBILE }}>
      <div className="rounded-[var(--radius-card)] skeleton" style={{ aspectRatio: '3/4' }} />
      <div className="mt-2.5 flex flex-col gap-2">
        <div className="h-[9px] w-[80%] rounded-full skeleton" />
        <div className="h-[11px] w-[55%] rounded-full skeleton" />
      </div>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

export default function SwipeProductRail({
  products,
  showRank       = false,
  trendingIds    = [],
  // viewerCountMap accepted for API compat — reserved for future live badges
  className,
}: SwipeProductRailProps) {
  const locale    = useLocale();
  const isRTL     = locale === 'ar';
  const trackRef  = useRef<HTMLDivElement>(null);

  const [activeIdx,   setActiveIdx]   = useState(0);
  const [quickBuy,    setQuickBuy]    = useState<Product | null>(null);

  const isLoading = !products || products.length === 0;

  // Update active card index on scroll
  const onScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const scrollLeft = Math.abs(el.scrollLeft);
    const idx = Math.round(scrollLeft / (CARD_W_MOBILE + 12)); // 12 = gap
    setActiveIdx(Math.min(idx, products.length - 1));
  }, [products.length]);

  return (
    <div className={cn('md:hidden', className)}>

      {/* Scroll track */}
      <div
        ref={trackRef}
        onScroll={onScroll}
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-hide"
        style={{
          scrollbarWidth:          'none',
          touchAction:             'pan-x',
          WebkitOverflowScrolling: 'touch',
          overscrollBehaviorX:     'contain',
          paddingLeft:             'var(--container-pad, 1.25rem)',
          paddingRight:            'var(--container-pad, 1.25rem)',
        }}
      >
        {isLoading
          ? Array.from({ length: 5 }).map((_, i) => <MiniCardSkeleton key={i} />)
          : products.map((p, i) => (
              <MiniCard
                key={p.id}
                product={p}
                index={i}
                rank={showRank ? i + 1 : undefined}
                isTrending={trendingIds.includes(p.id)}
                locale={locale}
                isRTL={isRTL}
                onLongPress={setQuickBuy}
              />
            ))}

        {/* End spacer */}
        <div className="flex-none w-1" aria-hidden="true" />
      </div>

      {/* Dot pagination */}
      {!isLoading && products.length > 2 && (
        <DotPagination total={products.length} active={activeIdx} />
      )}

      {/* Quick buy bottom sheet */}
      {quickBuy && (
        <MobileQuickBuy
          product={quickBuy}
          onClose={() => setQuickBuy(null)}
        />
      )}
    </div>
  );
}
