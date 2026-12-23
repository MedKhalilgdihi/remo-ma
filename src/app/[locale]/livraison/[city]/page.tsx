/**
 * /[locale]/livraison/[city] — City-Specific Delivery Landing Page
 *
 * Fully static (ISR 24h) — one page per city per locale = 12 pages.
 * Each page is a rich local SEO signal with:
 * - LocalBusiness + ServiceArea + FAQ JSON-LD
 * - City-specific h1, delivery info, FAQ
 * - Internal links to popular categories
 * - Structured metadata with geographic signals
 */

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  getCity,
  CITY_SLUGS,
  formatDeliveryTime,
  formatDeliveryFee,
  getAllCities,
} from '@/lib/lso/cities';
import {
  buildCityLocalBusinessSchema,
  buildServiceAreaSchema,
  buildCityFAQSchema,
  buildCityFaqs,
  buildCityBreadcrumbSchema,
  buildCityWebPageSchema,
} from '@/lib/lso/schemas';
import { RETURN_WINDOW_DAYS, daysFr, withinDaysAr } from '@/lib/geo/facts';
import JsonLd from '@/components/seo/JsonLd';
import {
  Truck, Clock, Banknote,
  MapPin, ArrowRight, Shield, RotateCcw,
} from 'lucide-react';

export const revalidate = 86400; // 24h ISR

// ── Static params ─────────────────────────────────────────────────────────────

export function generateStaticParams() {
  const locales = ['fr', 'ar'];
  return CITY_SLUGS.flatMap(city =>
    locales.map(locale => ({ locale, city }))
  );
}

// ── Metadata ──────────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; city: string }>;
}): Promise<Metadata> {
  const { locale, city: citySlug } = await params;
  const city = getCity(citySlug);
  if (!city) return {};

  const isAr  = locale === 'ar';
  const name  = isAr ? city.nameAr : city.nameFr;
  const time  = formatDeliveryTime(city, isAr ? 'ar' : 'fr');
  const fee   = formatDeliveryFee(city, isAr ? 'ar' : 'fr');
  const base  = `https://remo.ma/${locale}/livraison/${city.slug}`;

  const title = isAr
    ? `توصيل ريمو.ما إلى ${name} — ${time} | ${fee}`
    : `Livraison Remo.ma à ${name} — ${time} | ${fee}`;

  const description = isAr ? city.descriptionAr : city.descriptionFr;

  const keywords = [
    ...(isAr ? city.keywordsAr : city.keywordsFr),
    ...(isAr
      ? [`ريمو.ما ${name}`, `توصيل ${name}`, `شراء اونلاين ${name}`]
      : [`remo.ma ${city.nameFr.toLowerCase()}`, `livraison ${city.nameFr.toLowerCase()}`, `achat en ligne ${city.nameFr.toLowerCase()}`]),
  ];

  return {
    title,
    description,
    keywords: keywords.join(', '),
    alternates: {
      canonical: base,
      languages: {
        fr: `https://remo.ma/fr/livraison/${city.slug}`,
        ar: `https://remo.ma/ar/livraison/${city.slug}`,
      },
    },
    openGraph: {
      title,
      description,
      url: base,
      siteName: 'Remo.ma',
      locale:   isAr ? 'ar_MA' : 'fr_MA',
      type:     'website',
    },
    twitter: {
      card:        'summary_large_image',
      title,
      description,
    },
  };
}

// ── Popular categories for internal linking ───────────────────────────────────

