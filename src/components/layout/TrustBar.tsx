'use client';

/**
 * TrustBar — thin announcement bar above the header.
 *
 * Desktop: static centred row. Mobile: CSS marquee.
 * Every value comes from lib/geo/facts.ts (same numbers as checkout),
 * and icons replace emojis (Windows rendered the flag emoji as "MA").
 * No "support 7j/7" claim: no verified support schedule exists.
 *
 * 'use client' only to keep pages light: a server component is sent twice
 * (HTML and React data), this one only as HTML. Its code is 1 KB, cached.
 */

import { SpriteIcon, type RepeatedIcon } from '@/components/ui/IconSprite';
import {
  DELIVERY_DAYS_TYPICAL,
  RETURN_WINDOW_DAYS,
  FREE_SHIPPING_THRESHOLD,
  daysFr,
  withinDaysAr,
} from '@/lib/geo/facts';

interface BarItem {
  icon:  RepeatedIcon;
  label: string;
}

function buildItems(isAr: boolean): BarItem[] {
  const t = DELIVERY_DAYS_TYPICAL;
  return [
    { icon: 'truck',    label: isAr ? `توصيل خلال ${t.min} إلى ${t.max} أيام` : `Livraison en ${t.min} à ${t.max} jours` },
    { icon: 'banknote', label: isAr ? 'الدفع عند الاستلام' : 'Paiement à la livraison' },
    { icon: 'return',   label: isAr ? `إرجاع مجاني ${withinDaysAr(RETURN_WINDOW_DAYS)}` : `Retour gratuit sous ${daysFr(RETURN_WINDOW_DAYS)}` },
    { icon: 'package',  label: isAr ? `التوصيل مجاني من ${FREE_SHIPPING_THRESHOLD} درهم` : `Livraison gratuite dès ${FREE_SHIPPING_THRESHOLD} DH` },
  ];
}

function Item({ icon, label }: BarItem) {
  return (
    <span className="tb-item">
      <SpriteIcon name={icon} size={13} strokeWidth={1.75} />
      {label}
    </span>
  );
}

export default function TrustBar({ locale }: { locale: string }) {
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
              <span className="tb-rule" aria-hidden="true" />
            )}
          </span>
        ))}
      </div>

      {/* Mobile — CSS-only marquee (content duplicated for a seamless loop) */}
      <div className="relative overflow-hidden py-2 md:hidden">
        <div
          className={`flex w-max ${isAr ? 'animate-marquee-rtl' : 'animate-marquee'}`}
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
