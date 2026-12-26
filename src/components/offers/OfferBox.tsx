/**
 * OfferBox — the « −10 % dès 2 articles » offer, with the shop's guarantees.
 *
 *  'home'    → coupon under the hero: percentage, worked example, guarantees, link
 *  'compact' → one row above a list of cases (categories, phone models)
 *
 * Server component without images or client code: its text is in the HTML that
 * search and AI engines read. The rule and the amounts come from
 * lib/offers/second-item.ts, the guarantees from lib/geo/facts.ts, so the box
 * cannot promise anything the cart does not apply. Renders nothing without an
 * offer (percent = 0).
 */

import { Check } from 'lucide-react';
import Link from '@/components/ui/ShopLink';
import { SectionShell } from '@/components/ui/commerce';
import { DELIVERY_DAYS_TYPICAL, RETURN_WINDOW_DAYS, daysFr, withinDaysAr } from '@/lib/geo/facts';
import { offerBoxCopy } from '@/lib/offers/second-item';
import { cn } from '@/lib/utils';

/** Reasons to trust the shop, as stated on the delivery and terms pages. */
function guarantees(isAr: boolean): string[] {
  const { min, max } = DELIVERY_DAYS_TYPICAL;
  return isAr
    ? ['الدفع عند الاستلام', `توصيل لكل المدن خلال ${min} إلى ${max} أيام`, `إرجاع مجاني ${withinDaysAr(RETURN_WINDOW_DAYS)}`]
    : ['Paiement à la livraison', `Livraison partout au Maroc en ${min} à ${max} jours`, `Retour gratuit sous ${daysFr(RETURN_WINDOW_DAYS)}`];
}

const COUPON  = 'border-2 border-dashed border-[var(--color-primary)] bg-[var(--color-brand-soft)] text-[var(--color-brand-ink)]';
const PERCENT = 'flex-none font-extrabold leading-none tracking-[-0.03em] text-[var(--color-primary)]';

interface OfferBoxProps {
  locale:     string;
  variant?:   'home' | 'compact';
  className?: string;
}

export default function OfferBox({ locale, variant = 'compact', className }: OfferBoxProps) {
  const isAr = locale === 'ar';
  const dir  = isAr ? 'rtl' : 'ltr';
  const copy = offerBoxCopy(isAr);
  if (!copy) return null;

  if (variant === 'compact') {
    return (
      <aside dir={dir} aria-label={copy.label} className={cn(COUPON, 'rounded-[var(--radius-md)] px-4 py-2.5', className)}>
        <p className="flex items-center gap-3.5 text-[13.5px] font-semibold leading-snug">
          <bdi dir="ltr" className={cn(PERCENT, 'text-[22px]')}>{copy.percent}</bdi>{' '}
          <span>{copy.title}{copy.noCode}</span>
        </p>
      </aside>
    );
  }

  return (
    <SectionShell tier="xs" noLazy dir={dir} label={copy.label}>
      <div className={cn(COUPON, 'rounded-[24px] p-5 sm:p-8 lg:flex lg:items-center lg:gap-10', className)}>
        <div className="min-w-0 flex-1">
          <h2 className="flex items-center gap-4 text-[clamp(1.1rem,2.4vw,1.6rem)] font-extrabold leading-snug sm:gap-6">
            <bdi dir="ltr" className={cn(PERCENT, 'text-[2em]')}>{copy.percent}</bdi>{' '}
            <span>{copy.title}</span>
          </h2>
          <p className="mt-3 text-[14px] leading-relaxed">{copy.detail}</p>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] font-semibold">
            {guarantees(isAr).map(text => (
              <li key={text} className="flex items-center gap-1.5">
                <Check size={15} strokeWidth={2.5} className="flex-none text-[var(--color-primary)]" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>
        <Link
          href={`/${locale}/category/protection`}
          className="mt-4 flex h-11 flex-none items-center justify-center rounded-full bg-[var(--color-cta)] px-6 text-[14.5px] font-semibold text-white transition-colors hover:bg-[var(--color-cta-hover)] lg:mt-0"
        >
          {copy.cta}
        </Link>
      </div>
    </SectionShell>
  );
}
