'use client';

/**
 * QuickViewModal — Achat rapide sans quitter la page.
 *
 * Triggered from ProductCard (eye icon on hover).
 * Shows: images, name, price, rating, ATC button, link to full PDP.
 * Mobile: slides up as a bottom sheet.
 * Desktop: centered modal with backdrop.
 */

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link  from '@/components/ui/ShopLink';
import { X, ShoppingBag, ArrowRight, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLocale } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { cn, formatPrice } from '@/lib/utils';
import { useCartStore }    from '@/store/cartStore';
import { useToastStore }   from '@/store/toastStore';
import { trackViewItem }   from '@/lib/analytics';
import type { Product }    from '@/types';
import { DELIVERY_DAYS_TYPICAL } from '@/lib/geo/facts';

interface QuickViewModalProps {
  product:  Product | null;
  onClose:  () => void;
}

export default function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const locale     = useLocale();
  const isRTL      = locale === 'ar';
  const addItem    = useCartStore((s) => s.addItem);
  const pushToast  = useToastStore((s) => s.push);
  const [imgIdx, setImgIdx] = useState(0);
  const [added, setAdded]   = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  // Reset image index when product changes
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setImgIdx(0); setAdded(false); }, [product]);

  // Funnel step 1: product seen (once per opening)
  const viewed = useRef<Product | null>(null);
  useEffect(() => {
    if (product && viewed.current !== product) trackViewItem(product);
    viewed.current = product;
  }, [product]);

  // Lock body scroll while open
  useEffect(() => {
    if (!product) return;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [product]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleATC = () => {
    if (!product || added) return;
    addItem(product, 1);
    setAdded(true);
    pushToast({
      type:    'cart',
      titleFr: 'Ajouté au panier !',
      titleAr: 'تمت الإضافة للسلة!',
      descFr:  isRTL ? product.name.ar : product.name.fr,
      descAr:  product.name.ar,
      action:  { labelFr: 'Voir le panier', labelAr: 'عرض السلة', href: `/${locale}/cart` },
      duration: 4000,
    });
    setTimeout(onClose, 800);
  };

  const images = product?.images ?? [];
  const hasMultiImg = images.length > 1;

  const name         = product ? (isRTL ? product.name.ar : product.name.fr) : '';
  const isOnSale     = product ? (!!product.originalPrice && product.originalPrice > product.price) : false;
  const isSoldOut    = product?.status === 'out_of_stock';

  // In <body>, not in the card: a hovered card is moved up 2 px, and "fixed"
  // inside a moved element is placed on that element. The window opened on the
  // card, half behind its neighbours. (Never rendered on the server: ssr false.)
  return createPortal(
    <AnimatePresence>
      {product && (
        <>
          {/* Backdrop */}
          <motion.div
            ref={overlayRef}
            className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Panel — bottom sheet on mobile, centered on desktop */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={name}
            dir={isRTL ? 'rtl' : 'ltr'}
            className={cn(
              'fixed z-[101] bg-white',
              'flex flex-col overflow-hidden',
              // Mobile: bottom sheet
              'bottom-0 left-0 right-0 rounded-t-[24px] max-h-[92svh]',
              // Desktop: centered modal
              'md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2',
              'md:w-[720px] md:max-w-[95vw] md:rounded-[var(--radius-xl)] md:max-h-[85vh]',
            )}
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0,      opacity: 1 }}
            exit={{ y: '100%',    opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 38 }}
          >
            {/* Drag handle (mobile) */}
            <div className="md:hidden flex justify-center pt-3 pb-1 flex-none">
              <div className="w-9 h-[4px] rounded-full bg-[var(--color-text-subtle)]" />
            </div>

            {/* Close button (desktop) */}
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 z-10 hidden md:flex items-center justify-center w-8 h-8 rounded-full bg-[var(--color-surface-muted)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-border)] transition-colors"
            >
              <X size={15} strokeWidth={2} />
            </button>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto">
              <div className="flex flex-col md:flex-row md:min-h-[420px]">

                {/* ── Left: Image gallery ── */}
                <div className="relative md:w-[320px] flex-none bg-[var(--color-surface-warm)] md:rounded-l-[20px]">
                  <div className="relative" style={{ aspectRatio: '1/1' }}>
                    {images.length > 0 ? (
                      <Image
                        src={images[imgIdx]?.url ?? ''}
                        alt={name}
                        fill
                        sizes="(max-width: 767px) 90vw, 320px"
                        quality={75}
                        className="object-contain p-6"
                        priority
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-[64px]">🛍️</div>
                    )}

                    {/* Sale chip */}
                    {isOnSale && (
                      <span className="absolute top-3 left-3 text-[10px] font-bold px-2 py-1 rounded-full bg-[var(--color-sale)] text-white">
                        -{Math.round(((product!.originalPrice! - product!.price) / product!.originalPrice!) * 100)}%
                      </span>
                    )}
                  </div>

                  {/* Image nav */}
                  {hasMultiImg && (
                    <div className={cn('absolute bottom-3 flex items-center gap-1', isRTL ? 'right-3' : 'left-3')}>
                      {images.map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setImgIdx(i)}
                          className={cn(
                            'w-[6px] h-[6px] rounded-full transition-all duration-200',
                            i === imgIdx ? 'bg-[var(--color-cta)] w-4' : 'bg-[var(--color-text-subtle)]',
                          )}
                        />
                      ))}
                    </div>
                  )}

                  {/* Prev / Next arrows */}
                  {hasMultiImg && (
                    <>
                      <button
                        type="button"
                        onClick={() => setImgIdx((i) => (i - 1 + images.length) % images.length)}
                        className={cn('absolute top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-sm', isRTL ? 'right-2' : 'left-2')}
                      >
                        {isRTL ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setImgIdx((i) => (i + 1) % images.length)}
                        className={cn('absolute top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-sm', isRTL ? 'left-2' : 'right-2')}
                      >
                        {isRTL ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
                      </button>
                    </>
                  )}
                </div>

                {/* ── Right: Info ── */}
                <div className={cn('flex-1 flex flex-col gap-4 p-5 md:p-7', isRTL && 'text-right')}>

                  {/* Brand */}
                  {product.brand && (
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                      {product.brand}
                    </p>
                  )}

                  {/* Name */}
                  <h2 className="text-[17px] font-black text-[var(--color-text-primary)] leading-[1.3] tracking-tight">
                    {name}
                  </h2>

                  {/* Rating */}
                  {!!product.rating && product.rating > 0 && (
                    <div className={cn('flex items-center gap-2', isRTL && 'flex-row-reverse')}>
                      <div className="flex gap-[2px]">
                        {Array.from({ length: 5 }, (_, i) => (
                          <Star
                            key={i}
                            size={12}
                            className={i < Math.floor(product.rating!) ? 'fill-[var(--color-gold)] text-[var(--color-gold)]' : 'fill-[var(--color-surface-border)] text-[var(--color-surface-border)]'}
                          />
                        ))}
                      </div>
                      <span className="text-[11.5px] text-[var(--color-text-muted)]">
                        {product.rating} {product.reviewCount ? `(${product.reviewCount})` : ''}
                      </span>
                    </div>
                  )}

                  {/* Price */}
                  <div className={cn('flex items-baseline gap-3', isRTL && 'flex-row-reverse')}>
                    <span className="text-[length:var(--text-section-lg)] font-black text-[var(--color-text-primary)] tracking-tight">
                      {formatPrice(product.price)}
                    </span>
                    {isOnSale && (
                      <span className="text-[14px] text-[var(--color-text-muted)] line-through">
                        {formatPrice(product.originalPrice!)}
                      </span>
                    )}
                  </div>

                  {/* Stock */}
                  {isSoldOut ? (
                    <p className="text-[12.5px] font-semibold text-[var(--color-sale)]">
                      {isRTL ? 'نفذ من المخزون' : 'Rupture de stock'}
                    </p>
                  ) : (
                    <p className="text-[12px] text-[var(--color-success)] font-medium flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[var(--color-success)] inline-block" />
                      {isRTL
                        ? `متوفر — توصيل ${DELIVERY_DAYS_TYPICAL.min}–${DELIVERY_DAYS_TYPICAL.max} أيام في المتوسط`
                        : `En stock — livré en ${DELIVERY_DAYS_TYPICAL.min} à ${DELIVERY_DAYS_TYPICAL.max} jours en moyenne`}
                    </p>
                  )}

                  {/* Spacer */}
                  <div className="flex-1" />

                  {/* CTAs */}
                  <div className="flex flex-col gap-2.5 pt-2">
                    <button
                      type="button"
                      disabled={isSoldOut || added}
                      onClick={handleATC}
                      className={cn(
                        'flex items-center justify-center gap-2.5 h-12 rounded-[var(--radius-card)]',
                        'text-[13.5px] font-bold transition-all duration-200 cursor-pointer',
                        added
                          ? 'bg-[var(--color-success)] text-white'
                          : isSoldOut
                            ? 'bg-[var(--color-surface-muted)] text-[var(--color-text-muted)] cursor-not-allowed'
                            : 'bg-[var(--color-text-primary)] text-white hover:opacity-90',
                      )}
                    >
                      <ShoppingBag size={16} strokeWidth={2} />
                      {added
                        ? (isRTL ? 'تمت الإضافة ✓' : 'Ajouté ✓')
                        : isSoldOut
                          ? (isRTL ? 'نفذ من المخزون' : 'Rupture de stock')
                          : (isRTL ? 'إضافة للسلة' : 'Ajouter au panier')
                      }
                    </button>

                    <Link
                      href={`/${locale}/product/${product.slug}`}
                      onClick={onClose}
                      className={cn(
                        'flex items-center justify-center gap-2 h-11 rounded-[var(--radius-card)]',
                        'border border-[var(--color-surface-border)]',
                        'text-[12.5px] font-semibold text-[var(--color-text-secondary)]',
                        'hover:border-[var(--color-text-primary)] hover:text-[var(--color-text-primary)]',
                        'transition-all duration-150',
                        isRTL && 'flex-row-reverse',
                      )}
                    >
                      {isRTL ? 'عرض المنتج كاملاً' : 'Voir le produit complet'}
                      <ArrowRight size={13} className={isRTL ? 'rotate-180' : ''} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
}
