'use client';

/**
 * MobileTrustStrip — Compact inline trust signals for mobile.
 * Horizontally scrollable row of trust chips.
 * Uses TRUST constants from brand/voice — single source of truth.
 *
 * Moroccan trust priority order:
 *  1. COD  2. Delivery  3. Returns  4. Secure  5. Support (extended)
 */

import { useLocale }  from 'next-intl';
import {
  Package, Truck, RotateCcw, ShieldCheck,
  Phone, Star,
} from 'lucide-react';
import { cn }   from '@/lib/utils';
import { TRUST } from '@/lib/brand/voice';

// ── Trust item definition ─────────────────────────────────────────────────────

interface TrustChip {
  icon:    React.ElementType;
  labelFr: string;
  labelAr: string;
  color:   string;
  bg:      string;
}

const CHIPS: TrustChip[] = [
  {
    icon:    Package,
    labelFr: TRUST.cod.short.fr,
    labelAr: TRUST.cod.short.ar,
    color:   '#2D9A60',
    bg:      '#F0FAF5',
  },
  {
    icon:    Truck,
    labelFr: TRUST.delivery.short.fr,
    labelAr: TRUST.delivery.short.ar,
    color:   '#1D6FA4',
    bg:      '#EEF5FB',
  },
  {
    icon:    RotateCcw,
    labelFr: TRUST.returns.short.fr,
    labelAr: TRUST.returns.short.ar,
    color:   '#9C5C00',
    bg:      'var(--color-scarcity-bg)',
  },
  {
    icon:    ShieldCheck,
    labelFr: TRUST.secure.short.fr,
    labelAr: TRUST.secure.short.ar,
    color:   '#6B5CE7',
    bg:      '#F3F1FE',
  },
];

const CHIPS_EXTENDED: TrustChip[] = [
  ...CHIPS,
  {
    icon:    Phone,
    labelFr: TRUST.support.short.fr,
    labelAr: TRUST.support.short.ar,
    color:   'var(--color-primary)',
    bg:      '#FEF0F1',
  },
  {
    icon:    Star,
    labelFr: TRUST.authentic.short.fr,
    labelAr: TRUST.authentic.short.ar,
    color:   '#F0A800',
    bg:      '#FFF9E6',
  },
];

// ── Props ─────────────────────────────────────────────────────────────────────

interface MobileTrustStripProps {
  extended?:  boolean;
  className?: string;
  dividers?:  boolean;
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function MobileTrustStrip({
  extended  = false,
  className,
  dividers  = false,
}: MobileTrustStripProps) {
  const locale = useLocale();
  const isRTL  = locale === 'ar';
  const chips  = extended ? CHIPS_EXTENDED : CHIPS;

  return (
    <div
      className={cn(
        'md:hidden',
        dividers && 'border-t border-b border-[var(--color-surface-border)]',
        className,
      )}
      aria-label={isRTL ? 'ضمانات الشراء' : "Garanties d'achat"}
    >
      <div
        dir={isRTL ? 'rtl' : 'ltr'}
        className={cn(
          'flex gap-2 overflow-x-auto',
          'px-4 py-3',
        )}
        style={{
          scrollbarWidth:          'none',
          touchAction:             'pan-x',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {chips.map(({ icon: Icon, labelFr, labelAr, color, bg }) => {
          const label = isRTL ? labelAr : labelFr;
          return (
            <div
              key={labelFr}
              className={cn(
                'flex-none flex items-center gap-[7px]',
                'h-[34px] px-3 rounded-full',
                'whitespace-nowrap',
                isRTL && 'flex-row-reverse',
              )}
              style={{ backgroundColor: bg }}
            >
              <Icon
                size={13}
                strokeWidth={2}
                style={{ color }}
                aria-hidden="true"
                className="flex-none"
              />
              <span
                className="text-[11px] font-[540]"
                style={{ color }}
              >
                {label}
              </span>
            </div>
          );
        })}
        <div className="flex-none w-2" aria-hidden="true" />
      </div>
    </div>
  );
}
