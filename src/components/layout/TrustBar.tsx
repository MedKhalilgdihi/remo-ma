/**
 * TrustBar — thin announcement bar above the header.
 * RSC — no client JS.
 *
 * Desktop: static centred row. Mobile: CSS marquee.
 * Every value comes from lib/geo/facts.ts (same numbers as checkout),
 * and icons replace emojis (Windows rendered the flag emoji as "MA").
 * No "support 7j/7" claim: no verified support schedule exists.
 */

import { getLocale } from 'next-intl/server';
import { Truck, Banknote, RotateCcw, PackageCheck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DELIVERY_DAYS_TYPICAL,
  RETURN_WINDOW_DAYS,
  FREE_SHIPPING_THRESHOLD,
  daysFr,
  withinDaysAr,
} from '@/lib/geo/facts';

interface BarItem {
  Icon:  LucideIcon;
  label: string;
}

function buildItems(isAr: boolean): BarItem[] {
  const t = DELIVERY_DAYS_TYPICAL;
  return [
    { Icon: Truck,     label: isAr ? `توصيل خلال ${t.min} إلى ${t.max} أيام` : `Livraison en ${t.min} à ${t.max} jours` },
    { Icon: Banknote,  label: isAr ? 'الدفع عند الاستلام' : 'Paiement à la livraison' },
    { Icon: RotateCcw, label: isAr ? `إرجاع مجاني ${withinDaysAr(RETURN_WINDOW_DAYS)}` : `Retour gratuit sous ${daysFr(RETURN_WINDOW_DAYS)}` },
    { Icon: PackageCheck, label: isAr ? `التوصيل مجاني من ${FREE_SHIPPING_THRESHOLD} درهم` : `Livraison gratuite dès ${FREE_SHIPPING_THRESHOLD} DH` },
  ];
}

function Item({ Icon, label }: BarItem) {
  return (
    <span className="inline-flex flex-none items-center gap-1.5 px-3">
      <Icon size={13} strokeWidth={1.75} className="flex-none text-[var(--color-text-secondary)]" aria-hidden="true" />
      <span className="whitespace-nowrap text-[12px] font-medium text-[var(--color-text-secondary)]">
        {label}
      </span>
    </span>
  );
}

export default async function TrustBar() {
  const locale = await getLocale();
  const isAr   = locale === 'ar';
  const items  = buildItems(isAr);

  return (
    <div
      className="relative overflow-hidden border-b border-[var(--color-surface-border)] bg-[var(--color-surface-alt)]"
      role="complementary"
      aria-label={isAr ? 'ضمانات الخدمة' : 'Garanties de service'}
    >
      {/* Desktop — static centred row */}
      <div className="hidden items-center justify-center py-2 md:flex" dir={isAr ? 'rtl' : 'ltr'}>
        {items.map((item, i) => (
          <span key={item.label} className="inline-flex items-center">
            <Item {...item} />
            {i < items.length - 1 && (
              <span className="h-3 w-px flex-none bg-[var(--color-surface-border)]" aria-hidden="true" />
            )}
          </span>
        ))}
      </div>

      {/* Mobile — CSS-only marquee (content duplicated for a seamless loop) */}
      <div className="relative overflow-hidden py-2 md:hidden">
        <div
          className={cn('flex', isAr ? 'animate-marquee-rtl' : 'animate-marquee')}
          style={{ width: 'max-content' }}
          aria-hidden="true"
        >
          {[...items, ...items].map((item, i) => (
            <Item key={`${item.label}-${i}`} {...item} />
          ))}
        </div>
        {/* Screen readers get the list once, without the animation */}
        <ul className="sr-only">
          {items.map(item => <li key={item.label}>{item.label}</li>)}
        </ul>
      </div>
    </div>
  );
}
