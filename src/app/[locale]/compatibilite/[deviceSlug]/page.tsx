/**
 * /[locale]/compatibilite/[deviceSlug]
 * ─────────────────────────────────────────────────────────────────────────────
 * GEO/AI visibility: programmatic device compatibility landing pages.
 *
 * Example URL: /fr/compatibilite/galaxy-s25-ultra
 * Example URL: /ar/compatibilite/iphone-16-pro-max
 *
 * Target queries (French):
 *   "meilleure coque samsung galaxy s25 ultra"
 *   "accessoires iphone 16 pro max maroc"
 *   "chargeur compatible galaxy s25"
 *
 * Target queries (Arabic):
 *   "أفضل غطاء سامسونغ s25 ultra"
 *   "إكسسوارات ايفون 16 المغرب"
 *
 * SEO strategy:
 *  - One page per device in EntityGraph (7 devices × 2 locales = 14 pages)
 *  - Rich JSON-LD: ItemList + FAQPage + WebPage/speakable
 *  - Server-rendered, ISR = 24h
 *  - Each category card links to filtered category page with brand param
 *  - Real product count fetched from WC for freshness signals
 */

import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight, ShieldCheck, Zap, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DEVICE_ENTITIES,
  resolveDevice,
  getDeviceEcosystem,
  getUseCaseChains,
} from '@/lib/knowledge/EntityGraph';
import { getProducts } from '@/lib/woocommerce.server';
import JsonLd from '@/components/seo/JsonLd';
import Breadcrumb from '@/components/ui/Breadcrumb';
import {
  buildCompatibilityPageSchemas,
  type CompatibilityPageData,
} from '@/lib/seo/compatibility-schema';
import { SITE_URL } from '@/lib/seo/schemas';
import { PRERENDER_CATALOG } from '@/lib/build-flags';

// Rendered on each request — see product/[slug]/page.tsx: the locale comes
// from request headers (next-intl), so on-demand static generation fails.
// WooCommerce responses stay cached by wcFetch (next.revalidate).
export const revalidate = 0;

// ── Static params ─────────────────────────────────────────────────────────────
// Off at build time unless PRERENDER_CATALOG=1 (lib/build-flags.ts): each
// device page calls WooCommerce. They render on first visit (ISR).

export function generateStaticParams() {
  if (!PRERENDER_CATALOG) return [];
  return DEVICE_ENTITIES.flatMap(device => [
    { locale: 'fr', deviceSlug: device.id },
    { locale: 'ar', deviceSlug: device.id },
  ]);
}

// ── Metadata ──────────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; deviceSlug: string }>;
}): Promise<Metadata> {
  const { locale, deviceSlug } = await params;
  const device = resolveDevice(deviceSlug);
  if (!device) return { title: 'Appareil introuvable' };

  const isAr   = locale === 'ar';
  const name   = isAr ? device.nameAr : device.nameFr;
  const pageUrl = `${SITE_URL}/${locale}/compatibilite/${deviceSlug}`;

  const titleFr  = `Meilleures coques & accessoires pour ${name} au Maroc | Remo.ma`;
  const titleAr  = `أفضل أغطية وإكسسوارات لهاتف ${name} في المغرب | ريمو.ما`;
  const descFr   = `Découvrez les meilleures coques, verres trempés, chargeurs et accessoires compatibles avec le ${name} au Maroc. Livraison rapide, paiement à la livraison.`;
  const descAr   = `اكتشف أفضل الأغطية والواقيات والشواحن والإكسسوارات المتوافقة مع هاتف ${name} في المغرب. توصيل سريع ودفع عند الاستلام.`;

  return {
    // absolute: the titles already end with the site name (the layout
    // template used to add a second "| Remo.ma")
    title:       { absolute: isAr ? titleAr : titleFr },
    description: isAr ? descAr : descFr,
    keywords: isAr
      ? [name, `إكسسوارات ${name}`, `غطاء ${name}`, 'المغرب', 'ريمو']
      : [name, `coque ${name}`, `accessoires ${name}`, 'Maroc', 'remo'],
    alternates: {
      canonical: pageUrl,
      languages: {
        fr: `${SITE_URL}/fr/compatibilite/${deviceSlug}`,
        ar: `${SITE_URL}/ar/compatibilite/${deviceSlug}`,
      },
    },
    openGraph: {
      title:       isAr ? titleAr : titleFr,
      description: isAr ? descAr : descFr,
      url:         pageUrl,
      type:        'website',
      siteName:    'Remo.ma',
      locale:      isAr ? 'ar_MA' : 'fr_MA',
    },
  };
}

