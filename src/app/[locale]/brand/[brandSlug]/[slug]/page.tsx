/**
 * /[locale]/brand/[brandSlug]/[slug] — Series or Device Page
 *
 * Flexible route: [slug] can be a series slug OR a device slug.
 * The resolver determines which one and renders accordingly.
 *
 * Series page: lists all devices in the series + WC products
 * Device page:  shows device info + WC products + related devices
 *
 * ISR: 1h cache
 */

import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import Link from 'next/link';
import {
  getBrand,
  getAllBrands,
  getSeriesByBrand,
  getDevicesBySeries,
  buildTaxonomyMetadata,
  toNextMetadata,
  buildBreadcrumbs,
  buildBreadcrumbJsonLd,
  buildRelatedLinks,
  buildProductJsonLd,
} from '@/lib/taxonomy';
import type { ResolvedEntity, TaxonomySeries, TaxonomyDevice } from '@/lib/taxonomy';
import {
  fetchProductsForEntity,
  fetchRelatedSeriesProducts,
  buildTaxonomySearchUrl,
} from '@/lib/taxonomy/woocommerce';
import JsonLd from '@/components/seo/JsonLd';
import { PRERENDER_CATALOG } from '@/lib/build-flags';
import { getLegacyBrandTarget } from '@/lib/catalog/legacy-brand.server';

// Rendered on each request — see product/[slug]/page.tsx: the locale comes
// from request headers (next-intl), so on-demand static generation fails.
// WooCommerce responses stay cached by wcFetch (next.revalidate).
export const revalidate = 0;

type Props = {
  params: Promise<{ locale: string; brandSlug: string; slug: string }>;
};

// ── Static params ─────────────────────────────────────────────────────────────
// Off at build time unless PRERENDER_CATALOG=1 (lib/build-flags.ts): these
// hundreds of pages each call WooCommerce. They render on first visit (ISR).

export async function generateStaticParams() {
  if (!PRERENDER_CATALOG) return [];
  const locales = ['fr', 'ar'] as const;
  return getAllBrands().flatMap(brand => {
    const seriesParams = brand.series.flatMap(ser =>
      locales.map(locale => ({
        locale,
        brandSlug: brand.slug,
        slug: ser.slug,
      })),
    );
    const deviceParams = brand.series.flatMap(ser =>
      ser.devices
        .filter(d => d.active !== false)
        .flatMap(dev =>
          locales.map(locale => ({
            locale,
            brandSlug: brand.slug,
            slug: dev.slug,
          })),
        ),
    );
    return [...seriesParams, ...deviceParams];
  });
}

// ── Resolve slug to entity ────────────────────────────────────────────────────

function resolveSlug(
  brandSlug: string,
  slug: string,
): { type: 'series'; series: TaxonomySeries } | { type: 'device'; device: TaxonomyDevice; series: TaxonomySeries } | null {
  const brand = getBrand(brandSlug);
  if (!brand) return null;

  // Check series first
  const series = getSeriesByBrand(brandSlug).find(s => s.slug === slug);
  if (series) return { type: 'series', series };

  // Check devices across all series
  for (const ser of brand.series) {
    const device = ser.devices.find(d => d.slug === slug);
    if (device) return { type: 'device', device, series: ser };
  }

  return null;
}

