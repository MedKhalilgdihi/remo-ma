'use client';

/**
 * ProductCard v4 — Remo.ma Smart Commerce
 *
 * New in v4:
 *  + Hover secondary image (crossfade to images[1] if exists)
 *  + Animated ATC: idle → success checkmark → reset (900 ms)
 *  + Wishlist burst: heartPop keyframe + floating ♥ particle
 *  + Stock progress bar (when showStockBar=true)
 *  + Delivery estimate chip below price
 *  + Viewer count with pulsing dot
 *  + Premium layered shadow on hover
 *  + Mobile: larger touch targets, touch-manipulation, visible quick-add
 *
 * Design principles preserved:
 *  - Image is the hero
 *  - No red prices — hierarchy through weight + size
 *  - Max 1 badge at once
 *  - No heavy motion — all transitions ≤ 350 ms CSS
 */

import Image from 'next/image';
import Link  from 'next/link';
import { Plus, Check, Heart, Truck } from 'lucide-react';
import { useLocale } from 'next-intl';
import { useState, useCallback } from 'react';
import { cn, getDiscountPercent, formatPrice } from '@/lib/utils';
import type { Product } from '@/types';
import { getAddToCartUrl } from '@/lib/woocommerce.client';

// ── Props ─────────────────────────────────────────────────────────────────────

export interface ProductCardProps {
  product:             Product;
  className?:          string;
  priority?:           boolean;
  showStockBar?:       boolean;
  stockSold?:          number;
  alwaysShowDiscount?: boolean;
  rank?:               number;
  isTrending?:         boolean;
  viewerCount?:        number;
  showDelivery?:       boolean;
}

// ── Star row ──────────────────────────────────────────────────────────────────

