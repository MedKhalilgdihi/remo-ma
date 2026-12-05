'use client';

/**
 * LiveOrdersFeed — Scrolling live-order ticker.
 *
 * Morocco UX psychology:
 *  City-specific names + products creates hyper-local FOMO.
 *  "X de Casablanca vient de commander Y" is far more compelling
 *  than generic "10 people bought this."
 *
 * Implementation: pure CSS marquee — no JS scroll, zero jank,
 * pauses on hover (accessibility + usability).
 * Items are doubled so the loop is seamless.
 */
import { ShoppingBag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLocale } from 'next-intl';
import { LIVE_ORDERS } from '@/lib/trust/config';

interface LiveOrdersFeedProps {
  className?: string;
}

export default function LiveOrdersFeed({ className }: LiveOrdersFeedProps) {
  const locale = useLocale();
  const isRTL  = locale === 'ar';

  // Double so marquee loops without a visible gap
  const items = [...LIVE_ORDERS, ...LIVE_ORDERS];

  return (
    <div
      className={cn('overflow-hidden', className)}
      aria-hidden="true"
    >
      <div
        className={cn(
          'flex items-center gap-6',
          isRTL ? 'animate-marquee-rtl' : 'animate-marquee',
          'hover:[animation-play-state:paused]',
          'will-change-transform',
        )}
        style={{ width: 'max-content' }}
      >
        {items.map((order, i) => {
          const name    = isRTL ? order.nameAr    : order.nameFr;
          const city    = isRTL ? order.cityAr    : order.cityFr;
          const product = isRTL ? order.productAr : order.productFr;

          return (
            <div
              key={i}
              className={cn(
                'flex-none flex items-center gap-2.5',
                'bg-white rounded-[var(--radius-md)]',
                'border border-[var(--color-surface-border)]',
                'shadow-[0_1px_6px_rgba(0,0,0,0.05)]',
                'px-3.5 py-2.5',
                isRTL && 'flex-row-reverse',
              )}
            >
              {/* Avatar */}
              <div
                className="flex-none w-7 h-7 rounded-full flex items-center justify-center text-white text-[11px] font-bold leading-none"
                style={{ backgroundColor: order.color }}
              >
                {(isRTL ? order.nameAr : order.nameFr).charAt(0)}
              </div>

              {/* Copy */}
              <div className={cn('flex items-center gap-1 text-[11.5px]', isRTL && 'flex-row-reverse')}>
                <span className="font-semibold text-[var(--color-text-primary)]">{name}</span>
                <span className="text-[var(--color-text-muted)]">
                  {isRTL ? 'من' : 'de'}
                </span>
                <span className="font-medium text-[var(--color-text-secondary)]">{city}</span>
                <span className="text-[var(--color-text-muted)] mx-0.5">·</span>
                <ShoppingBag size={10} strokeWidth={2} className="flex-none text-[var(--color-text-muted)]" />
                <span className="text-[var(--color-text-secondary)] max-w-[120px] truncate">{product}</span>
              </div>

              {/* Time ago */}
              <span className="flex-none text-[10px] text-[var(--color-text-subtle)] whitespace-nowrap">
                {isRTL
                  ? `منذ ${order.minutesAgo} د`
                  : `il y a ${order.minutesAgo}min`}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
