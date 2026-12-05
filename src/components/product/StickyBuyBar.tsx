'use client';

/**
 * StickyBuyBar v2 — mobile-only conversion bar.
 * Uses cartStore + router directly. Shows brief success state.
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
  product:     Product;
  isSoldOut:   boolean;
  isRTL:       boolean;
  sentinelRef: React.RefObject<HTMLDivElement | null>;
}

export default function StickyBuyBar({
  product,
  isSoldOut,
  isRTL,
  sentinelRef,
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
      ([entry]) => setVisible(!entry.isIntersecting),
      { threshold: 0, rootMargin: '-80px 0px 0px 0px' },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [sentinelRef]);

  const handleAddToCart = useCallback(() => {
    if (added || isSoldOut) return;
    addItem(product, 1);
    setAdded(true);
    pushToast({
      type:    'cart',
      titleFr: 'Ajoute au panier !',
      titleAr: 'تمت الإضافة للسلة!',
      descFr:  name,
      descAr:  name,
      action:  { labelFr: 'Voir le panier', labelAr: 'عرض السلة', href: '/' + locale + '/cart' },
      duration: 4000,
    });
    setTimeout(() => setAdded(false), 1400);
  }, [added, isSoldOut, addItem, product, pushToast, name, locale]);

  const handleBuyNow = useCallback(() => {
    if (!isSoldOut) addItem(product, 1);
    router.push('/' + locale + '/checkout');
  }, [isSoldOut, addItem, product, router, locale]);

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
        visible ? 'translate-y-0' : 'translate-y-full',
      )}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="px-4 pt-3 pb-0">
        <div className={cn('flex items-baseline justify-between mb-2.5', isRTL && 'flex-row-reverse')}>
          <p className="text-[11.5px] text-[var(--color-text-muted)] truncate max-w-[55%] leading-none">
            {name}
          </p>
          <p className="text-[19px] font-extrabold text-[var(--color-text-primary)] leading-none tabular-nums">
            {formatPrice(product.price)}
          </p>
        </div>

        {isSoldOut ? (
          <div className={cn(
            'w-full h-[50px] rounded-[var(--radius-card)] mb-3',
            'flex items-center justify-center',
            'bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]',
            'text-[14px] font-bold',
          )}>
            {isRTL ? 'نفد المخزون' : 'Rupture de stock'}
          </div>
        ) : (
          <div className={cn('flex gap-2.5 mb-3', isRTL && 'flex-row-reverse')}>
            <button
              type="button"
              onClick={handleBuyNow}
              className={cn(
                'flex-none flex items-center justify-center',
                'h-[50px] px-5 rounded-[var(--radius-card)]',
                'border-2 border-[var(--color-surface-border)]',
                'text-[13px] font-bold text-[var(--color-text-secondary)]',
                'active:scale-[0.97] transition-transform duration-100 touch-manipulation',
                'whitespace-nowrap',
              )}
            >
              {isRTL ? 'اشتري الآن' : 'Commander'}
            </button>
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={added}
              className={cn(
                'flex-1 flex items-center justify-center gap-2',
                'h-[50px] rounded-[var(--radius-card)]',
                'text-[14px] font-bold',
                'active:scale-[0.97] transition-all duration-150 touch-manipulation',
                'shadow-[0_4px_14px_rgba(0,0,0,0.25)]',
                added
                  ? 'bg-[var(--color-success)] text-white'
                  : 'bg-[var(--color-text-primary)] text-white',
              )}
            >
              {added ? (
                <>
                  <Check size={14} strokeWidth={2.5} />
                  {isRTL ? 'تمت الإضافة' : 'Ajoute !'}
                </>
              ) : (
                isRTL ? 'أضف للسلة' : 'Ajouter au panier'
              )}
            </button>
          </div>
        )}
      </div>
      <div style={{ height: 'env(safe-area-inset-bottom, 0px)' }} />
    </div>
  );
}