// Slugs verified against WooCommerce (Dec 2026), all holding products. The
// old list (smartphones, laptops, accessoires, tablettes, samsung, apple)
// pointed every city page at six categories that do not exist (404).
const POPULAR_CATEGORIES = [
  { slug: 'protection',          fr: 'Toutes les protections', ar: 'كل منتجات الحماية' },
  { slug: 'coques-iphone',       fr: 'Coques iPhone',          ar: 'أغطية آيفون' },
  { slug: 'coques-samsung',      fr: 'Coques Samsung',         ar: 'أغطية سامسونج' },
  { slug: 'pochette-samsung',    fr: 'Pochettes Samsung',      ar: 'حافظات سامسونج' },
  { slug: 'pochette-xiaomi',     fr: 'Pochettes Xiaomi',       ar: 'حافظات شاومي' },
  { slug: 'coques-tablette',     fr: 'Coques Tablette',        ar: 'أغطية الأجهزة اللوحية' },
];

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function CityDeliveryPage({
  params,
}: {
  params: Promise<{ locale: string; city: string }>;
}) {
  const { locale, city: citySlug } = await params;
  const city = getCity(citySlug);
  if (!city) notFound();

  const isAr    = locale === 'ar';
  const loc     = isAr ? 'ar' : 'fr' as const;
  const name    = isAr ? city.nameAr : city.nameFr;
  const _region = isAr ? city.regionAr : city.region; void _region;
  const time    = formatDeliveryTime(city, loc);
  const fee     = formatDeliveryFee(city, loc);
  const otherCities = getAllCities().filter(c => c.slug !== city.slug).slice(0, 4);

  // Same entries as the FAQPage JSON-LD (lib/lso/schemas.ts)
  const faqs = buildCityFaqs(city, loc).map(f => ({ q: f.question, a: f.answer }));

  return (
    <>
      {/* JSON-LD schemas */}
      <JsonLd id={`schema-lb-${city.slug}`}        schema={buildCityLocalBusinessSchema(city, loc)} />
      <JsonLd id={`schema-sa-${city.slug}`}         schema={buildServiceAreaSchema(city, loc)} />
      <JsonLd id={`schema-faq-${city.slug}`}        schema={buildCityFAQSchema(city, loc)} />
      <JsonLd id={`schema-breadcrumb-${city.slug}`} schema={buildCityBreadcrumbSchema(city, loc)} />
      <JsonLd id={`schema-wp-${city.slug}`}         schema={buildCityWebPageSchema(city, loc)} />

      <main dir={isAr ? 'rtl' : 'ltr'} className="min-h-screen bg-[var(--color-surface-base)]">

        {/* ── Breadcrumb ────────────────────────────────────────────────── */}
        <nav aria-label={isAr ? 'مسار التنقل' : 'Fil d\'Ariane'} className="px-4 pt-4 max-w-4xl mx-auto">
          <ol className="flex items-center gap-2 text-[11px] text-[var(--color-text-subtle)]">
            <li><Link href={`/${locale}`} className="hover:text-[var(--color-text-primary)]">{isAr ? 'الرئيسية' : 'Accueil'}</Link></li>
            <li aria-hidden><ArrowRight size={10} className={isAr ? 'rotate-180' : ''} /></li>
            <li><Link href={`/${locale}/livraison`} className="hover:text-[var(--color-text-primary)]">{isAr ? 'التوصيل' : 'Livraison'}</Link></li>
            <li aria-hidden><ArrowRight size={10} className={isAr ? 'rotate-180' : ''} /></li>
            <li className="text-[var(--color-text-primary)] font-semibold" aria-current="page">{name}</li>
          </ol>
        </nav>

        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <section className="px-4 pt-8 pb-10 max-w-4xl mx-auto">
          <div
            className="rounded-[var(--radius-xl)] p-6 sm:p-8 text-white"
            style={{ background: `linear-gradient(135deg, ${city.accentColor} 0%, ${city.accentColor}cc 100%)` }}
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center flex-none">
                <MapPin size={22} />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black mb-2" data-speakable>
                  {isAr
                    ? `التوصيل إلى ${name}`
                    : `Livraison à ${name}`}
                </h1>
                <p className="text-white/85 text-sm sm:text-base leading-relaxed max-w-xl">
                  {isAr ? city.descriptionAr : city.descriptionFr}
                </p>
              </div>
            </div>

            {/* Stats row */}
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                {
                  icon: Clock,
                  label: isAr ? 'وقت التوصيل' : 'Délai',
                  value: time,
                },
                {
                  icon: Truck,
                  label: isAr ? 'رسوم التوصيل' : 'Frais',
                  value: fee,
                },
                {
                  icon: Banknote,
                  label: isAr ? 'الدفع' : 'Paiement',
                  // Cash on delivery is the only payment method (lib/geo/facts.ts)
                  value: isAr ? 'عند الاستلام' : 'À la livraison',
                },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="bg-white/15 rounded-[var(--radius-lg)] p-3 text-center">
                  <Icon size={16} className="mx-auto mb-1 opacity-90" />
                  <div className="text-[10px] opacity-75 mb-0.5">{label}</div>
                  <div className="text-[13px] font-black">{value}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Delivery details ──────────────────────────────────────────── */}
        <section className="px-4 pb-10 max-w-4xl mx-auto">
          <h2 className="text-lg font-black text-[var(--color-text-primary)] mb-4" data-speakable>
            {isAr ? `تفاصيل التوصيل — ${name}` : `Détails de livraison — ${name}`}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                icon: Clock,
                title: isAr ? 'مدة التوصيل' : 'Délai moyen',
                desc:  isAr ? `${time} في المتوسط` : `${time} en moyenne`,
              },
              {
                icon: Truck,
                title: isAr ? 'رسوم التوصيل' : 'Frais de livraison',
                desc:  fee,
              },
              {
                icon: Banknote,
                title: isAr ? 'الدفع عند الاستلام' : 'Paiement à la livraison',
                desc:  isAr ? 'نقداً عند استلام الطرد' : 'En espèces, à la réception du colis',
              },
              {
                icon: RotateCcw,
                title: isAr ? 'الإرجاع' : 'Retour',
                desc:  isAr
                  ? `مجاني ${withinDaysAr(RETURN_WINDOW_DAYS)} من التسليم`
                  : `Gratuit sous ${daysFr(RETURN_WINDOW_DAYS)} après la livraison`,
              },
              {
                icon: Shield,
                title: isAr ? 'المدن المجاورة' : 'Villes desservies',
                desc:  city.nearbyCities.slice(0, 3).join(', ') + (city.nearbyCities.length > 3 ? '…' : ''),
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="flex gap-3 p-4 rounded-[var(--radius-lg)] bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]"
              >
                <span className="flex-none mt-0.5">
                  <Icon size={16} className="text-[var(--color-primary)]" />
                </span>
                <div>
                  <div className="text-[13px] font-bold text-[var(--color-text-primary)]">{title}</div>
                  <div className="text-[12px] text-[var(--color-text-secondary)] mt-0.5">{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Internal links: categories ────────────────────────────────── */}
        <section className="px-4 pb-10 max-w-4xl mx-auto">
          <h2 className="text-lg font-black text-[var(--color-text-primary)] mb-4">
            {isAr
              ? `تسوق وأنت في ${name}`
              : `Achetez depuis ${name}`}
          </h2>
          <div className="flex flex-wrap gap-2">
            {POPULAR_CATEGORIES.map(cat => (
              <Link
                key={cat.slug}
                href={`/${locale}/category/${cat.slug}`}
                className="px-4 py-2 rounded-full bg-[var(--color-surface-card)] border border-[var(--color-surface-border)] text-[13px] font-medium text-[var(--color-text-primary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition-colors"
              >
                {isAr ? cat.ar : cat.fr}
              </Link>
            ))}
          </div>
        </section>

        {/* ── FAQ ──────────────────────────────────────────────────────── */}
        <section className="px-4 pb-10 max-w-4xl mx-auto">
          <h2 className="text-lg font-black text-[var(--color-text-primary)] mb-4">
            {isAr ? 'أسئلة شائعة' : 'Questions fréquentes'}
          </h2>
          <div className="space-y-3">
            {faqs.map(({ q, a }) => (
              <details
                key={q}
                className="group rounded-[var(--radius-lg)] bg-[var(--color-surface-card)] border border-[var(--color-surface-border)] overflow-hidden"
              >
                <summary className="flex items-center justify-between gap-3 p-4 cursor-pointer list-none font-semibold text-[14px] text-[var(--color-text-primary)] select-none">
                  <span>{q}</span>
                  <ArrowRight
                    size={14}
                    className="flex-none text-[var(--color-text-subtle)] rotate-90 group-open:rotate-[270deg] transition-transform duration-200"
                  />
                </summary>
                <div className="px-4 pb-4 text-[13px] text-[var(--color-text-secondary)] leading-relaxed border-t border-[var(--color-surface-border)] pt-3">
                  {a}
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* ── Other cities ─────────────────────────────────────────────── */}
        <section className="px-4 pb-16 max-w-4xl mx-auto">
          <h2 className="text-lg font-black text-[var(--color-text-primary)] mb-4">
            {isAr ? 'مدن أخرى' : 'Autres villes'}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {otherCities.map(c => (
              <Link
                key={c.slug}
                href={`/${locale}/livraison/${c.slug}`}
                className="group p-4 rounded-[var(--radius-lg)] bg-[var(--color-surface-card)] border border-[var(--color-surface-border)] hover:border-[var(--color-primary)] text-center transition-colors"
              >
                <span
                  className="inline-block w-2 h-2 rounded-full mb-2"
                  style={{ background: c.accentColor }}
                  aria-hidden="true"
                />
                <div className="text-[13px] font-bold text-[var(--color-text-primary)]">
                  {isAr ? c.nameAr : c.nameFr}
                </div>
                <div className="text-[11px] text-[var(--color-text-subtle)] mt-0.5">
                  {formatDeliveryTime(c, loc)}
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── CTA ──────────────────────────────────────────────────────── */}
        <section className="px-4 pb-16 max-w-4xl mx-auto">
          <div className="rounded-[var(--radius-xl)] bg-[var(--color-text-primary)] text-white p-8 text-center">
            <h3 className="text-xl font-black mb-2">
              {isAr
                ? `اطلب الآن — نوصل إلى ${name}!`
                : `Commandez maintenant — Livraison à ${name} !`}
            </h3>
            <p className="text-white/75 text-sm mb-5">
              {isAr
                ? `${time} في المتوسط، والدفع عند الاستلام`
                : `${time} en moyenne, paiement à la livraison`}
            </p>
            <Link
              href={`/${locale}`}
              className="inline-flex items-center gap-2 bg-white text-[var(--color-text-primary)] px-6 py-3 rounded-full font-bold text-sm hover:bg-white/90 transition-colors"
            >
              {isAr ? 'تسوق الآن' : 'Voir les produits'}
              <ArrowRight size={15} className={isAr ? 'rotate-180' : ''} />
            </Link>
          </div>
        </section>

      </main>
    </>
  );
}