// ── Metadata ──────────────────────────────────────────────────────────────────

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, brandSlug, slug } = await params;
  const brand = getBrand(brandSlug);
  if (!brand) return { title: { absolute: 'Introuvable | Remo.ma' } };

  const resolved = resolveSlug(brandSlug, slug);
  if (!resolved) return { title: `${brand.name} | Remo.ma` };

  let entity: ResolvedEntity;
  if (resolved.type === 'series') {
    entity = { type: 'series', id: resolved.series.id, brand, series: resolved.series };
  } else {
    entity = {
      type: 'device',
      id: resolved.device.id,
      brand,
      series: resolved.series,
      device: resolved.device,
    };
  }

  const meta = buildTaxonomyMetadata(entity);
  const metadata = toNextMetadata(meta, entity, locale as 'fr' | 'ar');

  // Only entities the shop has no page for (laptops, watches…) still render
  // here (the others redirect, see below): thin pages, kept out of Google.
  metadata.robots = { index: false, follow: true };
  return metadata;
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function BrandSlugPage({ params }: Props) {
  const { locale, brandSlug, slug } = await params;
  const brand = getBrand(brandSlug);
  if (!brand) notFound();

  const resolved = resolveSlug(brandSlug, slug);
  if (!resolved) notFound();

  // Old page of a phone or series the shop covers → the page that sells its
  // cases (lib/catalog/legacy-brand.ts)
  const target = await getLegacyBrandTarget(
    {
      brand:      brand.name,
      seriesType: resolved.series.type,
      device:     resolved.type === 'device' ? resolved.device.name : undefined,
    },
    locale,
  );
  if (target) permanentRedirect(target);

  const isAr = locale === 'ar';
  const loc  = isAr ? 'ar' : 'fr';

  // Build entity
  let entity: ResolvedEntity;
  if (resolved.type === 'series') {
    entity = { type: 'series', id: resolved.series.id, brand, series: resolved.series };
  } else {
    entity = {
      type: 'device',
      id: resolved.device.id,
      brand,
      series: resolved.series,
      device: resolved.device,
    };
  }

  // Parallel data fetch
  const [{ products }, relatedProducts, crumbs, relatedLinks] = await Promise.all([
    fetchProductsForEntity(entity, { perPage: 12 }),
    resolved.type === 'device'
      ? fetchRelatedSeriesProducts(entity, resolved.device.id)
      : Promise.resolve([]),
    Promise.resolve(buildBreadcrumbs(entity, loc)),
    Promise.resolve(buildRelatedLinks(entity, loc)),
  ]);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(crumbs, 'https://remo.ma');
  const productJsonLd    = buildProductJsonLd(entity, loc);
  const searchUrl        = buildTaxonomySearchUrl(entity, locale);

  // ── Series page ─────────────────────────────────────────────────────────────
  if (resolved.type === 'series') {
    const series  = resolved.series;
    const devices = getDevicesBySeries(series.id).filter(d => d.active !== false);

    return (
      <main className="min-h-screen bg-white" dir={isAr ? 'rtl' : 'ltr'}>
        <JsonLd schema={breadcrumbJsonLd} />

        {/* Breadcrumbs */}
        <nav className="max-w-6xl mx-auto px-4 pt-4 pb-2">
          <ol className="flex items-center gap-1.5 text-xs text-gray-400 flex-wrap">
            {crumbs.map((crumb, i) => (
              <li key={crumb.href} className="flex items-center gap-1.5">
                {i > 0 && <span className="text-gray-300">{isAr ? '‹' : '›'}</span>}
                {crumb.current ? (
                  <span className="text-gray-700 font-medium">{isAr ? crumb.labelAr : crumb.label}</span>
                ) : (
                  <Link href={crumb.href} className="hover:text-[var(--color-primary)] transition-colors">
                    {isAr ? crumb.labelAr : crumb.label}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </nav>

        {/* Series header */}
        <div className="border-b border-gray-100 pb-6 pt-4">
          <div className="max-w-6xl mx-auto px-4">
            <div className="flex items-start gap-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow flex-shrink-0"
                style={{ background: brand.brandColor ?? '#6b7280' }}
              >
                {brand.name[0]}
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">
                  <Link href={`/${locale}/brand/${brandSlug}`} className="hover:text-[var(--color-primary)]">
                    {isAr && brand.nameAr ? brand.nameAr : brand.name}
                  </Link>
                </p>
                <h1 className="text-2xl font-bold text-gray-900">
                  {isAr && series.nameAr ? series.nameAr : series.name}
                </h1>
                {series.description && (
                  <p className="text-sm text-gray-500 mt-1">{series.description}</p>
                )}
                <Link
                  href={searchUrl}
                  className="inline-block mt-3 text-xs bg-[var(--color-primary)] text-white px-4 py-1.5 rounded-full hover:opacity-90 transition"
                >
                  {isAr
                    ? `تسوق ${series.nameAr ?? series.name}`
                    : `Acheter ${series.name}`}
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 py-8">
          {/* Device list */}
          <section className="mb-10">
            <h2 className="text-base font-bold text-gray-700 mb-4">
              {isAr ? 'جميع الموديلات' : 'Tous les modèles'}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {devices.map(device => (
                <Link
                  key={device.id}
                  href={`/${locale}/brand/${brandSlug}/${device.slug}`}
                  className="group p-4 rounded-xl border border-gray-100 hover:border-[var(--color-primary)] hover:shadow-sm bg-white transition-all"
                >
                  <p className="text-sm font-semibold text-gray-800 group-hover:text-[var(--color-primary)] transition-colors">
                    {isAr && device.nameAr ? device.nameAr : device.name}
                  </p>
                  {device.year && (
                    <p className="text-xs text-gray-400 mt-1">{device.year}</p>
                  )}
                  <p className="text-xs text-[var(--color-primary)] mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {isAr ? 'تسوق الآن ›' : 'Acheter ›'}
                  </p>
                </Link>
              ))}
            </div>
          </section>

          {/* WC Products */}
          {products.length > 0 && (
            <section>
              <h2 className="text-base font-bold text-gray-700 mb-4">
                {isAr
                  ? `منتجات ${series.nameAr ?? series.name} المتوفرة`
                  : `Produits ${series.name} disponibles`}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {products.map(product => (
                  <Link
                    key={product.id}
                    href={`/${locale}/product/${product.slug}`}
                    className="group p-3 rounded-xl border border-gray-100 hover:border-[var(--color-primary)] hover:shadow-sm bg-white transition-all"
                  >
                    <p className="text-sm font-medium text-gray-800 group-hover:text-[var(--color-primary)] line-clamp-2">
                      {isAr ? product.name.ar : product.name.fr}
                    </p>
                    {product.price && (
                      <p className="text-sm font-bold text-[var(--color-primary)] mt-2">
                        {product.price} MAD
                      </p>
                    )}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Related links */}
          {relatedLinks.length > 0 && (
            <div className="mt-8 pt-6 border-t border-gray-100">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                {isAr ? 'سلاسل أخرى' : 'Autres séries'}
              </p>
              <div className="flex flex-wrap gap-2">
                {relatedLinks.map(link => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="text-xs bg-gray-50 hover:bg-gray-100 text-gray-600 px-3 py-1.5 rounded-full transition-colors"
                  >
                    {isAr ? link.labelAr : link.label}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    );
  }

  // ── Device page ─────────────────────────────────────────────────────────────
  const device = resolved.device;
  const series = resolved.series;

  return (
    <main className="min-h-screen bg-white" dir={isAr ? 'rtl' : 'ltr'}>
      <JsonLd schema={breadcrumbJsonLd} />
      {productJsonLd && <JsonLd schema={productJsonLd} />}

      {/* Breadcrumbs */}
      <nav className="max-w-6xl mx-auto px-4 pt-4 pb-2">
        <ol className="flex items-center gap-1.5 text-xs text-gray-400 flex-wrap">
          {crumbs.map((crumb, i) => (
            <li key={crumb.href} className="flex items-center gap-1.5">
              {i > 0 && <span className="text-gray-300">{isAr ? '‹' : '›'}</span>}
              {crumb.current ? (
                <span className="text-gray-700 font-medium">{isAr ? crumb.labelAr : crumb.label}</span>
              ) : (
                <Link href={crumb.href} className="hover:text-[var(--color-primary)] transition-colors">
                  {isAr ? crumb.labelAr : crumb.label}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>

      {/* Device header */}
      <div className="border-b border-gray-100 pb-6 pt-4">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-start gap-4">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow flex-shrink-0"
              style={{ background: brand.brandColor ?? '#6b7280' }}
            >
              {brand.name[0]}
            </div>
            <div className="flex-1">
              <p className="text-xs text-gray-400 mb-1">
                <Link href={`/${locale}/brand/${brandSlug}`} className="hover:text-[var(--color-primary)]">
                  {isAr && brand.nameAr ? brand.nameAr : brand.name}
                </Link>
                {' › '}
                <Link href={`/${locale}/brand/${brandSlug}/${series.slug}`} className="hover:text-[var(--color-primary)]">
                  {isAr && series.nameAr ? series.nameAr : series.name}
                </Link>
              </p>
              <h1 className="text-2xl font-bold text-gray-900">
                {isAr && device.nameAr ? device.nameAr : device.name}
              </h1>
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                {device.year && (
                  <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                    {device.year}
                  </span>
                )}
                {device.active && (
                  <span className="text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-full">
                    {isAr ? 'متوفر' : 'Disponible'}
                  </span>
                )}
              </div>
              <Link
                href={searchUrl}
                className="inline-block mt-3 text-xs bg-[var(--color-primary)] text-white px-5 py-2 rounded-full hover:opacity-90 transition font-semibold"
              >
                {isAr
                  ? `تسوق ${device.nameAr ?? device.name}`
                  : `Acheter le ${device.name}`}
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Main — WC Products */}
          <div className="lg:col-span-2">
            {products.length > 0 ? (
              <section>
                <h2 className="text-base font-bold text-gray-700 mb-4">
                  {isAr
                    ? `منتجات ${device.nameAr ?? device.name} المتوفرة`
                    : `Produits ${device.name} disponibles`}
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  {products.map(product => (
                    <Link
                      key={product.id}
                      href={`/${locale}/product/${product.slug}`}
                      className="group p-4 rounded-xl border border-gray-100 hover:border-[var(--color-primary)] hover:shadow-md bg-white transition-all"
                    >
                      <p className="text-sm font-semibold text-gray-800 group-hover:text-[var(--color-primary)] line-clamp-2 leading-snug">
                        {isAr ? product.name.ar : product.name.fr}
                      </p>
                      {product.price && (
                        <p className="text-base font-bold text-[var(--color-primary)] mt-2">
                          {product.price} MAD
                        </p>
                      )}
                      <span className="inline-block mt-2 text-xs bg-[var(--color-primary)] text-white px-3 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                        {isAr ? 'اشتر الآن' : 'Acheter'}
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            ) : (
              <div className="text-center py-12 text-gray-400">
                <p className="text-4xl mb-3">🔍</p>
                <p className="text-sm">
                  {isAr
                    ? 'لا توجد منتجات متوفرة حالياً لهذا الموديل'
                    : 'Aucun produit trouvé pour ce modèle actuellement'}
                </p>
                <Link
                  href={searchUrl}
                  className="inline-block mt-4 text-xs text-[var(--color-primary)] underline"
                >
                  {isAr ? 'بحث أوسع' : 'Élargir la recherche'}
                </Link>
              </div>
            )}
          </div>

          {/* Sidebar — Device info + aliases + related */}
          <aside className="lg:col-span-1 space-y-5">

            {/* Known aliases */}
            {device.aliases.length > 0 && (
              <div className="bg-gray-50 rounded-2xl p-4">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                  {isAr ? 'أسماء أخرى' : 'Aussi connu comme'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {device.aliases.slice(0, 8).map(alias => (
                    <span
                      key={alias}
                      className="text-xs bg-white border border-gray-200 text-gray-600 px-2 py-0.5 rounded-md"
                    >
                      {alias}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Related devices in same series */}
            {relatedProducts.length > 0 && (
              <div className="bg-gray-50 rounded-2xl p-4">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                  {isAr ? 'قد يعجبك أيضاً' : 'Vous aimerez aussi'}
                </p>
                <div className="space-y-2">
                  {relatedProducts.slice(0, 4).map(product => (
                    <Link
                      key={product.id}
                      href={`/${locale}/product/${product.slug}`}
                      className="block text-xs text-gray-700 hover:text-[var(--color-primary)] transition-colors py-1 border-b border-gray-100 last:border-0"
                    >
                      {isAr ? product.name.ar : product.name.fr}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* All devices in series */}
            <div className="bg-gray-50 rounded-2xl p-4">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                {isAr
                  ? `موديلات ${series.nameAr ?? series.name}`
                  : `Autres ${series.name}`}
              </p>
              <div className="space-y-1">
                {series.devices
                  .filter(d => d.active !== false && d.id !== device.id)
                  .slice(0, 6)
                  .map(d => (
                    <Link
                      key={d.id}
                      href={`/${locale}/brand/${brandSlug}/${d.slug}`}
                      className="block text-xs text-gray-700 hover:text-[var(--color-primary)] transition-colors py-1.5 border-b border-gray-100 last:border-0"
                    >
                      {isAr && d.nameAr ? d.nameAr : d.name}
                      {d.year && <span className="text-gray-400 ml-1">({d.year})</span>}
                    </Link>
                  ))}
                <Link
                  href={`/${locale}/brand/${brandSlug}/${series.slug}`}
                  className="block text-xs text-[var(--color-primary)] pt-2 hover:underline"
                >
                  {isAr ? 'عرض جميع الموديلات ›' : 'Voir tous les modèles ›'}
                </Link>
              </div>
            </div>

            {/* Related links */}
            {relatedLinks.filter(l => l.rel !== 'parent').length > 0 && (
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                  {isAr ? 'موديلات قريبة' : 'Modèles similaires'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {relatedLinks
                    .filter(l => l.rel !== 'parent')
                    .slice(0, 5)
                    .map(link => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="text-xs bg-gray-50 hover:bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full transition-colors"
                      >
                        {isAr ? link.labelAr : link.label}
                      </Link>
                    ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
