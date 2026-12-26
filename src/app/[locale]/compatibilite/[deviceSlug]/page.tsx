/**
 * /[locale]/compatibilite/[deviceSlug]
 * ─────────────────────────────────────────────────────────────────────────────
 * One page per phone or tablet model the catalogue covers: the cases and
 * pouches Remo.ma really sells for it, with their price, stock, version
 * (4G / 5G) and the attributes their titles state.
 *
 * Example URL: /fr/compatibilite/galaxy-a16
 * Example URL: /ar/compatibilite/redmi-note-13
 *
 * Dec 2026 (GEO audit): the pages used to exist for six hand-picked devices
 * (lib/knowledge/EntityGraph). They now come from the live catalogue
 * (lib/catalog/device-index.ts): every model a product title names has a
 * page. Indexed from MIN_PRODUCTS_TO_INDEX in-stock products; below that the
 * page stays reachable with noindex, follow and out of the sitemap.
 * Kept from the previous rewrite: exact model ids only, claims from
 * lib/geo/facts.ts only, visible FAQ = FAQPage markup.
 */

import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from '@/components/ui/ShopLink';
import { ChevronRight, RotateCcw, Banknote, Truck } from 'lucide-react';
import { getCategories, getProducts } from '@/lib/woocommerce.server';
import { requireDeviceIndex } from '@/lib/catalog/device-index.server';
import {
  brandName,
  isIndexableDevice,
  type DeviceEntry,
  type DeviceIndex,
} from '@/lib/catalog/device-index';
import { brandCategories } from '@/lib/catalog/brand-categories';
import { productAttributes, featureLabel, materialLabel } from '@/lib/catalog/attributes';
import { networkVersions } from '@/lib/catalog/models';
import { phoneCategoryLabel, productsAr } from '@/lib/catalog/phone-brands';
import { toCardProduct } from '@/lib/product/card';
import OfferBox from '@/components/offers/OfferBox';
import {
  DELIVERY_DAYS_TYPICAL,
  RETURN_WINDOW_DAYS,
  withinDaysAr,
} from '@/lib/geo/facts';
import JsonLd from '@/components/seo/JsonLd';
import Breadcrumb from '@/components/ui/Breadcrumb';
import ProductCard from '@/components/product/ProductCard';
import {
  buildCompatibilityFaqs,
  buildCompatibilityPageSchema,
  featureCounts,
} from '@/lib/seo/compatibility-schema';
import { SITE_URL } from '@/lib/seo/schemas';
import type { Category, Product } from '@/types';
import { shareMetadata } from '@/lib/seo/share-metadata';

// Rendered on the first visit, then stored (see product/[slug]/page.tsx). One
// hour, like the catalogue listing and the products it is made from.
export const revalidate = 3600;

/** Nothing at build time (WooCommerce), but required for the page to be stored. */
export function generateStaticParams() {
  return [];
}

/** Most products shown on one device page (the largest model has 7). */
const MAX_PRODUCTS = 48;

// ── Data ──────────────────────────────────────────────────────────────────────

/** In-stock products of the device, in the index order (cheapest first). */
async function getDeviceProducts(device: DeviceEntry): Promise<Product[]> {
  const ids = device.productIds.slice(0, MAX_PRODUCTS).map(Number).filter(Boolean);
  if (!ids.length) return [];
  const found = await getProducts(
    { include: ids, per_page: MAX_PRODUCTS, status: 'publish', orderby: 'include' },
    { revalidate: 3600 },
  ).catch(() => [] as Product[]);
  const rank = new Map(device.productIds.map((id, i) => [id, i]));
  return found
    .filter(p => p.status !== 'out_of_stock')
    .sort((a, b) => (rank.get(a.id) ?? 0) - (rank.get(b.id) ?? 0));
}

/** Real categories of the brand that hold products, biggest first. */
async function getBrandCategories(device: DeviceEntry): Promise<Category[]> {
  const categories = await getCategories({ per_page: 100 }, { revalidate: 3600 })
    .catch(() => [] as Category[]);
  return brandCategories(device.brand, categories).slice(0, 3);
}

/** Other models of the same brand with an indexed page, nearest first. */
function siblingDevices(index: DeviceIndex, device: DeviceEntry, max = 12): DeviceEntry[] {
  const brand = index.brands.find(b => b.brand === device.brand);
  if (!brand) return [];
  const list = brand.devices;
  const at   = list.findIndex(d => d.key === device.key);
  return list
    .map((d, i) => ({ d, distance: Math.abs(i - at) }))
    .filter(({ d }) => d.key !== device.key && isIndexableDevice(d))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, max)
    .map(({ d }) => d)
    .sort((a, b) => list.indexOf(a) - list.indexOf(b));
}

