/**
 * /[locale]/livraison — Morocco Delivery Hub
 *
 * SEO pillar page for all delivery coverage.
 * Links to all 6 city landing pages.
 * Every figure comes from lib/geo/facts.ts (owner's WordPress text + checkout
 * fees). No express, SMS tracking or city counts: the owner never stated them.
 * ISR: revalidate every 24h (delivery info rarely changes).
 */

import type { Metadata } from 'next';
import Link from '@/components/ui/ShopLink';
import { getCitiesSortedByRank, formatDeliveryTime, formatDeliveryFee } from '@/lib/lso/cities';
import JsonLd from '@/components/seo/JsonLd';
import { buildMoroccoCoverageSchema } from '@/lib/lso/schemas';
import {
  DELIVERY_DAYS_TYPICAL,
  SHIPPING_FEE_MIN,
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE_MAX,
  RETURN_WINDOW_DAYS,
  REFUND_DAYS_MAX,
  daysFr,
  withinDaysAr,
  shippingZoneLines,
  returnPolicySentence,
} from '@/lib/geo/facts';
import { Banknote, Clock, MapPin, Truck, RotateCcw, Wallet } from 'lucide-react';
import { shareMetadata } from '@/lib/seo/share-metadata';

export const revalidate = 86400; // 24h

// ── Metadata ──────────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';
  const base  = `https://remo.ma/${locale}/livraison`;

  const { min, max } = DELIVERY_DAYS_TYPICAL;

  return {
    // absolute: the brand is already in the title, the root template would add it twice
    title: {
      absolute: isAr
        ? 'التوصيل في المغرب — ريمو.ما | المدة والرسوم والدفع عند الاستلام'
        : 'Livraison au Maroc — Remo.ma | Délais, frais et paiement à la livraison',
    },
    description: isAr
      ? `ريمو.ما يوصل إلى جميع أنحاء المغرب خلال ${min} إلى ${max} أيام في المتوسط. الرسوم من ${SHIPPING_FEE_MIN} إلى ${SHIPPING_FEE_MAX} درهماً حسب المدينة ومجانية من ${FREE_SHIPPING_THRESHOLD} درهم، والدفع عند الاستلام، والإرجاع مجاني ${withinDaysAr(RETURN_WINDOW_DAYS)}.`
      : `Remo.ma livre partout au Maroc en ${min} à ${max} jours en moyenne. Frais de ${SHIPPING_FEE_MIN} à ${SHIPPING_FEE_MAX} MAD selon la ville, offerts dès ${FREE_SHIPPING_THRESHOLD} MAD, paiement à la livraison et retour gratuit sous ${daysFr(RETURN_WINDOW_DAYS)}.`,
    alternates: {
      canonical: base,
      languages: {
        fr: `https://remo.ma/fr/livraison`,
        ar: `https://remo.ma/ar/livraison`,
      },
    },
    ...shareMetadata({
      locale,
      path: '/livraison',
      title: isAr ? 'التوصيل في المغرب — ريمو.ما' : 'Livraison au Maroc — Remo.ma',
      description: isAr
        ? `توصيل إلى جميع أنحاء المغرب خلال ${min} إلى ${max} أيام في المتوسط، مع الدفع عند الاستلام`
        : `Livraison partout au Maroc en ${min} à ${max} jours en moyenne, avec paiement à la livraison`,
    }),
  };
}

// ── Highlights ────────────────────────────────────────────────────────────────

const { min: DAYS_MIN, max: DAYS_MAX } = DELIVERY_DAYS_TYPICAL;

const HIGHLIGHTS_FR = [
  { icon: Truck,      text: 'Livraison partout au Maroc' },
  { icon: Clock,      text: `${DAYS_MIN} à ${DAYS_MAX} jours en moyenne` },
  { icon: Banknote,   text: 'Paiement en espèces à la livraison' },
  { icon: MapPin,     text: `Frais de ${SHIPPING_FEE_MIN} à ${SHIPPING_FEE_MAX} MAD selon la ville` },
  { icon: Truck,      text: `Livraison gratuite dès ${FREE_SHIPPING_THRESHOLD} MAD d'achat` },
  { icon: RotateCcw,  text: `Retour gratuit sous ${daysFr(RETURN_WINDOW_DAYS)}` },
  { icon: Wallet,     text: `Remboursement sous ${daysFr(REFUND_DAYS_MAX)} après la demande de retour` },
];

