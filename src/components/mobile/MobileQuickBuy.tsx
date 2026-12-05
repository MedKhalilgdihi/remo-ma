'use client';

/**
 * MobileQuickBuy — Bottom-sheet quick purchase for mobile.
 * ─────────────────────────────────────────────────────────────────────────────
 * Triggered by a long-press or explicit "Quick Buy" action on a ProductCard.
 * Lets the user add to cart or go directly to checkout WITHOUT leaving the
 * current page (product rail, homepage section, category grid).
 *
 * Features:
 *  - Slides up from bottom with spring animation
 *  - Dismiss by: swipe-down, backdrop tap, or close button
 *  - Quantity selector (1–9)
 *  - "Ajouter au panier" (primary) — adds to store, shows success state
 *  - "Commander" (secondary) — goes straight to checkout with cart
 *  - COD badge — Moroccan trust signal always visible
 *  - Scarcity warning when stock is low
 *  - iOS safe-area aware
 */

import Image         from 'next/image';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { useState, useEffect, useRef, useCallback } from 'react';
import { X, Plus, Minus, ShieldCheck, Truck, Check, Package } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import type { Product } from '@/types';
import { useCartStore }    from '@/store/cartStore';
import { useToastStore }   from '@/store/toastStore';
import { BOTTOM_SHEET }    from '@/lib/mobile/config';
import { TRUST }            from '@/lib/brand/voice';

// ── Props ─────────────────────────────────────────────────────────────────────

export interface MobileQuickBuyProps {
  product:  Product;
  onClose:  () => void;
}

// ── Trust signals (Moroccan commerce) ────────────────────────────────────────

const TRUST_SIGNALS = [
  { icon: Package,     fr: TRUST.cod.short.fr,      ar: TRUST.cod.short.ar },
  { icon: Truck,       fr: TRUST.delivery.short.fr,  ar: TRUST.delivery.short.ar },
  { icon: ShieldCheck, fr: TRUST.returns.short.fr,   ar: TRUST.returns.short.ar },
];

// ── Component ─────────────────────────────────────────────────────────────────

