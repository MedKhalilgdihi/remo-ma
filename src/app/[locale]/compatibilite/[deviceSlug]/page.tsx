/**
 * /[locale]/compatibilite/[deviceSlug]
 * ─────────────────────────────────────────────────────────────────────────────
 * One page per device in EntityGraph: the cases and pouches Remo.ma really
 * sells for it.
 *
 * Example URL: /fr/compatibilite/galaxy-s25-ultra
 * Example URL: /ar/compatibilite/iphone-16-pro-max
 *
 * Rewritten Dec 2026 (indexing audit):
 *  - products: found by the device's model name and kept only when their
 *    title names that exact model (was: any product of the brand)
 *  - links: real WooCommerce categories of the brand (five of the six old
 *    tiles pointed to categories that do not exist → 404)
 *  - claims: delivery, payment and returns come from lib/geo/facts.ts (was
 *    "Livraison 24–48h", "Compatibilité vérifiée", chargers, earphones…)
 *  - URL: exact device id only, canonical on it; a page with no product is
 *    noindex and left out of the sitemap
 *  - FAQ: the visible FAQ and the FAQPage markup share one builder
 */

import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight, RotateCcw, Banknote, Truck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DEVICE_ENTITIES, type DeviceEntity } from '@/lib/knowledge/EntityGraph';
import { getCategories, searchProducts } from '@/lib/woocommerce.server';
import { extractModels, namesModel } from '@/lib/catalog/models';
import { phoneCategoryLabel, productsAr } from '@/lib/catalog/phone-brands';
import {
  DELIVERY_DAYS_TYPICAL,
  RETURN_WINDOW_DAYS,
  withinDaysAr,
} from '@/lib/geo/facts';
import JsonLd from '@/components/seo/JsonLd';
import Breadcrumb from '@/components/ui/Breadcrumb';
import {
  buildCompatibilityFaqs,
  buildCompatibilityPageSchemas,
  type CompatibilityPageData,
} from '@/lib/seo/compatibility-schema';
import { SITE_URL } from '@/lib/seo/schemas';
import { PRERENDER_CATALOG } from '@/lib/build-flags';
import type { Category, Product } from '@/types';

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

// ── Data ──────────────────────────────────────────────────────────────────────

/** Exact id only: resolveDevice() also accepts aliases and fragments
 *  ("ultra"), which would publish the same page under endless URLs. */
function findDevice(slug: string): DeviceEntity | undefined {
  return DEVICE_ENTITIES.find(d => d.id === slug);
}

/**
 * In-stock products whose title names this device's exact model — the same
 * rule as "similar products" on product pages (lib/catalog/models.ts).
 */
async function getDeviceProducts(device: DeviceEntity): Promise<Product[]> {
  const model = extractModels(device.nameFr)[0];
  if (!model) return [];
  // Titles often skip "Galaxy" ("Coque … Samsung S25 Ultra"): search without
  // it, the title check below keeps exact matches only.
  const query = model.brand === 'Samsung' ? model.query.replace(/^Galaxy\s+/i, '') : model.query;
  const found = await searchProducts(query, { per_page: 48 }).catch(() => [] as Product[]);
  return found.filter(p =>
    p.status !== 'out_of_stock' && !!p.images[0]?.url && namesModel(p.name.fr, model),
  );
}

/** Slug fragments of the brand's WooCommerce categories ("coques-samsung"…). */
const BRAND_CATEGORY_KEYS: Record<string, readonly string[]> = {
  samsung: ['samsung'],
  apple:   ['iphone', 'apple'],
  xiaomi:  ['xiaomi', 'redmi', 'poco'],
};

