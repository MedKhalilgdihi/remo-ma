/**
 * /[locale]/compatibilite
 * ─────────────────────────────────────────────────────────────────────────────
 * Every phone and tablet model the catalogue covers, grouped by brand, with
 * the number of cases in stock and a link to the model's page.
 *
 * Dec 2026 (GEO audit): the hub listed six hand-picked devices while the
 * catalogue covers more than 500 models. It now reads the live device index
 * (lib/catalog/device-index.ts): Brand → Device → Products, the same graph as
 * the device pages, the sitemap and llms.txt.
 * Models with MIN_PRODUCTS_TO_INDEX in-stock products or more come first
 * (indexed pages); the others are listed compactly (noindex, follow pages).
 */

import type { Metadata } from 'next';
import Link from '@/components/ui/ShopLink';
import { cn } from '@/lib/utils';
import { requireDeviceIndex } from '@/lib/catalog/device-index.server';
import { brandName, isIndexableDevice, indexableDevices, type DeviceIndex } from '@/lib/catalog/device-index';
import { productsAr } from '@/lib/catalog/phone-brands';
import JsonLd from '@/components/seo/JsonLd';
import Breadcrumb from '@/components/ui/Breadcrumb';
import { SITE_URL, buildBreadcrumbSchema } from '@/lib/seo/schemas';
import { shareMetadata } from '@/lib/seo/share-metadata';

// Stored one hour, like the catalogue listing it is made from (wcFetch)
export const revalidate = 3600;