function mad(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

// ── Metadata ──────────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; deviceSlug: string }>;
}): Promise<Metadata> {
  const { locale, deviceSlug } = await params;
  const index  = await requireDeviceIndex();
  const device = index.byKey.get(deviceSlug);
  if (!device) return { title: 'Appareil introuvable', robots: { index: false } };

  const isAr    = locale === 'ar';
  const name    = device.label;
  const pageUrl = `${SITE_URL}/${locale}/compatibilite/${device.key}`;
  const count   = device.inStock;
  const t       = DELIVERY_DAYS_TYPICAL;
  const price   = device.minPrice > 0 ? device.minPrice : 0;

  // Shoppers type both words, "coque" and "pochette" (Search Console, Dec
  // 2026). The site name goes only where the whole title still fits in Google.
  const baseFr  = `Coque et pochette ${name} au Maroc${price ? ` dès ${mad(price)} MAD` : ''}`;
  const titleFr = baseFr.length <= 50 ? `${baseFr} | Remo.ma` : baseFr;
  const titleAr = `غطاء ${name} في المغرب${price ? ` ابتداءً من ${mad(price)} درهم` : ''} | ريمو.ما`;
  const descFr  = count > 0
    ? `${count === 1 ? '1 coque' : `${count} coques, pochettes et étuis`} pour le ${name}${price ? ` dès ${mad(price)} MAD` : ''}. Livraison en ${t.min} à ${t.max} jours au Maroc, paiement à la livraison, retour gratuit sous ${RETURN_WINDOW_DAYS} jours.`
    : `Coques et pochettes pour le ${name} sur Remo.ma.`;
  const descAr  = count > 0
    ? `${productsAr(count)} لهاتف ${name}${price ? ` ابتداءً من ${mad(price)} درهم` : ''}. توصيل خلال ${t.min} إلى ${t.max} أيام في المغرب، الدفع عند الاستلام، وإرجاع مجاني ${withinDaysAr(RETURN_WINDOW_DAYS)}.`
    : `أغطية وحافظات لهاتف ${name} في ريمو.ما.`;

  return {
    // absolute: the titles already carry the site name where it fits
    title:       { absolute: isAr ? titleAr : titleFr },
    description: isAr ? descAr : descFr,
    // One product (or none in stock): the product page answers better
    ...(isIndexableDevice(device) ? {} : { robots: { index: false, follow: true } }),
    alternates: {
      canonical: pageUrl,
      languages: {
        fr:          `${SITE_URL}/fr/compatibilite/${device.key}`,
        ar:          `${SITE_URL}/ar/compatibilite/${device.key}`,
        'x-default': `${SITE_URL}/fr/compatibilite/${device.key}`,
      },
    },
    ...shareMetadata({
      locale,
      path:        `/compatibilite/${device.key}`,
      title:       isAr ? titleAr : titleFr,
      description: isAr ? descAr : descFr,
    }),
  };
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function CompatibilityDevicePage({
  params,
}: {
  params: Promise<{ locale: string; deviceSlug: string }>;
}) {
  const { locale, deviceSlug } = await params;
  const index  = await requireDeviceIndex();
  const device = index.byKey.get(deviceSlug);
  if (!device) notFound();

  const isAr = locale === 'ar';
  const name = device.label;
  const t    = DELIVERY_DAYS_TYPICAL;

  const [products, categories] = await Promise.all([
    getDeviceProducts(device),
    getBrandCategories(device),
  ]);
  const count    = products.length;
  const siblings = siblingDevices(index, device);
  const types    = featureCounts(products).slice(0, 6);
  const faqs     = buildCompatibilityFaqs(device, locale, products);
  const schema   = buildCompatibilityPageSchema({ device, locale, products, faqs });
  const brand    = brandName(device.brand, locale);
  const prices   = products.map(p => p.price).filter(p => p > 0);
  const min      = prices.length ? Math.min(...prices) : 0;
  const max      = prices.length ? Math.max(...prices) : 0;
  const n4       = products.filter(p => networkVersions(p.name.fr).includes('4G')).length;
  const n5       = products.filter(p => networkVersions(p.name.fr).includes('5G')).length;

  const breadcrumbs = [
    { label: isAr ? 'الرئيسية' : 'Accueil',                  href: `/${locale}` },
    { label: isAr ? 'الأغطية حسب الهاتف' : 'Compatibilité', href: `/${locale}/compatibilite` },
    { label: name },
  ];

  // Store facts only (lib/geo/facts.ts)
  const chips = [
    { icon: <Truck size={12} />,     fr: `Livraison en ${t.min} à ${t.max} jours`,         ar: `التوصيل خلال ${t.min} إلى ${t.max} أيام` },
    { icon: <Banknote size={12} />,  fr: 'Paiement à la livraison',                         ar: 'الدفع عند الاستلام' },
    { icon: <RotateCcw size={12} />, fr: `Retour gratuit sous ${RETURN_WINDOW_DAYS} jours`, ar: `إرجاع مجاني ${withinDaysAr(RETURN_WINDOW_DAYS)}` },
  ];

  // "En bref": the facts an answer engine quotes, as a definition list
  const facts: Array<{ k: string; v: string }> = [
    { k: isAr ? 'الهاتف' : 'Modèle',                     v: name },
    { k: isAr ? 'العلامة' : 'Marque',                    v: brand },
    { k: isAr ? 'المنتجات المتوفرة' : 'Produits en stock', v: isAr ? productsAr(count) : String(count) },
    ...(min > 0 ? [{
      k: isAr ? 'السعر' : 'Prix',
      v: min === max
        ? (isAr ? `${mad(min)} درهم` : `${mad(min)} MAD`)
        : (isAr ? `من ${mad(min)} إلى ${mad(max)} درهم` : `de ${mad(min)} à ${mad(max)} MAD`),
    }] : []),
    ...(n4 + n5 > 0 ? [{
      k: isAr ? 'النسخة المذكورة' : 'Version indiquée',
      v: [n5 ? `5G (${n5})` : '', n4 ? `4G (${n4})` : ''].filter(Boolean).join(' · '),
    }] : []),
    { k: isAr ? 'التوصيل' : 'Livraison', v: isAr ? `${t.min} إلى ${t.max} أيام، الدفع عند الاستلام` : `${t.min} à ${t.max} jours, paiement à la livraison` },
  ];

  return (
    <>
      <JsonLd id="schema-compat" schema={schema} />

      <div className="min-h-screen bg-[var(--color-bg)]">
        <div className="container-remo py-6 sm:py-10" dir={isAr ? 'rtl' : 'ltr'}>

          <Breadcrumb items={breadcrumbs} isRTL={isAr} className="mb-5" />

          {/* ── Hero ── */}
          <header
            data-speakable="intro"
            className="mb-8 rounded-[var(--radius-xl)] border border-[var(--color-surface-border)] bg-[var(--color-surface-warm)] p-5 sm:p-8"
          >
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-brand)]">
              {isAr ? `أغطية ${brand}` : `Coques ${brand}`}
            </p>
            <h1 className="mb-2 text-[22px] font-extrabold leading-[1.2] text-[var(--color-text-primary)] sm:text-[30px]">
              {isAr ? `أغطية وحافظات ${name}` : `Coques et pochettes pour ${name}`}
            </h1>
            <p className="max-w-[620px] text-[14px] leading-[1.7] text-[var(--color-text-muted)]">
              {count > 0
                ? (isAr
                    ? `${productsAr(count)} لهاتف ${name} متوفرة الآن في ريمو.ما${min > 0 ? `، ابتداءً من ${mad(min)} درهم` : ''}. اسم كل منتج يذكر الموديل المتوافق بالضبط.`
                    : `${count === 1 ? '1 coque conçue' : `${count} coques et étuis conçus`} pour le ${name}, en stock sur Remo.ma${min > 0 ? ` à partir de ${mad(min)} MAD` : ''}. Le titre de chaque produit indique le modèle exact compatible.`)
                : (isAr
                    ? `لا يتوفر حالياً أي غطاء لهاتف ${name}. تصفح أغطية ${brand} أدناه.`
                    : `Aucune coque pour le ${name} n'est en stock pour le moment. Parcourez les coques ${brand} ci-dessous.`)}
            </p>

            <ul className="mt-4 flex flex-wrap gap-2">
              {chips.map((chip, i) => (
                <li
                  key={i}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-surface-border)] bg-[var(--color-bg)] px-2.5 py-1 text-[11.5px] font-semibold text-[var(--color-text-muted)]"
                >
                  <span className="text-[var(--color-brand)]" aria-hidden="true">{chip.icon}</span>
                  {isAr ? chip.ar : chip.fr}
                </li>
              ))}
            </ul>
          </header>

          {/* ── En bref ── */}
          <section aria-labelledby="en-bref" className="mb-8">
            <h2 id="en-bref" className="mb-3 text-[16px] font-bold text-[var(--color-text-primary)]">
              {isAr ? 'باختصار' : 'En bref'}
            </h2>
            <dl className="grid grid-cols-1 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-surface-border)] sm:grid-cols-2">
              {facts.map(({ k, v }) => (
                <div key={k} className="flex justify-between gap-4 border-b border-[var(--color-surface-border)] px-4 py-2.5 text-[13px] last:border-b-0 sm:[&:nth-last-child(2)]:border-b-0">
                  <dt className="text-[var(--color-text-muted)]">{k}</dt>
                  <dd className="text-end font-semibold text-[var(--color-text-primary)]">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* ── Products for this exact model ── */}
          {count > 0 && (
            <section aria-labelledby="produits" className="mb-10">
              <OfferBox locale={locale} className="mb-6" />
              <h2 id="produits" className="mb-2 text-[18px] font-bold text-[var(--color-text-primary)]">
                {isAr ? `الأغطية المتوفرة لهاتف ${name}` : `Coques et étuis disponibles pour le ${name}`}
              </h2>
              {types.length > 0 && (
                <p className="mb-5 text-[12.5px] text-[var(--color-text-muted)]">
                  {isAr ? 'حسب أسماء المنتجات: ' : "D'après les titres : "}
                  {types.map(t => `${featureLabel(t.feature, locale)} (${t.count})`).join(' · ')}
                </p>
              )}
              <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
                {products.map((product, i) => {
                  const attrs    = productAttributes(product.name.fr);
                  const versions = networkVersions(product.name.fr);
                  const tags     = [
                    ...versions,
                    ...attrs.materials.slice(0, 1).map(m => materialLabel(m, locale)),
                    ...attrs.features.filter(f => f !== 'transparent').slice(0, 2).map(f => featureLabel(f, locale)),
                  ];
                  return (
                    <li key={product.id} className="flex flex-col gap-2">
                      <ProductCard product={toCardProduct(product)} priority={i < 2} />
                      {tags.length > 0 && (
                        <ul className="flex flex-wrap gap-1" aria-label={isAr ? 'الخصائص' : 'Caractéristiques'}>
                          {tags.map(tag => (
                            <li key={tag} className="rounded-full bg-[var(--color-surface-muted)] px-2 py-0.5 text-[10.5px] font-semibold text-[var(--color-text-muted)]">
                              {tag}
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {/* ── Same brand: other models, then the brand's categories ── */}
          {(siblings.length > 0 || categories.length > 0) && (
            <section aria-labelledby="autres-modeles" className="mb-10">
              <h2 id="autres-modeles" className="mb-4 text-[18px] font-bold text-[var(--color-text-primary)]">
                {isAr ? `موديلات ${brand} أخرى` : `Autres modèles ${brand}`}
              </h2>
              {siblings.length > 0 && (
                <ul className="mb-4 flex flex-wrap gap-2">
                  {siblings.map(d => (
                    <li key={d.key}>
                      <Link
                        href={`/${locale}/compatibilite/${d.key}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-surface-border)] px-3 py-1.5 text-[12.5px] font-semibold text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-text-primary)]"
                      >
                        <span dir="ltr">{d.label}</span>
                        <span className="text-[11px] font-medium text-[var(--color-text-muted)]">{d.inStock}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {categories.length > 0 && (
                <ul className="flex flex-wrap gap-x-5 gap-y-2">
                  {categories.map(cat => (
                    <li key={cat.id}>
                      <Link
                        href={`/${locale}/category/${cat.slug}`}
                        className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--color-brand)] hover:underline"
                      >
                        {phoneCategoryLabel(cat, locale).title}
                        <span className="font-normal text-[var(--color-text-muted)]">
                          ({isAr ? productsAr(cat.productCount ?? 0) : `${cat.productCount ?? 0} produits`})
                        </span>
                        <ChevronRight size={13} className="rtl:rotate-180" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* ── FAQ — same text as the FAQPage markup ── */}
          <section data-speakable="faq" aria-labelledby="faq" className="mb-10">
            <h2 id="faq" className="mb-4 text-[18px] font-bold text-[var(--color-text-primary)]">
              {isAr ? 'أسئلة شائعة' : 'Questions fréquentes'}
            </h2>
            <div className="divide-y divide-[var(--color-surface-border)] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-surface-border)]">
              {faqs.map(({ q, a }, i) => (
                <div key={i} className="bg-[var(--color-bg)] p-4">
                  <h3 className="mb-1.5 text-[14px] font-bold text-[var(--color-text-primary)]">{q}</h3>
                  <p className="text-[13px] leading-[1.7] text-[var(--color-text-muted)]">{a}</p>
                </div>
              ))}
            </div>
          </section>

          <Link
            href={`/${locale}/compatibilite`}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text-primary)]"
          >
            <ChevronRight size={14} className="rotate-180 rtl:rotate-0" aria-hidden="true" />
            {isAr ? 'كل الهواتف' : 'Tous les téléphones'}
          </Link>
        </div>
      </div>
    </>
  );
}
