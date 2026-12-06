'use client';

/**
 * StickyBuyBar — mobile-only buy bar, shown once the main CTAs scroll away.
 *
 * Uses the quantity and options chosen in ProductInfo. When the product has
 * options that are not chosen yet, the bar scrolls back to them instead of
 * adding an incomplete item to the cart.
 */

import { useEffect, useState, useCallback } from 'react';
import { useRouter }   from 'next/navigation';
import { useLocale }   from 'next-intl';
import { Check }       from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import type { Product }    from '@/types';
import { useCartStore }    from '@/store/cartStore';
import { useToastStore }   from '@/store/toastStore';

interface StickyBuyBarProps {
  product:           Product;
  isSoldOut:         boolean;
  isRTL:             boolean;
  sentinelRef:       React.RefObject<HTMLDivElement | null>;
  /** Product has option groups (colour, model…) */
  requiresOptions?:  boolean;
  /** All option groups have a choice */
  optionsReady?:     boolean;
  quantity?:         number;
  selectedVariants?: Record<string, string>;
}

export default function StickyBuyBar({
  product,
  isSoldOut,
  isRTL,
  sentinelRef,
  requiresOptions  = false,
  optionsReady     = true,
  quantity         = 1,
  selectedVariants,
}: StickyBuyBarProps) {
  const locale    = useLocale();
  const router    = useRouter();
  const addItem   = useCartStore((s) => s.addItem);
  const pushToast = useToastStore((s) => s.push);
  const name      = isRTL ? product.name.ar : product.name.fr;

  const [visible, setVisible] = useState(false);
  const [added,   setAdded]   = useState(false);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      // Visible only once the CTAs have scrolled ABOVE the viewport
      ([entry]) => setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { threshold: 0, rootMargin: '-80px 0px 0px 0px' },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [sentinelRef]);

  const needsChoice = requiresOptions && !optionsReady;

  const scrollToOptions = useCallback(() => {
    document.getElementById('product-options')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleAddToCart = useCallback(() => {
    if (needsChoice) { scrollToOptions(); return; }
    if (added || isSoldOut) return;
    addItem(product, quantity, selectedVariants);
    setAdded(true);
    pushToast({
      type:    'cart',
      titleFr: 'Ajouté au panier !',
      titleAr: 'تمت الإضافة إلى السلة!',
      descFr:  product.name.fr,
      descAr:  product.name.ar,
      action:  { labelFr: 'Voir le panier', labelAr: 'عرض السلة', href: '/' + locale + '/cart' },
      duration: 4000,
    });
    setTimeout(() => setAdded(false), 1400);
  }, [needsChoice, scrollToOptions, added, isSoldOut, addItem, product, quantity, selectedVariants, pushToast, locale]);

  const handleBuyNow = useCallback(() => {
    if (needsChoice) { scrollToOptions(); return; }
    if (isSoldOut) return;
    addItem(product, quantity, selectedVariants);
    router.push('/' + locale + '/checkout');
  }, [needsChoice, scrollToOptions, isSoldOut, addItem, product, quantity, selectedVariants, router, locale]);

  return (
    <div
      aria-hidden={!visible}
      role="region"
      aria-label={isRTL ? 'شراء سريع' : 'Achat rapide'}
      className={cn(
        'md:hidden',
        'fixed bottom-0 inset-x-0 z-50',
        'bg-white/97 backdrop-blur-[16px]',
        'border-t border-[var(--color-surface-border)]',
        'shadow-[0_-4px_24px_rgba(0,0,0,0.10)]',
        'transition-transform duration-300 ease-out',
        visible ? 'translate-y-0' : 'translate-y-full pointer-events-none',
      )}
    >
      <div className="px-4 pt-3">
        <div className="mb-2.5 flex items-baseline justify-between gap-3">
          <p className="min-w-0 truncate text-[12.5px] leading-none text-[var(--color-text-secondary)]">
            {name}
          </p>
          <p className="flex-none text-[18px] font-bold leading-none tabular-nums text-[var(--color-text-primary)]">
            {formatPrice(product.price)}
          </p>
        </div>

        {isSoldOut ? (
          <div className="mb-3 flex h-[50px] w-full items-center justify-center rounded-[14px] bg-[var(--color-surface-muted)] text-[14px] font-semibold text-[var(--color-text-muted)]">
            {isRTL ? 'نفد المخزون' : 'Rupture de stock'}
          </div>
        ) : needsChoice ? (
          <button
            type="button"
            onClick={scrollToOptions}
            className="mb-3 flex h-[50px] w-full items-center justify-center rounded-[14px] bg-[var(--color-cta)] text-[14.5px] font-semibold text-white touch-manipulation"
          >
            {isRTL ? 'اختر الخيارات' : 'Choisir les options'}
          </button>
        ) : (
          <div className="mb-3 flex gap-2.5">
            <button
              type="button"
              onClick={handleBuyNow}
              className="flex h-[50px] flex-none items-center justify-center whitespace-nowrap rounded-[14px] border border-[var(--color-text-primary)] px-5 text-[14px] font-semibold text-[var(--color-text-primary)] touch-manipulation active:scale-[0.97]"
            >
              {isRTL ? 'اطلب الآن' : 'Commander'}
            </button>
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={added}
              className={cn(
                'flex h-[50px] flex-1 items-center justify-center gap-2 rounded-[14px]',
                'text-[14.5px] font-semibold text-white touch-manipulation active:scale-[0.97]',
                'transition-colors duration-150',
                added ? 'bg-[var(--color-success)]' : 'bg-[var(--color-cta)]',
              )}
            >
              {added ? (
                <>
                  <Check size={15} strokeWidth={2.5} aria-hidden="true" />
                  {isRTL ? 'تمت الإضافة' : 'Ajouté !'}
                </>
              ) : (
                isRTL ? 'أضف إلى السلة' : 'Ajouter au panier'
              )}
            </button>
          </div>
        )}
      </div>
      <div style={{ height: 'env(safe-area-inset-bottom, 0px)' }} />
    </div>
  );
}
