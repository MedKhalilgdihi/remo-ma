/**
 * TrustBadges — Four trust-signal cards: COD, delivery, security, returns.
 * Config-driven from lib/product/config.ts.
 * Layout: 'row' = horizontal scroll rail, 'grid' = 2×2 responsive grid.
 */
import { Banknote, Truck, Shield, RotateCcw, BadgeCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { trustBadges } from '@/lib/product/config';
import type { TrustBadgeIcon } from '@/lib/product/config';

function BadgeIcon({ type, size = 18 }: { type: TrustBadgeIcon; size?: number }) {
  const cls = 'flex-none';
  switch (type) {
    case 'cod':      return <Banknote   size={size} className={cn(cls, 'text-emerald-600')} strokeWidth={1.6} />;
    case 'truck':    return <Truck      size={size} className={cls}                         strokeWidth={1.6} />;
    case 'shield':   return <Shield     size={size} className={cls}                         strokeWidth={1.6} />;
    case 'returns':  return <RotateCcw  size={size} className={cls}                         strokeWidth={1.6} />;
    case 'verified': return <BadgeCheck size={size} className={cn(cls, 'text-emerald-600')} strokeWidth={1.6} />;
    default:         return <Shield     size={size} className={cls}                         strokeWidth={1.6} />;
  }
}

interface TrustBadgesProps {
  isRTL?:     boolean;
  className?: string;
  layout?:    'row' | 'grid';
}

export default function TrustBadges({
  isRTL   = false,
  className,
  layout  = 'row',
}: TrustBadgesProps) {
  return (
    <div
      className={cn(
        layout === 'row'
          ? 'flex gap-2.5 overflow-x-auto pb-0.5 scroll-hide'
          : 'grid grid-cols-2 gap-2.5',
        className,
      )}
      style={{ scrollbarWidth: 'none' }}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {trustBadges.map((badge) => {
        const label = isRTL ? badge.labelAr : badge.labelFr;
        const sub   = isRTL ? badge.subAr   : badge.subFr;
        const isCOD = badge.id === 'cod';
        return (
          <div
            key={badge.id}
            className={cn(
              'flex items-start gap-2.5',
              layout === 'row' && 'flex-none min-w-[148px]',
              'p-3 rounded-[var(--radius-md)]',
              isCOD
                ? 'bg-emerald-50/70 border border-emerald-100'
                : 'bg-[var(--color-surface-muted)] border border-[var(--color-surface-border)]',
            )}
          >
            <span className="mt-[1px] opacity-80">
              <BadgeIcon type={badge.icon} size={16} />
            </span>
            <div className="min-w-0">
              <p className={cn(
                'text-[11.5px] font-semibold leading-snug',
                isCOD ? 'text-emerald-800' : 'text-[var(--color-text-primary)]',
              )}>
                {label}
              </p>
              {sub && (
                <p className="text-[10.5px] text-[var(--color-text-muted)] leading-snug mt-[2px]">
                  {sub}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