export default function MobileQuickBuy({ product, onClose }: MobileQuickBuyProps) {
  const locale  = useLocale();
  const router  = useRouter();
  const isRTL   = locale === 'ar';

  const addItem    = useCartStore((s) => s.addItem);
  const pushToast  = useToastStore((s) => s.push);

  const name     = isRTL ? product.name.ar : product.name.fr;
  const image    = product.images[0];
  const isSoldOut = product.status === 'out_of_stock';
  const isOnSale  = !!product.originalPrice && product.originalPrice > product.price;
  const isLowStock = !isSoldOut && typeof product.stock === 'number' && product.stock <= 5;
  const trustItems = TRUST_SIGNALS.map(s => ({ icon: s.icon, text: isRTL ? s.ar : s.fr }));

  const [qty,      setQty]      = useState(1);
  const [added,    setAdded]    = useState(false);
  const [mounted,  setMounted]  = useState(false);

  // Drag-to-dismiss state
  const sheetRef    = useRef<HTMLDivElement>(null);
  const dragStartY  = useRef<number>(0);
  const currentDragY = useRef<number>(0);

  // Mount animation
  useEffect(() => {
    requestAnimationFrame(() => setMounted(true));
    // Lock body scroll while open
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const handleDismiss = useCallback(() => {
    setMounted(false);
    setTimeout(onClose, BOTTOM_SHEET.DISMISS_THRESHOLD + 50);
  }, [onClose]);

  // Touch-drag to dismiss
  const onTouchStart = useCallback((e: React.TouchEvent) => {
    dragStartY.current = e.touches[0].clientY;
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    const dy = e.touches[0].clientY - dragStartY.current;
    currentDragY.current = dy;
    if (dy > 0 && sheetRef.current) {
      sheetRef.current.style.transform = `translateY(${dy}px)`;
    }
  }, []);

  const onTouchEnd = useCallback(() => {
    if (currentDragY.current > BOTTOM_SHEET.DISMISS_THRESHOLD) {
      handleDismiss();
    } else if (sheetRef.current) {
      sheetRef.current.style.transform = '';
    }
    currentDragY.current = 0;
  }, [handleDismiss]);

  const handleAddToCart = useCallback(() => {
    if (added || isSoldOut) return;
    addItem(product, qty);
    setAdded(true);
    pushToast({
      type:    'cart',
      titleFr: 'Ajouté au panier !',
      titleAr: 'تمت الإضافة للسلة!',
      descFr:  name,
      descAr:  name,
      action:  { labelFr: 'Voir le panier', labelAr: 'عرض السلة', href: `/${locale}/cart` },
      duration: 4000,
    });
    setTimeout(() => {
      handleDismiss();
    }, 900);
  }, [added, isSoldOut, addItem, product, qty, pushToast, name, locale, handleDismiss]);

  const handleBuyNow = useCallback(() => {
    addItem(product, qty);
    handleDismiss();
    router.push(`/${locale}/checkout`);
  }, [addItem, product, qty, handleDismiss, router, locale]);

  return (
    <>
      {/* ── Backdrop ── */}
      <div
        className={cn(
          'md:hidden fixed inset-0 z-[60]',
          'bg-black transition-opacity duration-300',
          mounted ? 'opacity-45' : 'opacity-0',
        )}
        onClick={handleDismiss}
        aria-hidden="true"
      />

      {/* ── Sheet ── */}
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={isRTL ? 'شراء سريع' : 'Achat rapide'}
        dir={isRTL ? 'rtl' : 'ltr'}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        className={cn(
          'md:hidden fixed bottom-0 inset-x-0 z-[61]',
          'bg-white',
          'transition-transform duration-300 ease-out',
          mounted ? 'translate-y-0' : 'translate-y-full',
        )}
        style={{
          borderRadius: `${BOTTOM_SHEET.RADIUS}px ${BOTTOM_SHEET.RADIUS}px 0 0`,
          maxHeight:    `${BOTTOM_SHEET.MAX_HEIGHT_VH}vh`,
          overflowY:    'auto',
          willChange:   'transform',
        }}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1" aria-hidden="true">
          <div
            className="bg-[var(--color-surface-border)] rounded-full"
            style={{ width: BOTTOM_SHEET.HANDLE_W, height: BOTTOM_SHEET.HANDLE_H }}
          />
        </div>

        {/* Close button */}
        <button
          onClick={handleDismiss}
          aria-label={isRTL ? 'إغلاق' : 'Fermer'}
          className={cn(
            'absolute top-3 z-10',
            isRTL ? 'left-4' : 'right-4',
            'w-8 h-8 rounded-full bg-[var(--color-surface-muted)] flex items-center justify-center',
            'text-[var(--color-text-muted)] active:scale-90 transition-transform duration-100',
          )}
        >
          <X size={15} strokeWidth={2} />
        </button>

        {/* ── Content ── */}
        <div className="px-4 pb-4">

          {/* Product summary row */}
          <div className={cn('flex items-center gap-3 mb-4', isRTL && 'flex-row-reverse')}>
            {image?.url && (
              <div
                className="flex-none rounded-[var(--radius-md)] overflow-hidden bg-[var(--color-surface-muted)]"
                style={{ width: 72, height: 72 }}
              >
                <Image
              unoptimized
                  src={image.url}
                  alt={image.alt || name}
                  width={72}
                  height={72}
                  quality={65}
                  className="object-contain w-full h-full p-1.5"
                />
              </div>
            )}
            <div className={cn('flex-1 min-w-0', isRTL && 'text-right')}>
              <p className="text-[12px] text-[var(--color-text-subtle)] leading-none mb-1 truncate">
                {product.brand || (isRTL ? 'رمو' : 'Remo')}
              </p>
              <p className="text-[14px] font-[500] text-[var(--color-text-primary)] leading-[1.35] line-clamp-2">
                {name}
              </p>
              <div className={cn('flex items-baseline gap-2 mt-1.5', isRTL && 'flex-row-reverse')}>
                <span className="text-[18px] font-extrabold text-[var(--color-text-primary)] tabular-nums">
                  {formatPrice(product.price)}
                </span>
                {isOnSale && (
                  <span className="text-[12px] text-[var(--color-text-subtle)] line-through tabular-nums">
                    {formatPrice(product.originalPrice!)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Low stock warning */}
          {isLowStock && (
            <div className={cn(
              'flex items-center gap-2 mb-3 px-3 py-2 rounded-[var(--radius-md)] bg-[var(--color-scarcity-bg)]',
              isRTL && 'flex-row-reverse',
            )}>
              <span
                className="w-[6px] h-[6px] rounded-full bg-[var(--color-gold)] flex-none animate-pulse"
                aria-hidden="true"
              />
              <p className="text-[11.5px] font-semibold text-[var(--color-scarcity)]">
                {isRTL
                  ? `آخر ${product.stock} قطعة في المخزون`
                  : `Plus que ${product.stock} en stock — commandez vite`}
              </p>
            </div>
          )}

          {/* Quantity selector */}
          {!isSoldOut && (
            <div className={cn('flex items-center justify-between mb-4', isRTL && 'flex-row-reverse')}>
              <p className="text-[13px] font-semibold text-[var(--color-text-secondary)]">
                {isRTL ? 'الكمية' : 'Quantité'}
              </p>
              <div className={cn('flex items-center gap-0', 'border border-[var(--color-surface-border)] rounded-[var(--radius-md)] overflow-hidden')}>
                <button
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                  disabled={qty <= 1}
                  aria-label={isRTL ? 'تقليل' : 'Diminuer'}
                  className={cn(
                    'w-[44px] h-[44px] flex items-center justify-center',
                    'text-[var(--color-text-secondary)] active:bg-[var(--color-surface-muted)]',
                    'transition-colors duration-100 touch-manipulation',
                    qty <= 1 && 'opacity-30 pointer-events-none',
                  )}
                >
                  <Minus size={14} strokeWidth={2.5} />
                </button>
                <span
                  className="w-[40px] text-center text-[15px] font-bold tabular-nums select-none"
                  aria-live="polite"
                  aria-label={isRTL ? `الكمية: ${qty}` : `Quantité : ${qty}`}
                >
                  {qty}
                </span>
                <button
                  onClick={() => setQty(q => Math.min(9, q + 1))}
                  disabled={qty >= 9}
                  aria-label={isRTL ? 'زيادة' : 'Augmenter'}
                  className={cn(
                    'w-[44px] h-[44px] flex items-center justify-center',
                    'text-[var(--color-text-secondary)] active:bg-[var(--color-surface-muted)]',
                    'transition-colors duration-100 touch-manipulation',
                    qty >= 9 && 'opacity-30 pointer-events-none',
                  )}
                >
                  <Plus size={14} strokeWidth={2.5} />
                </button>
              </div>
            </div>
          )}

          {/* CTAs */}
          {isSoldOut ? (
            <div className="w-full h-[54px] rounded-[var(--radius-card)] bg-[var(--color-surface-muted)] flex items-center justify-center mb-3">
              <span className="text-[14px] font-bold text-[var(--color-text-subtle)]">
                {isRTL ? 'نفد المخزون' : 'Rupture de stock'}
              </span>
            </div>
          ) : (
            <div className={cn('flex gap-2.5 mb-3', isRTL && 'flex-row-reverse')}>
              {/* Commander (Buy Now) — ghost */}
              <button
                onClick={handleBuyNow}
                className={cn(
                  'flex-none flex items-center justify-center',
                  'h-[54px] px-5 rounded-[var(--radius-card)]',
                  'border-2 border-[var(--color-surface-border)]',
                  'text-[13px] font-bold text-[var(--color-text-secondary)]',
                  'active:scale-[0.97] transition-transform duration-100 touch-manipulation',
                  'whitespace-nowrap',
                )}
              >
                {isRTL ? 'اشتري الآن' : 'Commander'}
              </button>

              {/* Ajouter au panier — primary */}
              <button
                onClick={handleAddToCart}
                disabled={added}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2',
                  'h-[54px] rounded-[var(--radius-card)]',
                  'text-[14.5px] font-bold',
                  'active:scale-[0.97] transition-all duration-150 touch-manipulation',
                  'shadow-[0_4px_14px_rgba(0,0,0,0.22)]',
                  added
                    ? 'bg-[var(--color-success)] text-white'
                    : 'bg-[var(--color-cta)] text-white',
                )}
              >
                {added ? (
                  <>
                    <Check size={15} strokeWidth={2.5} />
                    {isRTL ? 'تمت الإضافة' : 'Ajouté !'}
                  </>
                ) : (
                  isRTL ? 'أضف للسلة' : 'Ajouter au panier'
                )}
              </button>
            </div>
          )}

          {/* Trust strip */}
          <div className={cn('flex gap-3 pt-3 border-t border-[var(--color-surface-muted)]', isRTL && 'flex-row-reverse')}>
            {trustItems.map(({ icon: Icon, text }) => (
              <div
                key={text}
                className={cn('flex-1 flex flex-col items-center gap-1 text-center')}
              >
                <Icon size={16} strokeWidth={1.8} className="text-[var(--color-success)] flex-none" />
                <span className="text-[9.5px] font-medium text-[var(--color-text-muted)] leading-tight">
                  {text}
                </span>
              </div>
            ))}
          </div>

        </div>

        {/* iOS safe area */}
        <div style={{ height: 'env(safe-area-inset-bottom, 0px)' }} />

      </div>
    </>
  );
}
