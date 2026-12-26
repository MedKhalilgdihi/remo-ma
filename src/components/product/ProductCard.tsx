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

import { buildProductGalleryAlt } from '@/lib/iseo/alt-text';
import Link  from '@/components/ui/ShopLink';
import TileImage from '@/components/ui/TileImage';
import dynamic from 'next/dynamic';
import { Check, Truck } from 'lucide-react';
import { SpriteIcon } from '@/components/ui/IconSprite';

const QuickViewModal = dynamic(() => import('@/components/product/QuickViewModal'), { ssr: false });
import { useLocale } from 'next-intl';
import { useState, useCallback } from 'react';
import { cn, getDiscountPercent, formatPrice } from '@/lib/utils';
import type { Product } from '@/types';
import { DELIVERY_DAYS_TYPICAL } from '@/lib/geo/facts';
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
  // isTrending is accepted for API compatibility but no longer rendered:
  // the "Trending 🔥" badge was not backed by real trend data.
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

  // Styles: app/components.css (".pc…"). A page shows up to 48 cards, so the
  // class lists live there once instead of 2.5 KB in every card.
  const badge = isSoldOut
    ? { style: 'pc-badge-out',  text: isRTL ? 'نفذ' : 'Épuisé' }
    : showDiscount
      ? { style: 'pc-badge-sale', text: isRTL ? `خصم ${discount}%` : `-${discount}%` }
      : product.isNew
        ? { style: 'pc-badge-new', text: isRTL ? 'جديد' : 'Nouveau' }
        : null;

  return (
    <article className={cn('group pc', isSoldOut && 'opacity-55', className)}>

      <div className="pc-frame">
        {/* aspect-ratio is on this div: <a> tags collapse on mobile Safari */}
        <div className="pc-photo">
          <Link href={pdpHref} tabIndex={-1} aria-hidden="true">
            {hasImage ? (
              <TileImage
                src={image1.url}
                alt={buildProductGalleryAlt(product, 0, locale === 'ar' ? 'ar' : 'fr', image1.alt)}
                sizes="(max-width: 639px) 46vw, (max-width: 1023px) 31vw, 280px"
                quality={70}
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
          </Link>
        </div>

        {badge && (
          <div className="pc-badges">
            <span className={`pc-badge ${badge.style}`}>{badge.text}</span>
          </div>
        )}

        <div className="pc-wish">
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
            className={isWished ? 'is-on' : undefined}
          >
            <SpriteIcon name="heart" size={13} strokeWidth={isWished ? 0 : 2} className={wishedAnim ? 'animate-heart-pop' : undefined} />
          </button>
        </div>

        {/* Best-seller chip — bottom-start */}
        {product.isBestSeller && !isSoldOut && !showScarcity && (
          <span className="absolute bottom-2.5 start-2.5 z-10 pointer-events-none inline-flex items-center h-[18px] px-[7px] rounded-full text-[8.5px] font-bold tracking-[0.04em] leading-none bg-[var(--color-warning-bg)] text-[var(--color-scarcity)]">
            {isRTL ? 'الأكثر مبيعاً' : 'Meilleure vente'}
          </span>
        )}

        {/* Add to cart: a bar on hover on desktop, a round button on phones */}
        {!isSoldOut && (
          <>
            <div className="pc-add-bar">
              <button type="button" onClick={handleQuickAdd}>
                {quickAdded
                  ? <Check size={12} strokeWidth={2.5} className="animate-quick-add-flash" aria-hidden="true" />
                  : <SpriteIcon name="plus" size={11} strokeWidth={2.5} />}
                {quickAdded
                  ? (isRTL ? 'تمت الإضافة ✓' : 'Ajouté ✓')
                  : (isRTL ? 'إضافة للسلة' : 'Ajouter au panier')}
              </button>
            </div>
            <button
              type="button"
              aria-label={isRTL ? 'إضافة للسلة' : 'Ajouter'}
              onClick={handleQuickAdd}
              className={quickAdded ? 'pc-add is-on' : 'pc-add'}
            >
              {quickAdded
                ? <Check size={13} strokeWidth={2.5} className="animate-quick-add-flash" aria-hidden="true" />
                : <SpriteIcon name="plus" size={14} strokeWidth={2.4} />}
            </button>
          </>
        )}

        {/* Quick view — desktop, on hover, above the "add to cart" bar */}
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); setQuickViewOpen(true); }}
          aria-label={isRTL ? 'عرض سريع' : 'Aperçu rapide'}
          className="pc-view"
        >
          <SpriteIcon name="eye" size={11} />
          {isRTL ? 'عرض سريع' : 'Aperçu'}
        </button>
      </div>

      {/* Quick View Modal */}
      {quickViewOpen && (
        <QuickViewModal product={product} onClose={() => setQuickViewOpen(false)} />
      )}

      {/* ── INFO AREA ─────────────────────────────────────────────────────── */}
      {/* Direction comes from the page `dir` — no items-end/row-reverse hacks
          (they pushed Arabic text to the wrong side). */}
      <div className="pc-info">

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
<Link href={pdpHref} className="pc-name">{name}</Link>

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
        <div className="pc-price">
          <b>{formatPrice(product.price)}</b>
          {isOnSale && discount >= 5 && <del>{formatPrice(product.originalPrice!)}</del>}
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
            product.stock! <= 2 ? 'text-[var(--color-sale)]' : 'text-[var(--color-scarcity)]',
          )}>
            {product.stock! <= 2 && (
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--color-sale)] me-1 mb-[1px] animate-pulse" aria-hidden="true" />
            )}
            {isRTL
              ? `آخر ${product.stock} في المخزون`
              : `Plus que ${product.stock} en stock`}
          </p>
        )}

        {/* Viewer count */}
        {typeof viewerCount === 'number' && viewerCount > 0 && !isSoldOut && (
          <div className="flex items-center gap-[5px]">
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
          <div className="flex items-center gap-1">
            <Truck size={9} strokeWidth={1.8} className="text-[var(--color-text-subtle)] flex-none" aria-hidden="true" />
            <span className="text-[10px] text-[var(--color-text-subtle)] leading-none">
              {isRTL
                ? `توصيل ${DELIVERY_DAYS_TYPICAL.min}–${DELIVERY_DAYS_TYPICAL.max} أيام`
                : `Livré en ${DELIVERY_DAYS_TYPICAL.min}–${DELIVERY_DAYS_TYPICAL.max} jours`}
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