function brandAnchor(brand: string): string {
  return `marque-${brand.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr  = locale === 'ar';
  const index = await requireDeviceIndex();
  const n     = index.devices.length;

  // The root layout adds "| Remo.ma" to every title
  const titleFr = 'Coques par modèle de téléphone : Samsung, iPhone, Xiaomi…';
  const titleAr = 'أغطية حسب موديل الهاتف: سامسونج، آيفون، شاومي…';
  const descFr  = n > 0
    ? `Trouvez la coque de votre téléphone parmi ${n} modèles (Samsung Galaxy, iPhone, Redmi, Honor, Oppo, Motorola…). Livraison au Maroc, paiement à la livraison.`
    : 'Trouvez la coque de votre téléphone (Samsung Galaxy, iPhone, Redmi, Honor, Oppo, Motorola…). Livraison au Maroc, paiement à la livraison.';
  const descAr  = n > 0
    ? `ابحث عن غطاء هاتفك بين ${n} موديلاً (سامسونج، آيفون، ريدمي، أونر، أوبو، موتورولا…). توصيل في المغرب والدفع عند الاستلام.`
    : 'ابحث عن غطاء هاتفك (سامسونج، آيفون، ريدمي، أونر، أوبو، موتورولا…). توصيل في المغرب والدفع عند الاستلام.';

  return {
    title:       isAr ? titleAr : titleFr,
    description: isAr ? descAr  : descFr,
    alternates: {
      canonical: `${SITE_URL}/${locale}/compatibilite`,
      languages: {
        fr:          `${SITE_URL}/fr/compatibilite`,
        ar:          `${SITE_URL}/ar/compatibilite`,
        'x-default': `${SITE_URL}/fr/compatibilite`,
      },
    },
    ...shareMetadata({
      locale, path: '/compatibilite', title: isAr ? titleAr : titleFr, description: isAr ? descAr : descFr,
    }),
  };
}

// ── Schema ────────────────────────────────────────────────────────────────────

function buildHubSchema(locale: string, index: DeviceIndex) {
  const isAr    = locale === 'ar';
  const pageUrl = `${SITE_URL}/${locale}/compatibilite`;
  const listed  = indexableDevices(index);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type':    'CollectionPage',
        '@id':      pageUrl,
        url:        pageUrl,
        name:       isAr ? 'أغطية حسب موديل الهاتف — ريمو.ما' : 'Coques par modèle de téléphone — Remo.ma',
        inLanguage: isAr ? 'ar' : 'fr',
        isPartOf:   { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL },
        breadcrumb: buildBreadcrumbSchema([
          { name: isAr ? 'الرئيسية' : 'Accueil', url: `${SITE_URL}/${locale}` },
          { name: isAr ? 'الأغطية حسب الهاتف' : 'Compatibilité' },
        ]),
        ...(listed.length ? { mainEntity: { '@id': `${pageUrl}#devices` } } : {}),
      },
      ...(listed.length ? [{
        '@type':         'ItemList',
        '@id':           `${pageUrl}#devices`,
        name:            isAr ? 'الموديلات التي لها غطاءان أو أكثر' : 'Modèles avec au moins deux coques en stock',
        numberOfItems:   listed.length,
        itemListElement: listed.map((d, i) => ({
          '@type':  'ListItem',
          position: i + 1,
          name:     d.label,
          url:      `${SITE_URL}/${locale}/compatibilite/${d.key}`,
        })),
      }] : []),
    ],
  };
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function CompatibiliteHubPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isAr  = locale === 'ar';
  const index = await requireDeviceIndex();
  const brands = index.brands.filter(b => b.devices.some(d => d.inStock > 0));
  const models = brands.reduce((n, b) => n + b.devices.filter(d => d.inStock > 0).length, 0);

  const breadcrumbs = [
    { label: isAr ? 'الرئيسية' : 'Accueil', href: `/${locale}` },
    { label: isAr ? 'الأغطية حسب الهاتف' : 'Compatibilité' },
  ];

  return (
    <>
      <JsonLd id="schema-compat-hub" schema={buildHubSchema(locale, index)} />

      <div className="min-h-screen bg-[var(--color-bg)]">
        <div className="container-remo py-6 sm:py-10" dir={isAr ? 'rtl' : 'ltr'}>

          <Breadcrumb items={breadcrumbs} isRTL={isAr} className="mb-5" />

          <header className="mb-6" data-speakable="intro">
            <h1 className="mb-3 text-[24px] font-extrabold leading-[1.2] text-[var(--color-text-primary)] sm:text-[30px]">
              {isAr ? 'أغطية حسب موديل الهاتف' : 'Coques par modèle de téléphone'}
            </h1>
            <p className="max-w-[640px] text-[14px] leading-[1.7] text-[var(--color-text-muted)]">
              {models > 0
                ? (isAr
                    ? `أغطية وحافظات متوفرة لـ ${models} موديلاً من ${brands.length} علامة. اختر هاتفك: كل صفحة تعرض الأغطية التي يذكر اسمها هذا الموديل بالضبط، مع السعر والتوفر.`
                    : `Des coques et étuis en stock pour ${models} modèles de ${brands.length} marques. Choisissez votre téléphone : chaque page montre les coques dont le titre nomme exactement ce modèle, avec prix et disponibilité.`)
                : (isAr
                    ? 'اختر هاتفك لعرض الأغطية والحافظات المخصصة لموديله.'
                    : 'Choisissez votre téléphone pour voir les coques et étuis prévus pour son modèle.')}
            </p>
            <p className="mt-2 max-w-[640px] text-[12.5px] leading-[1.6] text-[var(--color-text-muted)]">
              {isAr
                ? 'لا تعرف موديل هاتفك؟ الإعدادات ثم «حول الهاتف» (آيفون: الإعدادات ثم عام ثم «حول»).'
                : 'Votre modèle exact : Paramètres › À propos du téléphone (iPhone : Réglages › Général › Informations).'}
            </p>
          </header>

          {/* Jump to a brand */}
          {brands.length > 1 && (
            <nav aria-label={isAr ? 'العلامات' : 'Marques'} className="mb-8">
              <ul className="flex flex-wrap gap-2">
                {brands.map(b => (
                  <li key={b.brand}>
                    <a
                      href={`#${brandAnchor(b.brand)}`}
                      className="inline-flex rounded-full border border-[var(--color-surface-border)] px-3 py-1.5 text-[12.5px] font-semibold text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-text-primary)]"
                    >
                      {brandName(b.brand, locale)}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div className="space-y-10">
            {brands.map(b => {
              const live  = b.devices.filter(d => d.inStock > 0);
              const main  = live.filter(isIndexableDevice);
              const other = live.filter(d => !isIndexableDevice(d));
              return (
                <section key={b.brand} id={brandAnchor(b.brand)} className="scroll-mt-24">
                  <h2 className="mb-1 text-[18px] font-bold text-[var(--color-text-primary)]">
                    {isAr ? `أغطية ${brandName(b.brand, locale)}` : `Coques ${b.brand}`}
                  </h2>
                  <p className="mb-4 text-[12.5px] text-[var(--color-text-muted)]">
                    {isAr
                      ? `${live.length} موديلاً، ${productsAr(b.inStock)}`
                      : `${live.length === 1 ? '1 modèle' : `${live.length} modèles`}, ${b.inStock === 1 ? '1 produit' : `${b.inStock} produits`}`}
                  </p>

                  {main.length > 0 && (
                    <ul className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                      {main.map(d => (
                        <li key={d.key}>
                          <Link
                            href={`/${locale}/compatibilite/${d.key}`}
                            className="flex h-full items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--color-surface-border)] bg-[var(--color-surface-warm)] px-3 py-2.5 transition-colors hover:border-[var(--color-text-primary)]"
                          >
                            <span className="text-[13px] font-semibold leading-tight text-[var(--color-text-primary)]" dir="ltr">
                              {d.label.replace(new RegExp(`^${b.brand}\\s+`), '')}
                            </span>
                            <span className="flex-none text-[11px] text-[var(--color-text-muted)]">
                              {isAr ? productsAr(d.inStock) : `${d.inStock} coques`}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}

                  {other.length > 0 && (
                    <ul className={cn('flex flex-wrap gap-x-3 gap-y-1.5 text-[12.5px]', main.length > 0 && 'mt-2')}>
                      {other.map(d => (
                        <li key={d.key}>
                          <Link
                            href={`/${locale}/compatibilite/${d.key}`}
                            className="text-[var(--color-text-muted)] underline-offset-2 hover:text-[var(--color-text-primary)] hover:underline"
                            dir="ltr"
                          >
                            {d.label.replace(new RegExp(`^${b.brand}\\s+`), '')}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