const HIGHLIGHTS_AR = [
  { icon: Truck,      text: 'التوصيل إلى جميع أنحاء المغرب' },
  { icon: Clock,      text: `من ${DAYS_MIN} إلى ${DAYS_MAX} أيام في المتوسط` },
  { icon: Banknote,   text: 'الدفع نقداً عند الاستلام' },
  { icon: MapPin,     text: `الرسوم من ${SHIPPING_FEE_MIN} إلى ${SHIPPING_FEE_MAX} درهماً حسب المدينة` },
  { icon: Truck,      text: `التوصيل مجاني لكل طلب من ${FREE_SHIPPING_THRESHOLD} درهم` },
  { icon: RotateCcw,  text: `إرجاع مجاني ${withinDaysAr(RETURN_WINDOW_DAYS)}` },
  { icon: Wallet,     text: `استرجاع المبلغ ${withinDaysAr(REFUND_DAYS_MAX)} من طلب الإرجاع` },
];

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function LivraisonPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale }  = await params;
  const isAr        = locale === 'ar';
  const cities      = getCitiesSortedByRank();
  const highlights  = isAr ? HIGHLIGHTS_AR : HIGHLIGHTS_FR;

  return (
    <>
      <JsonLd
        id="schema-morocco-delivery"
        schema={buildMoroccoCoverageSchema(locale as 'fr' | 'ar')}
      />

      <main
        dir={isAr ? 'rtl' : 'ltr'}
        className="min-h-screen bg-[var(--color-surface-base)]"
      >
        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <section className="bg-[var(--color-text-primary)] text-white pt-14 pb-16 px-4">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 mb-6 text-sm font-medium">
              <Truck size={15} />
              <span>{isAr ? 'التوصيل في المغرب' : 'Livraison Maroc'}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black leading-[1.15] mb-4">
              {isAr
                ? 'نوصل إلى أي مكان في المغرب'
                : 'Nous livrons partout au Maroc'}
            </h1>
            <p className="text-white/75 text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
              {isAr
                ? `الدار البيضاء، الرباط، مراكش، طنجة، أكادير، فاس وباقي مدن المغرب، خلال ${DAYS_MIN} إلى ${DAYS_MAX} أيام في المتوسط مع الدفع عند الاستلام.`
                : `Casablanca, Rabat, Marrakech, Tanger, Agadir, Fès et toutes les autres villes du Maroc, en ${DAYS_MIN} à ${DAYS_MAX} jours en moyenne, avec paiement à la livraison.`}
            </p>
          </div>
        </section>

        {/* ── Highlights grid ──────────────────────────────────────────── */}
        <section className="px-4 py-10 max-w-4xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {highlights.map(({ icon: Icon, text }) => (
              <div
                key={text}
                className="flex items-start gap-3 p-4 rounded-[var(--radius-lg)] bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]"
              >
                <span className="mt-0.5 flex-none">
                  <Icon size={16} className="text-[var(--color-primary)]" />
                </span>
                <span className="text-[13px] font-medium text-[var(--color-text-primary)] leading-snug">
                  {text}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ── Cities grid ──────────────────────────────────────────────── */}
        <section className="px-4 pb-16 max-w-4xl mx-auto">
          <h2 className="text-xl font-black text-[var(--color-text-primary)] mb-6">
            {isAr ? 'المدن الرئيسية' : 'Villes principales'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {cities.map(city => {
              const name = isAr ? city.nameAr : city.nameFr;
              const time = formatDeliveryTime(city, isAr ? 'ar' : 'fr');
              const fee  = formatDeliveryFee(city, isAr ? 'ar' : 'fr');

              return (
                <Link
                  key={city.slug}
                  href={`/${locale}/livraison/${city.slug}`}
                  className="group flex items-center gap-4 p-5 rounded-[var(--radius-xl)] bg-[var(--color-surface-card)] border border-[var(--color-surface-border)] hover:border-[var(--color-primary)] hover:shadow-md transition-all duration-200"
                >
                  {/* Color accent */}
                  <span
                    className="w-3 h-12 rounded-full flex-none"
                    style={{ background: city.accentColor }}
                    aria-hidden="true"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-[var(--color-text-primary)] text-base">
                        {name}
                      </span>
                      {city.delivery.codAvailable && (
                        <span className="text-[10px] font-bold bg-green-50 text-green-700 border border-green-200 rounded-full px-2 py-0.5">
                          {isAr ? 'COD' : 'COD'}
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] text-[var(--color-text-subtle)] mt-0.5 truncate">
                      {isAr ? city.regionAr : city.region}
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-[var(--color-text-secondary)]">
                        <Clock size={10} />
                        {time}
                      </span>
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-[var(--color-text-secondary)]">
                        <Truck size={10} />
                        {fee}
                      </span>
                    </div>
                  </div>

                  <MapPin
                    size={16}
                    className="text-[var(--color-text-subtle)] group-hover:text-[var(--color-primary)] transition-colors flex-none"
                  />
                </Link>
              );
            })}
          </div>
        </section>

        {/* ── Fees by city (same table as checkout) ──────────────────────── */}
        <section className="px-4 pb-10 max-w-4xl mx-auto">
          <h2 className="text-xl font-black text-[var(--color-text-primary)] mb-4">
            {isAr ? 'رسوم التوصيل حسب المدينة' : 'Frais de livraison par ville'}
          </h2>
          <ul className="rounded-[var(--radius-xl)] bg-[var(--color-surface-card)] border border-[var(--color-surface-border)] divide-y divide-[var(--color-surface-border)]">
            {shippingZoneLines(isAr ? 'ar' : 'fr').map(line => (
              <li key={line} className="flex items-start gap-3 px-5 py-3 text-sm text-[var(--color-text-secondary)] leading-relaxed">
                <Truck size={14} className="mt-1 flex-none text-[var(--color-primary)]" aria-hidden="true" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[12px] text-[var(--color-text-subtle)]">
            {isAr
              ? 'هذه هي الرسوم نفسها التي تظهر عند إتمام الطلب.'
              : 'Ce sont les mêmes frais que ceux affichés au moment de la commande.'}
          </p>
        </section>

        {/* ── Returns (owner's return policy) ───────────────────────────────── */}
        <section className="px-4 pb-16 max-w-4xl mx-auto">
          <div className="rounded-[var(--radius-xl)] bg-[var(--color-surface-elevated)] border border-[var(--color-surface-border)] p-6">
            <div className="flex items-center gap-2 mb-2">
              <RotateCcw size={18} className="text-[var(--color-primary)]" aria-hidden="true" />
              <h2 className="font-black text-[var(--color-text-primary)]">
                {isAr ? 'الإرجاع والاسترجاع' : 'Retours et remboursement'}
              </h2>
            </div>
            <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
              {returnPolicySentence(isAr ? 'ar' : 'fr')}
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