// ── Category definitions for the grid ────────────────────────────────────────

interface CategoryTile {
  slug:       string;
  nameFr:     string;
  nameAr:     string;
  icon:       string;
  hrefFr:     string;
  hrefAr:     string;
  descFr:     string;
  descAr:     string;
}

function buildCategoryTiles(brandSlug: string, deviceId: string): CategoryTile[] {
  const brand = encodeURIComponent(brandSlug);
  const deviceFilter = encodeURIComponent(deviceId);

  const base: Omit<CategoryTile, 'hrefFr' | 'hrefAr'>[] = [
    {
      slug: 'coques',
      nameFr: 'Coques & Étuis',
      nameAr: 'أغطية وحافظات',
      icon: '🛡️',
      descFr: 'Protection élégante et robuste',
      descAr: 'حماية أنيقة ومتينة',
    },
    {
      slug: 'verres-trempes',
      nameFr: 'Verres trempés',
      nameAr: 'واقيات الشاشة',
      icon: '🔲',
      descFr: 'Protection écran certifiée 9H',
      descAr: 'حماية شاشة معتمدة 9H',
    },
    {
      slug: 'chargeurs',
      nameFr: 'Chargeurs rapides',
      nameAr: 'شواحن سريعة',
      icon: '⚡',
      descFr: 'Charge rapide USB-C certifiée',
      descAr: 'شحن سريع USB-C معتمد',
    },
    {
      slug: 'ecouteurs',
      nameFr: 'Écouteurs & Casques',
      nameAr: 'سماعات',
      icon: '🎧',
      descFr: 'Audio premium compatible',
      descAr: 'صوت ممتاز متوافق',
    },
    {
      slug: 'batteries',
      nameFr: 'Batteries externes',
      nameAr: 'بطاريات خارجية',
      icon: '🔋',
      descFr: 'Autonomie prolongée en déplacement',
      descAr: 'طاقة إضافية للتنقل',
    },
    {
      slug: 'cables',
      nameFr: 'Câbles & Adaptateurs',
      nameAr: 'كابلات ومحولات',
      icon: '🔌',
      descFr: 'Câbles de charge et de données',
      descAr: 'كابلات شحن ونقل البيانات',
    },
  ];

  return base.map(c => ({
    ...c,
    hrefFr: `/fr/category/${c.slug}?brand=${brand}&device=${deviceFilter}`,
    hrefAr: `/ar/category/${c.slug}?brand=${brand}&device=${deviceFilter}`,
  }));
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function CompatibilityDevicePage({
  params,
}: {
  params: Promise<{ locale: string; deviceSlug: string }>;
}) {
  const { locale, deviceSlug } = await params;
  const device = resolveDevice(deviceSlug);
  if (!device) notFound();

  const isAr      = locale === 'ar';
  const ecosystem = getDeviceEcosystem(device.id);
  const name      = isAr ? device.nameAr : device.nameFr;
  const useCases  = getUseCaseChains(device.idealFor).slice(0, 3);
  const categories = buildCategoryTiles(device.brandSlug, device.id);

  // Fetch live product count for primary category (coques) — freshness signal
  const topProducts = await getProducts({
    per_page: 6,
    orderby:  'popularity',
    order:    'desc',
    ...(device.brandSlug ? { search: device.brandSlug } : {}),
  });

  const pageData: CompatibilityPageData = {
    device, ecosystem, locale, categories,
  };

  const schemas = buildCompatibilityPageSchemas(pageData);

  const breadcrumbs = [
    { label: isAr ? 'الرئيسية'     : 'Accueil',         href: `/${locale}` },
    { label: isAr ? 'دليل التوافق' : 'Compatibilité',   href: `/${locale}/compatibilite` },
    { label: name },
  ];

  return (
    <>
      {schemas.map((schema, i) => (
        <JsonLd key={i} id={`schema-compat-${i}`} schema={schema} />
      ))}

      <div className="bg-white min-h-screen">
        <div className="container-remo py-6 sm:py-10" dir={isAr ? 'rtl' : 'ltr'}>

          {/* Breadcrumb */}
          <Breadcrumb items={breadcrumbs} isRTL={isAr} className="mb-6" />

          {/* ── Hero ── */}
          <div
            data-speakable="intro"
            className={cn(
              'rounded-[var(--radius-xl)] overflow-hidden mb-8',
              'bg-gradient-to-br from-[var(--color-surface-warm)] to-[var(--color-bg)]',
              'border border-[var(--color-surface-border)]',
              'p-6 sm:p-10',
            )}
          >
            <div className={cn('flex items-start gap-4', isAr && 'flex-row-reverse')}>
              <div
                className={cn(
                  'w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex-none',
                  'bg-white shadow-md border border-[var(--color-surface-border)]',
                  'flex items-center justify-center text-3xl sm:text-4xl',
                )}
                aria-hidden="true"
              >
                📱
              </div>
              <div className={cn('flex-1', isAr && 'text-right')}>
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-brand)] mb-1.5">
                  {isAr ? 'دليل التوافق' : 'Guide de compatibilité'}
                </p>
                <h1 className="text-[22px] sm:text-[28px] font-extrabold text-[var(--color-text-primary)] leading-[1.2] mb-2">
                  {isAr
                    ? `إكسسوارات ${name}`
                    : `Accessoires pour ${name}`}
                </h1>
                <p className="text-[13.5px] text-[var(--color-text-muted)] leading-[1.7] max-w-[560px]">
                  {isAr
                    ? `تشكيلة كاملة من الأغطية والشواحن والسماعات المتوافقة مع هاتف ${name} — مع توصيل سريع في جميع أنحاء المغرب والدفع عند الاستلام.`
                    : `Sélection complète de coques, chargeurs et écouteurs compatibles avec le ${name} — livraison rapide dans tout le Maroc, paiement à la livraison.`}
                </p>

                {/* Trust chips */}
                <div className={cn('flex flex-wrap gap-2 mt-4', isAr && 'justify-end')}>
                  {[
                    { icon: <ShieldCheck size={11} />, fr: 'Compatibilité vérifiée', ar: 'توافق مضمون' },
                    { icon: <Zap size={11} />, fr: 'Livraison 24–48h', ar: 'توصيل 24-48 ساعة' },
                    { icon: <Star size={11} />, fr: 'Paiement à la livraison', ar: 'الدفع عند الاستلام' },
                  ].map((chip, i) => (
                    <span
                      key={i}
                      className={cn(
                        'inline-flex items-center gap-1.5 px-2.5 py-1',
                        'rounded-full text-[11px] font-semibold',
                        'bg-white border border-[var(--color-surface-border)]',
                        'text-[var(--color-text-muted)]',
                      )}
                    >
                      <span className="text-[var(--color-brand)]">{chip.icon}</span>
                      {isAr ? chip.ar : chip.fr}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── Category grid ── */}
          <section>
            <h2 className={cn(
              'text-[18px] font-bold text-[var(--color-text-primary)] mb-5',
              isAr && 'text-right',
            )}>
              {isAr
                ? `تصفح الإكسسوارات حسب الفئة`
                : `Accessoires par catégorie`}
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              {categories.map(cat => (
                <Link
                  key={cat.slug}
                  href={isAr ? cat.hrefAr : cat.hrefFr}
                  className={cn(
                    'group rounded-[var(--radius-lg)] border border-[var(--color-surface-border)]',
                    'bg-[var(--color-surface-warm)] hover:bg-white',
                    'hover:border-[var(--color-text-primary)] hover:shadow-md',
                    'transition-all duration-200',
                    'p-4 sm:p-5',
                    'flex flex-col gap-2',
                    isAr && 'text-right items-end',
                  )}
                >
                  <span className="text-2xl sm:text-3xl" aria-hidden="true">{cat.icon}</span>
                  <p className="text-[13px] font-bold text-[var(--color-text-primary)] leading-[1.3]">
                    {isAr ? cat.nameAr : cat.nameFr}
                  </p>
                  <p className="text-[11.5px] text-[var(--color-text-muted)] leading-[1.4]">
                    {isAr ? cat.descAr : cat.descFr}
                  </p>
                  <span className={cn(
                    'inline-flex items-center gap-1 mt-auto',
                    'text-[11px] font-semibold text-[var(--color-brand)]',
                    'group-hover:gap-2 transition-all',
                    isAr && 'flex-row-reverse',
                  )}>
                    {isAr ? 'عرض المنتجات' : 'Voir les produits'}
                    <ChevronRight size={11} className={isAr ? 'rotate-180' : ''} />
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {/* ── Use cases ── */}
          {useCases.length > 0 && (
            <section className="mt-10">
              <h2 className={cn(
                'text-[18px] font-bold text-[var(--color-text-primary)] mb-5',
                isAr && 'text-right',
              )}>
                {isAr
                  ? `${name} — الاستخدامات المثالية`
                  : `${name} — Usages recommandés`}
              </h2>
              <div className="flex flex-wrap gap-3">
                {useCases.map(uc => (
                  <div
                    key={uc.id}
                    className={cn(
                      'flex items-center gap-2 px-3.5 py-2.5',
                      'rounded-[var(--radius-md)] border border-[var(--color-surface-border)]',
                      'bg-[var(--color-surface-warm)]',
                      isAr && 'flex-row-reverse',
                    )}
                  >
                    <span className="text-xl" aria-hidden="true">{uc.emojiIcon}</span>
                    <span className="text-[12.5px] font-semibold text-[var(--color-text-primary)]">
                      {isAr ? uc.labelAr : uc.labelFr}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ── FAQ section — speakable for voice + AI Overviews ── */}
          <section
            data-speakable="faq"
            className="mt-10"
          >
            <h2 className={cn(
              'text-[18px] font-bold text-[var(--color-text-primary)] mb-5',
              isAr && 'text-right',
            )}>
              {isAr ? 'أسئلة شائعة' : 'Questions fréquentes'}
            </h2>

            <div className="divide-y divide-[var(--color-surface-border)] border border-[var(--color-surface-border)] rounded-[var(--radius-lg)] overflow-hidden">
              {(isAr ? [
                {
                  q: `ما هو أفضل غطاء لهاتف ${name} في المغرب؟`,
                  a: `أفضل أغطية ${name} في المغرب هي الأغطية العسكرية المتينة للحماية القصوى، والأغطية الشفافة الرفيعة للحفاظ على شكل الهاتف. تجد هذه الأغطية بأسعار مناسبة في ريمو.ما مع الدفع عند الاستلام.`,
                },
                {
                  q: `ما هي الإكسسوارات المتوافقة مع ${name}؟`,
                  a: `${name} متوافق مع الأغطية الخاصة به وواقيات الشاشة المقوى والشواحن السريعة USB-C وسماعات البلوتوث والبطاريات الخارجية. كل هذه الإكسسوارات متوفرة في ريمو.ما.`,
                },
                {
                  q: `أين أشتري إكسسوارات ${name} في المغرب؟`,
                  a: `ريمو.ما هو المتجر الإلكتروني المغربي المتخصص في إكسسوارات الهواتف. توصيل سريع لجميع مدن المغرب مع الدفع عند الاستلام.`,
                },
              ] : [
                {
                  q: `Quelle est la meilleure coque pour le ${name} ?`,
                  a: `Les meilleures coques pour le ${name} sont les coques militaires robustes pour une protection maximale, ou les coques slim transparentes pour conserver le design d'origine. Retrouvez-les à prix compétitif sur Remo.ma avec livraison au Maroc.`,
                },
                {
                  q: `Quels accessoires sont compatibles avec le ${name} ?`,
                  a: `Le ${name} est compatible avec les coques sur mesure, les verres trempés 9H, les chargeurs USB-C rapides, les écouteurs Bluetooth et les batteries externes. Tous disponibles sur Remo.ma.`,
                },
                {
                  q: `Où acheter des accessoires ${name} au Maroc ?`,
                  a: `Remo.ma est votre boutique en ligne marocaine spécialisée en accessoires téléphone. Livraison rapide dans toutes les villes du Maroc avec paiement à la livraison disponible.`,
                },
              ]).map(({ q, a }, i) => (
                <div key={i} className={cn('bg-white p-4', isAr && 'text-right')}>
                  <p className="text-[13.5px] font-bold text-[var(--color-text-primary)] mb-1.5">
                    {q}
                  </p>
                  <p className="text-[12.5px] text-[var(--color-text-muted)] leading-[1.7]">
                    {a}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* ── Top products preview ── */}
          {topProducts.length > 0 && (
            <section className="mt-10">
              <h2 className={cn(
                'text-[18px] font-bold text-[var(--color-text-primary)] mb-5',
                isAr && 'text-right',
              )}>
                {isAr
                  ? `أكثر المنتجات شعبية لـ ${name}`
                  : `Produits populaires pour ${name}`}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {topProducts.slice(0, 6).map(product => {
                  const pName  = isAr ? product.name.ar  : product.name.fr;
                  const pImage = product.images[0]?.url;
                  return (
                    <Link
                      key={product.id}
                      href={`/${locale}/product/${product.slug}`}
                      className={cn(
                        'group flex flex-col gap-2',
                        'rounded-[var(--radius-md)] border border-[var(--color-surface-border)]',
                        'bg-[var(--color-surface-warm)] hover:bg-white hover:shadow-md',
                        'transition-all duration-200 p-3',
                        isAr && 'text-right',
                      )}
                    >
                      <div className="relative w-full aspect-square rounded-[var(--radius-sm)] overflow-hidden bg-white">
                        {pImage ? (
                          <Image
              unoptimized
                            src={pImage}
                            alt={pName}
                            fill
                            className="object-contain p-1"
                            sizes="(max-width: 640px) 45vw, 16vw"
                            quality={70}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-2xl">📦</div>
                        )}
                      </div>
                      <p className="text-[11.5px] font-medium text-[var(--color-text-primary)] line-clamp-2 leading-[1.3]">
                        {pName}
                      </p>
                      <p className="text-[12px] font-bold text-[var(--color-brand)]">
                        {product.price} MAD
                      </p>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* ── CTA back to hub ── */}
          <div className={cn('mt-10 pt-8 border-t border-[var(--color-surface-border)]', isAr && 'text-right')}>
            <Link
              href={`/${locale}/compatibilite`}
              className={cn(
                'inline-flex items-center gap-1.5 text-[12.5px] font-semibold',
                'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]',
                'transition-colors',
                isAr && 'flex-row-reverse',
              )}
            >
              <ChevronRight size={13} className={isAr ? '' : 'rotate-180'} />
              {isAr ? 'جميع الأجهزة' : 'Tous les appareils'}
            </Link>
          </div>

        </div>
      </div>
    </>
  );
}
