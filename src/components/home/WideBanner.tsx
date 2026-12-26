/**
 * WideBanner — two full-width banner styles for the homepage.
 *
 *  'finder'   → "Quelle coque pour votre téléphone ?": a model search (plain
 *               GET form to /search, works without JavaScript) + chips for
 *               the real phone sub-categories + links to the pages of the
 *               models with the most cases in stock.
 *  'services' → three service cards that link to real pages: delivery by
 *               city (fees from lib/geo/facts.ts), order tracking, guides.
 *
 * RSC, no claims beyond what the store actually offers.
 */

import Link from '@/components/ui/ShopLink';
import { ArrowRight, PackageSearch, Search, ShieldCheck, Truck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SectionShell } from '@/components/ui/commerce';
import { phoneCategoryLabel, withProducts } from '@/lib/catalog/phone-brands';
import { SHIPPING_FEE_MIN, SHIPPING_FEE_MAX, FREE_SHIPPING_THRESHOLD } from '@/lib/geo/facts';
import { WEBMCP_FORM_TOOL } from '@/lib/agents/mcp-info';
import { devicePath, type DeviceEntry } from '@/lib/catalog/device-index';
import type { Category } from '@/types';

type DeviceLink = Pick<DeviceEntry, 'key' | 'label'>;

interface WideBannerProps {
  locale:          string;
  variant:         'finder' | 'services';
  /** Real sub-categories for the finder chips */
  phoneCategories?: Category[];
  /** Models with an indexed /compatibilite page (finder links) */
  devices?:         DeviceLink[];
}

export default function WideBanner({ locale, variant, phoneCategories = [], devices = [] }: WideBannerProps) {
  return variant === 'finder'
    ? <FinderBanner locale={locale} phoneCategories={phoneCategories} devices={devices} />
    : <ServicesBanner locale={locale} />;
}

// ─── Finder ─────────────────────────────────────────────────────────────────

function FinderBanner({ locale, phoneCategories, devices }: { locale: string; phoneCategories: Category[]; devices: DeviceLink[] }) {
  const isAr  = locale === 'ar';
  const chips = withProducts(phoneCategories).slice(0, 6);

  return (
    <SectionShell tier="sm" bg="white" dir={isAr ? 'rtl' : 'ltr'} label={isAr ? 'ابحث عن هاتفك' : 'Trouver la bonne coque'}>
      <div className="relative overflow-hidden rounded-[28px] bg-[var(--color-surface-sand)] px-6 py-10 sm:px-12 sm:py-14">
        {/* Soft decorative circles — brand colour, very light */}
        <span className="pointer-events-none absolute -end-16 -top-16 h-56 w-56 rounded-full bg-[var(--color-brand-soft)]" aria-hidden="true" />
        <span className="pointer-events-none absolute -bottom-20 end-24 h-40 w-40 rounded-full bg-[var(--color-brand-soft)]/70" aria-hidden="true" />

        <div className="relative mx-auto max-w-[720px] text-center">
          <p className="text-[13px] font-semibold text-[var(--color-primary)]">
            {isAr ? 'إيجاد الغطاء المناسب' : 'Trouver la bonne coque'}
          </p>
          <h2 className="mt-2 text-[clamp(1.6rem,3.4vw,2.4rem)] font-extrabold leading-[1.15] tracking-[-0.025em] text-[var(--color-text-primary)]">
            {isAr ? 'ما هو هاتفك؟' : 'Quelle coque pour votre téléphone ?'}
          </h2>
          <p className="mx-auto mt-3 max-w-[520px] text-[15px] leading-[1.6] text-[var(--color-text-secondary)]">
            {isAr
              ? 'اكتب طراز هاتفك لترى الأغطية والحافظات المتوفرة له.'
              : 'Tapez le modèle de votre téléphone pour voir les coques et pochettes disponibles.'}
          </p>

          {/* Also a WebMCP tool (declarative): in-browser agents can run this
              read-only search. Autosubmit is safe — it only opens results. */}
          <form
            action={`/${locale}/search`}
            method="get"
            role="search"
            className="mx-auto mt-7 max-w-[560px]"
            toolname={WEBMCP_FORM_TOOL}
            tooldescription="Search the Remo.ma catalogue (phone cases and pouches sold in Morocco, prices in MAD) by phone model, and open the results page. Read-only."
            toolautosubmit=""
          >
            <label htmlFor="finder-search" className="sr-only">
              {isAr ? 'طراز الهاتف' : 'Modèle de téléphone'}
            </label>
            <div className="flex h-[56px] items-center gap-2 rounded-full border border-[var(--color-surface-border)] bg-white pe-1.5 ps-5 shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition-colors focus-within:border-[var(--color-primary)]">
              <Search size={19} strokeWidth={2} className="flex-none text-[var(--color-text-muted)]" aria-hidden="true" />
              <input
                id="finder-search"
                type="search"
                name="q"
                required
                minLength={2}
                autoComplete="off"
                placeholder={isAr ? 'مثال: iPhone 15 Pro أو Galaxy A55' : 'Ex. : iPhone 15 Pro, Galaxy A55, Redmi Note 13'}
                toolparamdescription="Exact phone model or keywords, e.g. iPhone 15 Pro, Galaxy A55, Redmi Note 13 (at least 2 characters)."

                className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-muted)]"
              />
              <button
                type="submit"
                className="h-[44px] flex-none rounded-full bg-[var(--color-cta)] px-6 text-[14.5px] font-semibold text-white transition-colors hover:bg-[var(--color-cta-hover)]"
              >
                {isAr ? 'بحث' : 'Chercher'}
              </button>
            </div>
          </form>

          {chips.length > 0 && (
            <ul className="mt-5 flex flex-wrap justify-center gap-2" aria-label={isAr ? 'الماركات' : 'Marques'}>
              {chips.map(cat => (
                <li key={cat.id}>
                  <Link
                    href={`/${locale}/category/${cat.slug}`}
                    className="inline-flex h-9 items-center rounded-full border border-[var(--color-surface-border)] bg-white px-4 text-[13px] font-medium text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                  >
                    {phoneCategoryLabel(cat, locale).title}
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {devices.length > 0 && (
            <div className="mt-6 text-[13px] leading-[2]">
              <p className="font-semibold text-[var(--color-text-primary)]">
                {isAr ? 'الموديلات الأكثر توفراً' : 'Modèles avec le plus de choix'}
              </p>
              <ul className="flex flex-wrap justify-center gap-x-4">
                {devices.map(device => (
                  <li key={device.key}>
                    <Link
                      href={devicePath(locale, device.key)}
                      prefetch={false}
                      dir="ltr"
                      className="inline-block py-1 font-medium text-[var(--color-text-secondary)] underline-offset-4 transition-colors hover:text-[var(--color-primary)] hover:underline"
                    >
                      {device.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </SectionShell>
  );
}

// ─── Services ───────────────────────────────────────────────────────────────

interface ServiceCard {
  Icon:  LucideIcon;
  title: string;
  text:  string;
  cta:   string;
  href:  string;
}

function ServicesBanner({ locale }: { locale: string }) {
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
