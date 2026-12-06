/**
 * TrustPillars — four store guarantees, between two product sections.
 *
 * RSC, no animation. Every number comes from lib/geo/facts.ts (the same
 * values checkout charges), so this block can never contradict checkout,
 * the FAQ or the JSON-LD. No unverifiable claims (e.g. support hours).
 */

import Link from 'next/link';
import { Truck, Banknote, RotateCcw, PackageSearch } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { getLocale } from 'next-intl/server';
import { SectionShell } from '@/components/ui/commerce';
import {
  DELIVERY_DAYS_TYPICAL,
  RETURN_WINDOW_DAYS,
  SHIPPING_FEE_MIN,
  SHIPPING_FEE_MAX,
  PAYMENT_OPTIONS,
  daysFr,
  withinDaysAr,
} from '@/lib/geo/facts';

interface Pillar {
  Icon:   LucideIcon;
  title:  string;
  desc:   string;
  href?:  string;
}

function buildPillars(isAr: boolean, locale: string): Pillar[] {
  const t = DELIVERY_DAYS_TYPICAL;
  return [
    {
      Icon:  Truck,
      title: isAr ? 'توصيل لكل المدن المغربية' : 'Livraison partout au Maroc',
      desc:  isAr
        ? `خلال ${t.min} إلى ${t.max} أيام عمل في المتوسط. الرسوم من ${SHIPPING_FEE_MIN} إلى ${SHIPPING_FEE_MAX} درهماً حسب المدينة.`
        : `En ${t.min} à ${t.max} jours ouvrés en moyenne. Frais de ${SHIPPING_FEE_MIN} à ${SHIPPING_FEE_MAX} DH selon la ville.`,
      href:  `/${locale}/livraison`,
    },
    {
      Icon:  Banknote,
      title: isAr ? 'الدفع عند الاستلام' : 'Paiement à la livraison',
      desc:  PAYMENT_OPTIONS.card
        ? (isAr ? 'ادفع نقداً عند استلام طلبك، أو بالبطاقة البنكية.' : 'Payez en espèces à la réception, ou par carte bancaire.')
        : (isAr ? 'ادفع نقداً عند استلام طلبك.' : 'Payez en espèces à la réception.'),
    },
    {
      Icon:  RotateCcw,
      title: isAr ? 'إرجاع مجاني' : 'Retour gratuit',
      desc:  isAr
        ? `منتج لا يناسبك؟ أرجعه مجاناً ${withinDaysAr(RETURN_WINDOW_DAYS)}.`
        : `Un article ne vous convient pas ? Retour sans frais sous ${daysFr(RETURN_WINDOW_DAYS)}.`,
    },
    {
      Icon:  PackageSearch,
      title: isAr ? 'تتبع طلبك' : 'Suivi de commande',
      desc:  isAr ? 'تابع حالة طلبك في أي وقت برقم الطلب.' : 'Suivez votre commande à tout moment avec son numéro.',
      href:  `/${locale}/track-order`,
    },
  ];
}

export default async function TrustPillars() {
  const locale = await getLocale();
  const isAr   = locale === 'ar';
  const pillars = buildPillars(isAr, locale);

  return (
    <SectionShell
      tier="sm"
      bg="warm"
      dir={isAr ? 'rtl' : 'ltr'}
      label={isAr ? 'ضماناتنا' : 'Nos garanties'}
      className="border-y border-[var(--color-surface-border)]"
    >
      <ul role="list" className="grid grid-cols-1 gap-x-8 gap-y-6 min-[480px]:grid-cols-2 lg:grid-cols-4">
        {pillars.map(({ Icon, title, desc, href }) => (
          <li key={title} className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full border border-[var(--color-surface-border)] bg-white">
              <Icon size={19} strokeWidth={1.6} className="text-[var(--color-text-primary)]" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="text-[14.5px] font-semibold leading-snug text-[var(--color-text-primary)]">
                {href ? (
                  <Link href={href} className="underline-offset-4 hover:underline">{title}</Link>
                ) : title}
              </h3>
              <p className="mt-1 text-[13px] leading-[1.6] text-[var(--color-text-secondary)]">
                {desc}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}
