/**
 * /[locale]/livraison — Morocco Delivery Hub
 *
 * SEO pillar page for all delivery coverage.
 * Links to all 6 city landing pages.
 * ISR: revalidate every 24h (delivery info rarely changes).
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import { getCitiesSortedByRank, formatDeliveryTime, formatDeliveryFee } from '@/lib/lso/cities';
import JsonLd from '@/components/seo/JsonLd';
import { buildMoroccoCoverageSchema } from '@/lib/lso/schemas';
import { CheckCircle2, Clock, MapPin, Truck, Shield, CreditCard } from 'lucide-react';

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

  return {
    title: isAr
      ? 'التوصيل في المغرب — ريمو.ما | سريع، موثوق، بأفضل الأسعار'
      : 'Livraison au Maroc — Remo.ma | Rapide, fiable, meilleurs prix',
    description: isAr
      ? 'ريمو.ما يوصل إلى جميع مدن المغرب: الدار البيضاء، الرباط، مراكش، طنجة، أكادير، فاس. دفع عند الاستلام، توصيل سريع، تتبع فوري.'
      : 'Remo.ma livre dans toutes les villes du Maroc : Casablanca, Rabat, Marrakech, Tanger, Agadir, Fès. Paiement à la livraison, livraison express, suivi en temps réel.',
    alternates: {
      canonical: base,
      languages: {
        fr: `https://remo.ma/fr/livraison`,
        ar: `https://remo.ma/ar/livraison`,
      },
    },
    openGraph: {
      title: isAr ? 'التوصيل في المغرب — ريمو.ما' : 'Livraison au Maroc — Remo.ma',
      description: isAr
        ? 'توصيل سريع لجميع مدن المغرب مع الدفع عند الاستلام'
        : 'Livraison rapide dans tout le Maroc avec paiement à la livraison',
      url: base,
      siteName: 'Remo.ma',
    },
  };
}

// ── Highlights ────────────────────────────────────────────────────────────────

const HIGHLIGHTS_FR = [
  { icon: Truck,        text: 'Livraison dans tout le Maroc' },
  { icon: CreditCard,   text: 'Paiement à la livraison (COD)' },
  { icon: Clock,        text: 'Express 24-48h dans les grandes villes' },
  { icon: Shield,       text: 'Produits garantis et authentiques' },
  { icon: CheckCircle2, text: 'Suivi en temps réel par SMS' },
  { icon: MapPin,       text: '+200 villes desservies' },
];

const HIGHLIGHTS_AR = [
  { icon: Truck,        text: 'التوصيل في جميع مدن المغرب' },
  { icon: CreditCard,   text: 'الدفع عند الاستلام متاح' },
  { icon: Clock,        text: 'توصيل سريع 24-48 ساعة في الكبرى' },
  { icon: Shield,       text: 'منتجات أصلية ومضمونة' },
  { icon: CheckCircle2, text: 'تتبع فوري عبر SMS' },
  { icon: MapPin,       text: '+200 مدينة تُخدم' },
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
                ? 'الدار البيضاء، الرباط، مراكش، طنجة، أكادير، فاس وأكثر من 200 مدينة — بأسرع التوصيل وأضمن الأسعار.'
                : 'Casablanca, Rabat, Marrakech, Tanger, Agadir, Fès et plus de 200 villes — la livraison la plus rapide et fiable du Maroc.'}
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
                      {city.delivery.expressAvailable && (
                        <span className="text-[10px] font-bold text-orange-600">
                          {isAr ? 'سريع' : 'Express'}
                        </span>
                      )}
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

        {/* ── National coverage note ────────────────────────────────────── */}
        <section className="px-4 pb-16 max-w-4xl mx-auto">
          <div className="rounded-[var(--radius-xl)] bg-[var(--color-surface-elevated)] border border-[var(--color-surface-border)] p-6 text-center">
            <MapPin size={24} className="mx-auto text-[var(--color-primary)] mb-3" />
            <h3 className="font-black text-[var(--color-text-primary)] mb-2">
              {isAr ? 'توصيل وطني شامل' : 'Couverture nationale complète'}
            </h3>
            <p className="text-sm text-[var(--color-text-secondary)] max-w-lg mx-auto leading-relaxed">
              {isAr
                ? 'بالإضافة للمدن الكبرى، نوصل إلى جميع المدن والقرى المغربية. تواصل معنا للتأكد من التغطية في منطقتك.'
                : 'En plus des grandes villes, nous livrons dans toutes les villes et communes du Maroc. Contactez-nous pour confirmer la couverture dans votre région.'}
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