function StarRow({ rating, count }: { rating: number; count?: number }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.4;
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-[2px]" aria-label={`${rating} / 5`}>
        {Array.from({ length: 5 }, (_, i) => {
          const filled = i < full;
          const isHalf = !filled && i === full && half;
          return (
            <span
              key={i}
              aria-hidden="true"
              style={{
                display:   'inline-block',
                width:     9,
                height:    9,
                position:  'relative',
                animation: `starReveal 0.35s ${i * 0.06}s cubic-bezier(0.34,1.56,0.64,1) both`,
              }}
            >
              <svg width="9" height="9" viewBox="0 0 14 14" style={{ position: 'absolute', inset: 0 }}>
                <path
                  d="M7 1.5l1.62 3.28 3.62.53-2.62 2.55.62 3.6L7 9.77l-3.24 1.69.62-3.6L1.76 5.31l3.62-.53L7 1.5z"
                  fill={filled || isHalf ? '#F0A800' : '#DEDAD4'}
                />
              </svg>
              {isHalf && (
                <svg
                  width="9" height="9" viewBox="0 0 14 14"
                  style={{ position: 'absolute', inset: 0, clipPath: 'inset(0 50% 0 0)' }}
                >
                  <path
                    d="M7 1.5l1.62 3.28 3.62.53-2.62 2.55.62 3.6L7 9.77l-3.24 1.69.62-3.6L1.76 5.31l3.62-.53L7 1.5z"
                    fill="#F0A800"
                  />
                </svg>
              )}
            </span>
          );
        })}
      </div>
      {typeof count === 'number' && count > 0 && (
        <span className="text-[10px] tabular-nums text-[#B8B3AC]">({count})</span>
      )}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function ProductCard({
  product,
  className,
  priority           = false,
  showStockBar       = false,
  stockSold,
  alwaysShowDiscount = false,
  rank,
  isTrending         = false,
  viewerCount,
  showDelivery       = false,
}: ProductCardProps) {
  const locale  = useLocale();
  const isRTL   = locale === 'ar';
  const name    = isRTL ? product.name.ar : product.name.fr;
  const pdpHref = `/${locale}/product/${product.slug}`;
  const cartHref = getAddToCartUrl(product.id);

  const image1 = product.images[0];
  const image2 = product.images[1];
  const hasImage     = !!image1?.url;
  const hasSecondImg = !!image2?.url;

  const isOnSale  = !!product.originalPrice && product.originalPrice > product.price;
  const discount  = isOnSale ? getDiscountPercent(product.originalPrice!, product.price) : 0;
  const isSoldOut = product.status === 'out_of_stock';
  const savings   = isOnSale && product.originalPrice ? product.originalPrice - product.price : 0;

  const badgeThreshold  = alwaysShowDiscount ? 5 : 10;
  const showDiscount    = !isSoldOut && isOnSale && discount >= badgeThreshold;
  const showSavings     = !isSoldOut && savings >= 20;
  const showScarcity    = !isSoldOut && typeof product.stock === 'number'
                            && product.stock > 0 && product.stock <= 5;
  const showSoldCount   = typeof stockSold === 'number' && stockSold >= 10;

  const hue = (product.id.charCodeAt(0) * 41) % 360;

  // Stock bar calculation
  const stockBarFill = (() => {
    if (!showStockBar || typeof stockSold !== 'number') return 0;
    const total = stockSold + (product.stock ?? 0);
    if (total === 0) return 0;
    return Math.min(97, Math.round((stockSold / total) * 100));
  })();

  // Wishlist
  const [wished, setWished]           = useState(false);
  const [wishedAnim, setWishedAnim]   = useState(false);
  const [floatHeart, setFloatHeart]   = useState(false);

  const handleWishlist = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const next = !wished;
    setWished(next);
    if (next) {
      setWishedAnim(true);
      setFloatHeart(true);
      setTimeout(() => setWishedAnim(false), 400);
      setTimeout(() => setFloatHeart(false), 600);
    }
  }, [wished]);

  // Quick-add feedback
  const [quickAdded, setQuickAdded] = useState(false);
  const handleQuickAdd = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (quickAdded) return;
    setQuickAdded(true);
    setTimeout(() => setQuickAdded(false), 1100);
  }, [quickAdded]);

  return (
    <article
      className={cn(
        'group relative flex flex-col',
        isSoldOut && 'opacity-55',
        className,
      )}
    >

      {/* ── IMAGE FRAME ──────────────────────────────────────────────────── */}
      <div
        className={cn(
          'relative overflow-hidden rounded-[18px]',
          'border border-transparent',
          // Premium layered hover elevation
          'transition-all duration-300 ease-out',
          'group-hover:border-[#E2DED8]',
          'group-hover:shadow-[0_4px_8px_rgba(0,0,0,0.04),0_10px_28px_rgba(0,0,0,0.07),0_20px_48px_rgba(0,0,0,0.05)]',
          'group-hover:-translate-y-[2px]',
        )}
        style={{ backgroundColor: '#F8F7F5' }}
      >

        {/* PDP link wraps image area */}
        <Link
          href={pdpHref}
          className="block relative"
          style={{ aspectRatio: '4/5' }}
          tabIndex={-1}
          aria-hidden="true"
        >
          {hasImage ? (
            <>
              {/* Primary image */}
              <Image
                src={image1.url}
                alt={image1.alt || name}
                fill
                sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 280px"
                className={cn(
                  'object-contain p-3 sm:p-4',
                  'transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                  hasSecondImg
                    ? 'group-hover:opacity-0 group-hover:scale-[1.04]'
                    : 'group-hover:scale-[1.05]',
                )}
                priority={priority}
              />

              {/* Secondary image — crossfades in on hover */}
              {hasSecondImg && (
                <Image
                  src={image2.url}
                  alt={image2.alt || name}
                  fill
                  sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 280px"
                  className={cn(
                    'object-contain p-3 sm:p-4',
                    'absolute inset-0',
                    'transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                    'opacity-0 scale-[1.04]',
                    'group-hover:opacity-100 group-hover:scale-[1.0]',
                  )}
                  priority={false}
                />
              )}
            </>
          ) : (
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(140deg, hsl(${hue} 12% 91%) 0%, hsl(${(hue + 40) % 360} 16% 85%) 100%)`,
              }}
            />
          )}

          {/* Bottom vignette on hover */}
          <div
            className={cn(
              'absolute inset-x-0 bottom-0 pointer-events-none rounded-b-[18px]',
              'h-[45%] opacity-0 group-hover:opacity-100',
              'transition-opacity duration-350',
            )}
            style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.14) 0%, transparent 100%)' }}
            aria-hidden="true"
          />
        </Link>

        {/* ── BADGES — top-start ── */}
        <div
          className={cn(
            'absolute top-2.5 z-10 flex flex-col gap-1.5 pointer-events-none',
            isRTL ? 'right-2.5' : 'left-2.5',
          )}
        >
          {isTrending && !isSoldOut && (
            <span className="inline-flex items-center gap-[4px] h-[20px] px-[8px] rounded-full text-[9px] font-black tracking-[0.01em] text-white leading-none bg-gradient-to-r from-[#E63946] to-[#ff6b35] shadow-[0_2px_8px_rgba(230,57,70,0.35)]">
              <span aria-hidden="true" style={{ fontSize: 9 }}>🔥</span>
              {isRTL ? 'رائج' : 'Trending'}
            </span>
          )}
          {!isTrending && showDiscount && (
            <span className="inline-flex items-center h-[20px] px-[8px] rounded-full text-[9.5px] font-black tracking-[0.015em] text-white leading-none bg-[#E63946] shadow-[0_2px_6px_rgba(230,57,70,0.28)]">
              {isRTL ? `خصم ${discount}%` : `-${discount}%`}
            </span>
          )}
          {!isTrending && !showDiscount && product.isNew && !isSoldOut && (
            <span className="inline-flex items-center h-[20px] px-[8px] rounded-full text-[9.5px] font-bold tracking-[0.015em] text-white leading-none bg-[#2D9A60]">
              {isRTL ? 'جديد' : 'New'}
            </span>
          )}
          {isSoldOut && (
            <span className="inline-flex items-center h-[20px] px-[8px] rounded-full text-[9.5px] font-bold tracking-[0.02em] leading-none bg-black/70 text-white backdrop-blur-[4px]">
              {isRTL ? 'نفذ' : 'Épuisé'}
            </span>
          )}
        </div>

        {/* ── WISHLIST — top-end, with burst animation ── */}
        <div
          className={cn(
            'absolute top-2.5 z-10',
            isRTL ? 'left-2.5' : 'right-2.5',
          )}
        >
          {/* Floating heart particle */}
          {floatHeart && (
            <span
              aria-hidden="true"
              className="absolute top-0 left-1/2 text-[11px] animate-heart-float pointer-events-none select-none leading-none"
            >
              ♥
            </span>
          )}

          <button
            onClick={handleWishlist}
            aria-label={
              isRTL
                ? (wished ? 'إزالة من المفضلة' : 'إضافة للمفضلة')
                : (wished ? 'Retirer des favoris' : 'Ajouter aux favoris')
            }
            className={cn(
              'relative w-[32px] h-[32px] rounded-full flex items-center justify-center',
              'touch-manipulation',
              'transition-colors duration-200',
              wished
                ? 'bg-[#E63946]/10 text-[#E63946]'
                : 'bg-black/[0.07] text-[#8C8680] hover:bg-black/[0.11] hover:text-[#555]',
            )}
          >
            <Heart
              size={13}
              strokeWidth={wished ? 0 : 2}
              className={cn(
                'transition-all duration-200',
                wished && 'fill-[#E63946]',
                wishedAnim && 'animate-heart-pop',
              )}
            />
          </button>
        </div>

        {/* Best-seller chip — bottom-start */}
        {product.isBestSeller && !isSoldOut && !showScarcity && (
          <span
            className={cn(
              'absolute bottom-2.5 z-10 pointer-events-none',
              isRTL ? 'right-2.5' : 'left-2.5',
              'inline-flex items-center h-[18px] px-[7px]',
              'rounded-full text-[8.5px] font-bold tracking-[0.04em] leading-none',
              'bg-[#FFF3CD] text-[#92690A]',
            )}
          >
            {isRTL ? 'الأكثر مبيعاً' : 'Best Seller'}
          </span>
        )}

        {/* ── DESKTOP HOVER CTA ── */}
        {!isSoldOut && (
          <div
            className={cn(
              'absolute inset-x-0 bottom-0 hidden md:block z-20',
              'pointer-events-none group-hover:pointer-events-auto',
            )}
          >
            <a
              href={cartHref}
              onClick={handleQuickAdd}
              className={cn(
                'flex items-center justify-center gap-[6px]',
                'mx-2.5 mb-2.5 w-[calc(100%-20px)] h-[38px] rounded-[11px]',
                'bg-[#0F0F0F] text-white',
                'text-[11.5px] font-semibold tracking-[-0.01em]',
                'shadow-[0_4px_16px_rgba(0,0,0,0.20)]',
                'hover:bg-[#222] transition-colors duration-150',
                'translate-y-[8px] opacity-0',
                'group-hover:translate-y-0 group-hover:opacity-100',
                'transition-all duration-250 ease-out',
              )}
            >
              {quickAdded ? (
                <Check size={12} strokeWidth={2.5} className="animate-quick-add-flash" aria-hidden="true" />
              ) : (
                <Plus size={11} strokeWidth={2.5} aria-hidden="true" />
              )}
              {quickAdded
                ? (isRTL ? 'تمت الإضافة' : 'Ajouté !')
                : (isRTL ? 'إضافة للسلة' : 'Ajouter au panier')}
            </a>
          </div>
        )}

        {/* ── MOBILE QUICK-ADD pill — always visible ── */}
        {!isSoldOut && (
          <a
            href={cartHref}
            aria-label={isRTL ? 'إضافة للسلة' : 'Ajouter'}
            onClick={handleQuickAdd}
            className={cn(
              'absolute bottom-2.5 z-10 md:hidden',
              isRTL ? 'left-2.5' : 'right-2.5',
              'w-[36px] h-[36px] rounded-full',
              'flex items-center justify-center',
              'touch-manipulation select-none',
              'shadow-[0_2px_10px_rgba(0,0,0,0.22)]',
              'active:scale-90 transition-all duration-100',
              quickAdded
                ? 'bg-emerald-600 text-white'
                : 'bg-[#0F0F0F]/85 backdrop-blur-[6px] text-white',
            )}
          >
            {quickAdded ? (
              <Check size={13} strokeWidth={2.5} className="animate-quick-add-flash" aria-hidden="true" />
            ) : (
              <Plus size={14} strokeWidth={2.4} aria-hidden="true" />
            )}
          </a>
        )}

      </div>{/* end image frame */}

      {/* ── INFO AREA ─────────────────────────────────────────────────────── */}
      <div className={cn('mt-3 flex flex-col gap-[5px]', isRTL && 'items-end text-right')}>

        {/* Rank */}
        {rank && (
          <span className={cn(
            'self-start text-[9px] font-black uppercase tracking-[0.14em] leading-none',
            rank <= 3 ? 'text-[#B08850]' : 'text-[#C4BFBB]',
          )}>
            #{rank}
          </span>
        )}

        {/* Brand */}
        {product.brand && (
          <p className="text-[9.5px] font-semibold uppercase tracking-[0.13em] text-[#C4BFBB] leading-none">
            {product.brand}
          </p>
        )}

        {/* Name */}
        <Link
          href={pdpHref}
          className={cn(
            'text-[13px] font-[480] leading-[1.4] tracking-[-0.005em]',
            'text-[#2A2A2A] hover:text-[#0F0F0F] transition-colors duration-200',
            'line-clamp-2',
          )}
        >
          {name}
        </Link>

        {/* Rating + sold count */}
        {(typeof product.rating === 'number' && product.rating > 0 || showSoldCount) && (
          <div className="flex items-center gap-2 flex-wrap">
            {typeof product.rating === 'number' && product.rating > 0 && (
              <StarRow rating={product.rating} count={product.reviewCount} />
            )}
            {showSoldCount && (
              <span className="text-[10px] text-[#B8B3AC] tabular-nums leading-none">
                {isRTL
                  ? `${stockSold!.toLocaleString('fr-MA')}+ مبيع`
                  : `${stockSold!.toLocaleString('fr-MA')}+ vendus`}
              </span>
            )}
          </div>
        )}

        {/* Price */}
        <div className={cn('flex items-baseline gap-[8px] mt-[1px]', isRTL && 'flex-row-reverse')}>
          <span className="text-[15px] font-bold tracking-[-0.025em] text-[#0F0F0F]">
            {formatPrice(product.price)}
          </span>
          {isOnSale && discount >= 5 && (
            <span className="text-[11px] text-[#C4BFBB] line-through tabular-nums font-normal">
              {formatPrice(product.originalPrice!)}
            </span>
          )}
        </div>

        {/* Savings */}
        {showSavings && (
          <p className="text-[10px] font-semibold text-[#2D9A60] leading-none">
            {isRTL
              ? `وفر ${formatPrice(savings)}`
              : `Économisez ${formatPrice(savings)}`}
          </p>
        )}

        {/* Scarcity */}
        {showScarcity && (
          <p className={cn(
            'text-[10.5px] font-semibold leading-none',
            product.stock! <= 2 ? 'text-[#E63946]' : 'text-[#C4892A]',
          )}>
            {product.stock! <= 2 && (
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#E63946] me-1 mb-[1px] animate-pulse" aria-hidden="true" />
            )}
            {isRTL
              ? `آخر ${product.stock} في المخزون`
              : `Plus que ${product.stock} en stock`}
          </p>
        )}

        {/* Viewer count */}
        {typeof viewerCount === 'number' && viewerCount > 0 && !isSoldOut && (
          <div className={cn('flex items-center gap-[5px]', isRTL && 'flex-row-reverse')}>
            <span
              className="w-[6px] h-[6px] rounded-full bg-[#E63946] flex-none animate-pulse"
              aria-hidden="true"
            />
            <span className="text-[10px] text-[#B8B3AC] leading-none tabular-nums">
              {isRTL
                ? `${viewerCount} يشاهد الآن`
                : `${viewerCount} regardent`}
            </span>
          </div>
        )}

        {/* Delivery estimate */}
        {showDelivery && !isSoldOut && (
          <div className={cn('flex items-center gap-1', isRTL && 'flex-row-reverse')}>
            <Truck size={9} strokeWidth={1.8} className="text-[#C4BFBB] flex-none" aria-hidden="true" />
            <span className="text-[10px] text-[#C4BFBB] leading-none">
              {isRTL ? 'توصيل 2–4 أيام' : 'Livré en 2–4 jours'}
            </span>
          </div>
        )}

        {/* Stock progress bar */}
        {showStockBar && typeof stockSold === 'number' && stockSold >= 10 && (
          <div className="mt-0.5 space-y-[3px]">
            <div className="h-[3px] rounded-full bg-[#ECEAE7] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2D9A60] via-[#F4A261] to-[#E63946]"
                style={{
                  width:      `${stockBarFill}%`,
                  transition: 'width 0.8s cubic-bezier(0.22,1,0.36,1)',
                  backgroundSize: '200% 100%',
                  backgroundPosition: `${stockBarFill}% center`,
                }}
              />
            </div>
            <p className="text-[9.5px] font-semibold text-[#C4892A]">
              {isRTL
                ? `${stockSold.toLocaleString('fr-MA')} تم البيع مؤخراً`
                : `${stockSold.toLocaleString('fr-MA')} vendus récemment`}
            </p>
          </div>
        )}

      </div>{/* end info */}
    </article>
  );
}