/** Real categories holding products: the brand's, then "Protection". */
async function getDeviceCategories(device: DeviceEntity): Promise<Category[]> {
  const categories = await getCategories({ per_page: 100 }, { revalidate: 3600 })
    .catch(() => [] as Category[]);
  const keys = BRAND_CATEGORY_KEYS[device.brandSlug] ?? [device.brandSlug];
  const filled = categories.filter(c => (c.productCount ?? 0) > 0);
  const brand = filled
    .filter(c => keys.some(k => c.slug.toLowerCase().includes(k)))
    .sort((a, b) => (b.productCount ?? 0) - (a.productCount ?? 0));
  const protection = filled.find(c => c.slug === 'protection');
  return protection ? [...brand, protection] : brand;
}

// ── Metadata ──────────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; deviceSlug: string }>;
}): Promise<Metadata> {
  const { locale, deviceSlug } = await params;
  const device = findDevice(deviceSlug);
  if (!device) return { title: 'Appareil introuvable', robots: { index: false } };

  const isAr     = locale === 'ar';
  const name     = isAr ? device.nameAr : device.nameFr;
  const pageUrl  = `${SITE_URL}/${locale}/compatibilite/${device.id}`;
  const products = await getDeviceProducts(device);
  const count    = products.length;
  const t        = DELIVERY_DAYS_TYPICAL;

  const titleFr = `Coques et étuis ${name} au Maroc | Remo.ma`;
  const titleAr = `أغطية وحافظات ${name} في المغرب | ريمو.ما`;
  const descFr  = count > 0
    ? `${count === 1 ? '1 coque' : `${count} coques et étuis`} pour le ${name} sur Remo.ma. Livraison en ${t.min} à ${t.max} jours ouvrés au Maroc, paiement à la livraison, retour gratuit sous ${RETURN_WINDOW_DAYS} jours.`
    : `Coques et étuis pour le ${name} sur Remo.ma.`;
  const descAr  = count > 0
    ? `${productsAr(count)} لهاتف ${name} في ريمو.ما. توصيل خلال ${t.min} إلى ${t.max} أيام عمل في المغرب، الدفع عند الاستلام، وإرجاع مجاني ${withinDaysAr(RETURN_WINDOW_DAYS)}.`
    : `أغطية وحافظات لهاتف ${name} في ريمو.ما.`;

  return {
    // absolute: the titles already end with the site name
    title:       { absolute: isAr ? titleAr : titleFr },
    description: isAr ? descAr : descFr,
    // Nothing to buy for this device yet: keep the page out of the index
    ...(count === 0 ? { robots: { index: false, follow: true } } : {}),
    alternates: {
      canonical: pageUrl,
      languages: {
        fr: `${SITE_URL}/fr/compatibilite/${device.id}`,
        ar: `${SITE_URL}/ar/compatibilite/${device.id}`,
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

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function CompatibilityDevicePage({
  params,
}: {
  params: Promise<{ locale: string; deviceSlug: string }>;
}) {
  const { locale, deviceSlug } = await params;
  const device = findDevice(deviceSlug);
  if (!device) notFound();

  const isAr = locale === 'ar';
  const name = isAr ? device.nameAr : device.nameFr;
  const t    = DELIVERY_DAYS_TYPICAL;

  const [products, categories] = await Promise.all([
    getDeviceProducts(device),
    getDeviceCategories(device),
  ]);
  const shown = products.slice(0, 24);
  const count = products.length;

  const faqs = buildCompatibilityFaqs(device, locale, products.map(p => p.name.fr));

  const pageData: CompatibilityPageData = {
    device,
    locale,
    products: shown.map(p => ({
      name: p.name.fr,
      url:  `${SITE_URL}/${locale}/product/${p.slug}`,
    })),
    faqs,
  };
  const schemas = buildCompatibilityPageSchemas(pageData);

  const breadcrumbs = [
    { label: isAr ? 'الرئيسية'     : 'Accueil',         href: `/${locale}` },
    { label: isAr ? 'دليل التوافق' : 'Compatibilité',   href: `/${locale}/compatibilite` },
    { label: name },
  ];

  // Store facts only (lib/geo/facts.ts)
  const chips = [
    { icon: <Truck size={11} />,     fr: `Livraison en ${t.min} à ${t.max} jours ouvrés`, ar: `التوصيل خلال ${t.min} إلى ${t.max} أيام عمل` },
    { icon: <Banknote size={11} />,  fr: 'Paiement à la livraison',                         ar: 'الدفع عند الاستلام' },
    { icon: <RotateCcw size={11} />, fr: `Retour gratuit sous ${RETURN_WINDOW_DAYS} jours`, ar: `إرجاع مجاني ${withinDaysAr(RETURN_WINDOW_DAYS)}` },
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
                  {isAr ? `أغطية وحافظات لهاتف ${name}` : `Coques et étuis pour ${name}`}
                </h1>
                <p className="text-[13.5px] text-[var(--color-text-muted)] leading-[1.7] max-w-[560px]">
                  {count > 0
                    ? (isAr
                        ? `أغطية وحافظات مصممة لهاتف ${name}، متوفرة الآن في ريمو.ما (${productsAr(count)}). كل صفحة منتج تذكر الموديل المتوافق بالضبط.`
                        : `${count === 1 ? '1 coque conçue' : `${count} coques et étuis conçus`} pour le ${name}, disponibles sur Remo.ma. Chaque fiche indique le modèle exact compatible.`)
                    : (isAr
                        ? `لا يتوفر حالياً أي غطاء لهاتف ${name}. تصفح أغطية العلامة أدناه.`
                        : `Aucune coque pour le ${name} n'est disponible pour le moment. Parcourez les coques de la marque ci-dessous.`)}
                </p>

                {/* Trust chips */}
                <div className={cn('flex flex-wrap gap-2 mt-4', isAr && 'justify-end')}>
                  {chips.map((chip, i) => (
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

          {/* ── Products for this exact model ── */}
          {shown.length > 0 && (
            <section>
              <h2 className={cn(
                'text-[18px] font-bold text-[var(--color-text-primary)] mb-5',
                isAr && 'text-right',
              )}>
                {isAr ? `الأغطية المتوفرة لهاتف ${name}` : `Coques et étuis disponibles pour le ${name}`}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {shown.map(product => {
                  const pName  = isAr ? product.name.ar : product.name.fr;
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

          {/* ── Real categories of the brand ── */}
          {categories.length > 0 && (
            <section className={shown.length > 0 ? 'mt-10' : ''}>
              <h2 className={cn(
                'text-[18px] font-bold text-[var(--color-text-primary)] mb-5',
                isAr && 'text-right',
              )}>
                {isAr ? 'تصفح حسب الفئة' : 'Parcourir par catégorie'}
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                {categories.map(cat => {
                  const label = phoneCategoryLabel(cat, locale).title;
                  const n     = cat.productCount ?? 0;
                  return (
                    <Link
                      key={cat.id}
                      href={`/${locale}/category/${cat.slug}`}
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
                      <p className="text-[13px] font-bold text-[var(--color-text-primary)] leading-[1.3]">
                        {label}
                      </p>
                      <p className="text-[11.5px] text-[var(--color-text-muted)] leading-[1.4]">
                        {isAr ? productsAr(n) : (n === 1 ? '1 produit' : `${n} produits`)}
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
                  );
                })}
              </div>
            </section>
          )}

          {/* ── FAQ — same text as the FAQPage markup ── */}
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
              {faqs.map(({ q, a }, i) => (
                <div key={i} className={cn('bg-white p-4', isAr && 'text-right')}>
                  <h3 className="text-[13.5px] font-bold text-[var(--color-text-primary)] mb-1.5">
                    {q}
                  </h3>
                  <p className="text-[12.5px] text-[var(--color-text-muted)] leading-[1.7]">
                    {a}
                  </p>
                </div>
              ))}
            </div>
          </section>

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
