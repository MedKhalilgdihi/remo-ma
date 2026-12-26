'use client';

/**
 * ServicesBanner — three cards that link to real pages: delivery by city
 * (fees from lib/geo/facts.ts), order tracking, phone cases.
 *
 * No hooks. 'use client' keeps the page light: a server component is sent
 * twice (as HTML, then as data for React), a client one with short props once.
 */

import Link from '@/components/ui/ShopLink';
import { ArrowRight, PackageSearch, ShieldCheck, Truck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SectionShell } from '@/components/ui/commerce';
import { SHIPPING_FEE_MIN, SHIPPING_FEE_MAX, FREE_SHIPPING_THRESHOLD } from '@/lib/geo/facts';

interface ServiceCard {
  Icon:  LucideIcon;
  title: string;
  text:  string;
  cta:   string;
  href:  string;
}

export default function ServicesBanner({ locale }: { locale: string }) {
  const isAr = locale === 'ar';

  const cards: ServiceCard[] = [
    {
      Icon:  Truck,
      title: isAr ? 'التوصيل إلى مدينتك' : 'Livraison dans votre ville',
      text:  isAr
        ? `الآجال والرسوم حسب المدينة، من ${SHIPPING_FEE_MIN} إلى ${SHIPPING_FEE_MAX} درهماً، ومجاني من ${FREE_SHIPPING_THRESHOLD} درهم.`
        : `Délais et frais selon la ville, de ${SHIPPING_FEE_MIN} à ${SHIPPING_FEE_MAX} DH, offerts dès ${FREE_SHIPPING_THRESHOLD} DH.`,
      cta:   isAr ? 'رسوم التوصيل' : 'Voir les frais',
      href:  `/${locale}/livraison`,
    },
    {
      Icon:  PackageSearch,
      title: isAr ? 'تتبع طلبك' : 'Suivi de commande',
      text:  isAr ? 'تابع حالة طلبك برقم الطلب.' : 'Suivez votre colis avec votre numéro de commande.',
      cta:   isAr ? 'تتبع طلبي' : 'Suivre ma commande',
      href:  `/${locale}/track-order`,
    },
    {
      // Was "Guides d'achat" → /guide: those guides recommended products the
      // store does not sell and were unpublished (lib/eeat/guides.ts).
      Icon:  ShieldCheck,
      title: isAr ? 'غطاء لهاتفك' : 'Une coque pour votre téléphone',
      text:  isAr ? 'اختر علامة هاتفك ثم الموديل المناسب.' : 'Choisissez la marque, puis le modèle de votre téléphone.',
      cta:   isAr ? 'تصفح الأغطية' : 'Voir les coques',
      href:  `/${locale}/category/protection`,
    },
  ];

  return (
    <SectionShell tier="sm" bg="white" dir={isAr ? 'rtl' : 'ltr'} label={isAr ? 'خدماتنا' : 'Nos services'}>
      <ul className="grid gap-3 sm:gap-4 md:grid-cols-3">
        {cards.map(({ Icon, title, text, cta, href }) => (
          <li key={href}>
            <Link
              href={href}
              className={cn(
                'group flex h-full items-start gap-4 rounded-[22px] bg-[var(--color-brand-soft)] p-5 sm:p-6',
                'transition-transform duration-300 hover:-translate-y-0.5',
              )}
            >
              <span className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-white text-[var(--color-primary)]">
                <Icon size={21} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-[16px] font-bold text-[var(--color-text-primary)]">{title}</span>
                <span className="mt-1 block text-[13.5px] leading-[1.55] text-[var(--color-text-secondary)]">{text}</span>
                <span className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[var(--color-primary)]">
                  {cta}
                  <ArrowRight
                    size={14}
                    className={cn('transition-transform', isAr ? 'rotate-180 group-hover:-translate-x-0.5' : 'group-hover:translate-x-0.5')}
                    aria-hidden="true"
                  />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}
