'use client';

/**
 * ProductCard v4 — Remo.ma Smart Commerce
 *
 * New in v4:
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
import { buildProductGalleryAlt } from '@/lib/iseo';
import Link  from 'next/link';
import dynamic from 'next/dynamic';
import { Plus, Check, Heart, Truck, Eye } from 'lucide-react';

const QuickViewModal = dynamic(() => import('@/components/product/QuickViewModal'), { ssr: false });
import { useLocale } from 'next-intl';
import { useState, useCallback } from 'react';
import { cn, getDiscountPercent, formatPrice } from '@/lib/utils';
import type { Product } from '@/types';
import { useCartStore } from '@/store/cartStore';
import { useToastStore } from '@/store/toastStore';
import { useWishlistStore } from '@/store/wishlistStore';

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
                  fill={filled || isHalf ? 'var(--color-gold)' : 'var(--color-surface-border)'}
                />
              </svg>
              {isHalf && (
                <svg
                  width="9" height="9" viewBox="0 0 14 14"
                  style={{ position: 'absolute', inset: 0, clipPath: 'inset(0 50% 0 0)' }}
                >
                  <path
                    d="M7 1.5l1.62 3.28 3.62.53-2.62 2.55.62 3.6L7 9.77l-3.24 1.69.62-3.6L1.76 5.31l3.62-.53L7 1.5z"
                    fill="var(--color-gold)"
                  />
                </svg>
              )}
            </span>
          );
        })}
      </div>
      {typeof count === 'number' && count > 0 && (
        <span className="text-[10px] tabular-nums text-[var(--color-text-subtle)]">({count})</span>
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
  const locale   = useLocale();
  const isRTL    = locale === 'ar';
  const name     = isRTL ? product.name.ar : product.name.fr;
  const pdpHref  = `/${locale}/product/${product.slug}`;
  const addItem      = useCartStore((s) => s.addItem);
  const pushToast    = useToastStore((s) => s.push);
  const toggleWish   = useWishlistStore((s) => s.toggle);
  const isWished     = useWishlistStore((s) => s.has(product.id));

  const image1 = product.images[0];
  const hasImage = !!image1?.url;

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

  // Wishlist — backed by persistent Zustand store
  const [wishedAnim, setWishedAnim] = useState(false);
  const [floatHeart, setFloatHeart] = useState(false);

  const handleWishlist = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const adding = !isWished;
    toggleWish(product);
    if (adding) {
      setWishedAnim(true);
      setFloatHeart(true);
      setTimeout(() => setWishedAnim(false), 400);
      setTimeout(() => setFloatHeart(false), 600);
      pushToast({
        type:    'wishlist',
        titleFr: 'Ajouté aux favoris',
        titleAr: 'تمت الإضافة للمفضلة',
        descFr:  name,
        descAr:  name,
        action:  { labelFr: 'Voir mes favoris', labelAr: 'عرض المفضلة', href: `/${locale}/wishlist` },
        duration: 3000,
      });
    }
  }, [isWished, toggleWish, product, pushToast, name, locale]);

  // Quick View modal state
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  // Quick-add — adds to cart + shows toast, user stays on the page
  const [quickAdded, setQuickAdded] = useState(false);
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
      duration: 4000,
    });
    setTimeout(() => setQuickAdded(false), 1100);
  }, [quickAdded, isSoldOut, addItem, product, pushToast, name, locale]);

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
          'relative overflow-hidden rounded-[var(--radius-lg)]',
          'border border-transparent',
          // Premium layered hover elevation
          'transition-all duration-300 ease-out',
          'group-hover:border-[var(--color-surface-border)]',
          'group-hover:shadow-[0_4px_8px_rgba(0,0,0,0.04),0_10px_28px_rgba(0,0,0,0.07),0_20px_48px_rgba(0,0,0,0.05)]',
          'group-hover:-translate-y-[2px]',
        )}
        style={{ backgroundColor: 'var(--color-surface-muted)' }}
      >

        {/* FIX: aspect-ratio moved to div wrapper — <a> tags collapse on mobile Safari */}
        <div
          className="relative"
          style={{ aspectRatio: '4/5' }}
        >
          <Link
            href={pdpHref}
            className="absolute inset-0"
            tabIndex={-1}
            aria-hidden="true"
          >
            {hasImage ? (
              <Image
                unoptimized
                src={image1.url}
                alt={buildProductGalleryAlt(product, 0, locale === 'ar' ? 'ar' : 'fr', image1.alt)}
                fill
                sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 280px"
                quality={70}
                className="object-contain p-3 sm:p-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                priority={priority}
              />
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
                'transition-opacity duration-[var(--duration-panel)]',
              )}
              style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.14) 0%, transparent 100%)' }}
              aria-hidden="true"
            />
          </Link>
        </div>

        {/* ── BADGES — top-start ── */}
        <div
          className={cn(
            'absolute top-2.5 z-10 flex flex-col gap-1.5 pointer-events-none',
            isRTL ? 'right-2.5' : 'left-2.5',
          )}
        >
          {isTrending && !isSoldOut && (
            <span className="inline-flex items-center gap-[4px] h-[20px] px-[8px] rounded-full text-[9px] font-black tracking-[0.01em] text-white leading-none bg-gradient-to-r from-[var(--color-primary)] to-[#ff6b35] shadow-[0_2px_8px_rgba(230,57,70,0.35)]">
              <span aria-hidden="true" style={{ fontSize: 9 }}>🔥</span>
              {isRTL ? 'رائج' : 'Trending'}
            </span>
          )}
          {!isTrending && showDiscount && (
            <span className="inline-flex items-center h-[20px] px-[8px] rounded-full text-[9.5px] font-black tracking-[0.015em] text-white leading-none bg-[var(--color-primary)] shadow-[0_2px_6px_rgba(230,57,70,0.28)]">
              {isRTL ? `خصم ${discount}%` : `-${discount}%`}
            </span>
          )}
          {!isTrending && !showDiscount && product.isNew && !isSoldOut && (
            <span className="inline-flex items-center h-[20px] px-[8px] rounded-full text-[9.5px] font-bold tracking-[0.015em] text-white leading-none bg-[var(--color-success)]">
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
                ? (isWished ? 'إزالة من المفضلة' : 'إضافة للمفضلة')
                : (isWished ? 'Retirer des favoris' : 'Ajouter aux favoris')
            }
            className={cn(
              'relative w-[32px] h-[32px] rounded-full flex items-center justify-center',
              'touch-manipulation',
              'transition-colors duration-200',
              isWished
                ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]'
                : 'bg-black/[0.07] text-[var(--color-text-muted)] hover:bg-black/[0.11] hover:text-[var(--color-text-secondary)]',
            )}
          >
            <Heart
              size={13}
              strokeWidth={isWished ? 0 : 2}
              className={cn(
                'transition-all duration-200',
                isWished && 'fill-[var(--color-primary)]',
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
              'bg-[var(--color-warning-bg)] text-[var(--color-scarcity)]',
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
            <button
              type="button"
              onClick={handleQuickAdd}
              className={cn(
                'flex items-center justify-center gap-[6px]',
                'mx-2.5 mb-2.5 w-[calc(100%-20px)] h-[38px] rounded-[var(--radius-md)]',
                'bg-[var(--color-cta)] text-white',
                'text-[11.5px] font-semibold tracking-[-0.01em]',
                'shadow-[0_4px_16px_rgba(0,0,0,0.20)]',
                'hover:bg-[#222] transition-colors duration-150',
                'translate-y-[8px] opacity-0',
                'group-hover:translate-y-0 group-hover:opacity-100',
                'transition-all duration-[var(--duration-hover)] ease-out',
                'cursor-pointer',
              )}
            >
              {quickAdded ? (
                <Check size={12} strokeWidth={2.5} className="animate-quick-add-flash" aria-hidden="true" />
              ) : (
                <Plus size={11} strokeWidth={2.5} aria-hidden="true" />
              )}
              {quickAdded
                ? (isRTL ? 'تمت الإضافة ✓' : 'Ajouté ✓')
                : (isRTL ? 'إضافة للسلة' : 'Ajouter au panier')}
            </button>
          </div>
        )}

        {/* ── MOBILE QUICK-ADD pill — always visible ── */}
        {!isSoldOut && (
          <button
            type="button"
            aria-label={isRTL ? 'إضافة للسلة' : 'Ajouter'}
            onClick={handleQuickAdd}
            className={cn(
              'absolute bottom-2.5 z-10 md:hidden',
              isRTL ? 'left-2.5' : 'right-2.5',
              'w-[36px] h-[36px] rounded-full',
              'flex items-center justify-center',
              'touch-manipulation select-none cursor-pointer',
              'shadow-[0_2px_10px_rgba(0,0,0,0.22)]',
              'active:scale-90 transition-all duration-100',
              quickAdded
                ? 'bg-emerald-600 text-white'
                : 'bg-[var(--color-cta)]/85 backdrop-blur-[6px] text-white',
            )}
          >
            {quickAdded ? (
              <Check size={13} strokeWidth={2.5} className="animate-quick-add-flash" aria-hidden="true" />
            ) : (
              <Plus size={14} strokeWidth={2.4} aria-hidden="true" />
            )}
          </button>
        )}

        {/* ── QUICK VIEW button — desktop, appears on hover ── */}
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); setQuickViewOpen(true); }}
          aria-label={isRTL ? 'عرض سريع' : 'Aperçu rapide'}
          className={cn(
            'absolute bottom-2.5 z-20 hidden md:flex items-center gap-[5px]',
            isRTL ? 'right-2.5' : 'left-2.5',
            'h-[28px] px-2.5 rounded-full',
            'bg-white/90 backdrop-blur-[6px] text-[#444]',
            'text-[10px] font-semibold',
            'shadow-[0_2px_8px_rgba(0,0,0,0.14)]',
            'opacity-0 translate-y-1',
            'group-hover:opacity-100 group-hover:translate-y-0',
            'transition-all duration-200',
            'cursor-pointer',
            // Hide when desktop ATC is visible (they share the bottom space)
            'group-hover:bottom-[52px]',
          )}
        >
          <Eye size={11} strokeWidth={2} />
          {isRTL ? 'عرض سريع' : 'Aperçu'}
        </button>

      </div>{/* end image frame */}

      {/* Quick View Modal */}
      {quickViewOpen && (
        <QuickViewModal product={product} onClose={() => setQuickViewOpen(false)} />
      )}

      {/* ── INFO AREA ─────────────────────────────────────────────────────── */}
      <div className={cn('mt-3 flex flex-col gap-[5px]', isRTL && 'items-end text-right')}>

        {/* Rank */}
        {rank && (
          <span className={cn(
            'self-start text-[9px] font-black uppercase tracking-[0.14em] leading-none',
            rank <= 3 ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-subtle)]',
          )}>
            #{rank}
          </span>
        )}

        {/* Brand */}
        {product.brand && (
          <p className="text-[9.5px] font-semibold uppercase tracking-[0.13em] text-[var(--color-text-subtle)] leading-none">
            {product.brand}
          </p>
        )}

        {/* Name */}
        <Link
          href={pdpHref}
          className={cn(
            'text-[13px] font-[480] leading-[1.4] tracking-[-0.005em]',
            'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors duration-200',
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
              <span className="text-[10px] text-[var(--color-text-subtle)] tabular-nums leading-none">
                {isRTL
                  ? `${stockSold!.toLocaleString('fr-MA')}+ مبيع`
                  : `${stockSold!.toLocaleString('fr-MA')}+ vendus`}
              </span>
            )}
          </div>
        )}

        {/* Price */}
        <div className={cn('flex items-baseline gap-[8px] mt-[1px]', isRTL && 'flex-row-reverse')}>
          <span className="text-[15px] font-bold tracking-[-0.025em] text-[var(--color-text-primary)]">
            {formatPrice(product.price)}
          </span>
          {isOnSale && discount >= 5 && (
            <span className="text-[11px] text-[var(--color-text-subtle)] line-through tabular-nums font-normal">
              {formatPrice(product.originalPrice!)}
            </span>
          )}
        </div>

        {/* Savings */}
        {showSavings && (
          <p className="text-[10px] font-semibold text-[var(--color-success)] leading-none">
            {isRTL
              ? `وفر ${formatPrice(savings)}`
              : `Économisez ${formatPrice(savings)}`}
          </p>
        )}

        {/* Scarcity */}
        {showScarcity && (
          <p className={cn(
            'text-[10.5px] font-semibold leading-none',
            product.stock! <= 2 ? 'text-[var(--color-primary)]' : 'text-[var(--color-scarcity)]',
          )}>
            {product.stock! <= 2 && (
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--color-primary)] me-1 mb-[1px] animate-pulse" aria-hidden="true" />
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
              className="w-[6px] h-[6px] rounded-full bg-[var(--color-primary)] flex-none animate-pulse"
              aria-hidden="true"
            />
            <span className="text-[10px] text-[var(--color-text-subtle)] leading-none tabular-nums">
              {isRTL
                ? `${viewerCount} يشاهد الآن`
                : `${viewerCount} regardent`}
            </span>
          </div>
        )}

        {/* Delivery estimate */}
        {showDelivery && !isSoldOut && (
          <div className={cn('flex items-center gap-1', isRTL && 'flex-row-reverse')}>
            <Truck size={9} strokeWidth={1.8} className="text-[var(--color-text-subtle)] flex-none" aria-hidden="true" />
            <span className="text-[10px] text-[var(--color-text-subtle)] leading-none">
              {isRTL ? 'توصيل 2–4 أيام' : 'Livré en 2–4 jours'}
            </span>
          </div>
        )}

        {/* Stock progress bar */}
        {showStockBar && typeof stockSold === 'number' && stockSold >= 10 && (
          <div className="mt-0.5 space-y-[3px]">
            <div className="h-[3px] rounded-full bg-[var(--color-surface-border)] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[var(--color-success)] via-[#F4A261] to-[var(--color-primary)]"
                style={{
                  width:      `${stockBarFill}%`,
                  transition: 'width 0.8s cubic-bezier(0.22,1,0.36,1)',
                  backgroundSize: '200% 100%',
                  backgroundPosition: `${stockBarFill}% center`,
                }}
              />
            </div>
            <p className="text-[9.5px] font-semibold text-[var(--color-scarcity)]">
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
