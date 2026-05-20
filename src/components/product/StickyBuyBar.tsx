'use client';

/**
 * StickyBuyBar — mobile-only conversion bar.
 *
 * Slides up when the main ATC button scrolls out of view.
 * Dual CTA: “Ajouter au panier” (primary) + “Commander” (ghost buy-now).
 * z-50 intentionally covers MobileBottomNav — buying > navigating on PDP.
 * Proper iOS safe-area padding so CTAs clear the home indicator.
 */
import { useEffect, useState } from 'react';
import { cn, formatPrice } from '@/lib/utils';

interface StickyBuyBarProps {
  productName:  string;
  price:        number;
  cartUrl:      string;
  checkoutUrl:  string;
  isSoldOut:    boolean;
  isRTL:        boolean;
  /** Attach this ref to the sentinel element below the main CTA */
  sentinelRef:  React.RefObject<HTMLDivElement | null>;
}

export default function StickyBuyBar({
  productName,
  price,
  cartUrl,
  checkoutUrl,
  isSoldOut,
  isRTL,
  sentinelRef,
}: StickyBuyBarProps) {
  const [visible, setVisible] = useState(false);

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

  return (
    <div
      aria-hidden={!visible}
      role="region"
      aria-label={isRTL ? 'شراء سريع' : 'Achat rapide'}
      className={cn(
        // Mobile only
        'md:hidden',
        'fixed bottom-0 inset-x-0 z-50',
        'bg-white/97 backdrop-blur-[16px]',
        'border-t border-[var(--color-surface-border)]',
        'shadow-[0_-4px_24px_rgba(0,0,0,0.10)]',
        // Slide in/out
        'transition-transform duration-300 ease-out',
        visible ? 'translate-y-0' : 'translate-y-full',
      )}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Safe-area spacer at top for visual breathing room */}
      <div className="px-4 pt-3 pb-0">
        {/* Product hint row */}
        <div className={cn('flex items-baseline justify-between mb-2.5', isRTL && 'flex-row-reverse')}>
          <p className="text-[11.5px] text-[var(--color-text-muted)] truncate max-w-[55%] leading-none">
            {productName}
          </p>
          <p className="text-[19px] font-extrabold text-[var(--color-text-primary)] leading-none tabular-nums">
            {formatPrice(price)}
          </p>
        </div>

        {/* CTA row */}
        {isSoldOut ? (
          <div
            className={cn(
              'w-full h-[50px] rounded-[13px] mb-3',
              'flex items-center justify-center',
              'bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]',
              'text-[14px] font-bold',
            )}
          >
            {isRTL ? 'نفد المخزون' : 'Rupture de stock'}
          </div>
        ) : (
          <div className={cn('flex gap-2.5 mb-3', isRTL && 'flex-row-reverse')}>
            {/* Buy Now — ghost */}
            <a
              href={checkoutUrl}
              className={cn(
                'flex-none flex items-center justify-center',
                'h-[50px] px-5 rounded-[13px]',
                'border-2 border-[var(--color-surface-border)]',
                'text-[13px] font-bold text-[var(--color-text-secondary)]',
                'active:scale-[0.97] transition-transform duration-100',
                'whitespace-nowrap',
              )}
            >
              {isRTL ? 'اشتري الآن' : 'Commander'}
            </a>

            {/* Add to Cart — primary */}
            <a
              href={cartUrl}
              className={cn(
                'flex-1 flex items-center justify-center',
                'h-[50px] rounded-[13px]',
                'bg-[var(--color-text-primary)] text-white',
                'text-[14px] font-bold',
                'active:scale-[0.97] transition-transform duration-100',
                'shadow-[0_4px_14px_rgba(0,0,0,0.25)]',
              )}
            >
              {isRTL ? 'أضف للسلة' : 'Ajouter au panier'}
            </a>
          </div>
        )}
      </div>

      {/* iOS home indicator safe area */}
      <div style={{ height: 'env(safe-area-inset-bottom, 0px)' }} />
    </div>
  );
}
