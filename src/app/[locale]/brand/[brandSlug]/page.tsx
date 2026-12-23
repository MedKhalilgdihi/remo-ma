/**
 * /[locale]/brand/[brandSlug] — Brand Detail Page
 *
 * Shows all series and devices for a brand.
 * Links to WooCommerce product search for each device.
 * ISR: 1h cache with generateStaticParams for top brands.
 */

import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import Link from 'next/link';
import {
  getBrand,
  getAllBrands,
  buildTaxonomyMetadata,
  toNextMetadata,
  buildBreadcrumbs,
  buildBreadcrumbJsonLd,
  buildRelatedLinks,
  buildSeriesLinks,
} from '@/lib/taxonomy';
import { fetchBrandBestSellers, buildTaxonomySearchUrl } from '@/lib/taxonomy/woocommerce';
import JsonLd from '@/components/seo/JsonLd';
import type { ResolvedEntity } from '@/lib/taxonomy';
import { PRERENDER_CATALOG } from '@/lib/build-flags';
import { getLegacyBrandTarget } from '@/lib/catalog/legacy-brand.server';

// Rendered on each request — see product/[slug]/page.tsx: the locale comes
// from request headers (next-intl), so on-demand static generation fails.
// WooCommerce responses stay cached by wcFetch (next.revalidate).
export const revalidate = 0;

type Props = {
  params: Promise<{ locale: string; brandSlug: string }>;
};

// ── Static params ─────────────────────────────────────────────────────────────
// Off at build time unless PRERENDER_CATALOG=1 (lib/build-flags.ts): each
// brand page calls WooCommerce. They render on first visit (ISR).

export async function generateStaticParams() {
  if (!PRERENDER_CATALOG) return [];
  return getAllBrands().flatMap(brand =>
    (['fr', 'ar'] as const).map(locale => ({
      locale,
      brandSlug: brand.slug,
    })),
  );
}

// ── Metadata ──────────────────────────────────────────────────────────────────

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, brandSlug } = await params;
  const brand = getBrand(brandSlug);
  if (!brand) return { title: { absolute: 'Marque introuvable | Remo.ma' } };

  const entity: ResolvedEntity = { type: 'brand', id: brand.id, brand };
  const meta = buildTaxonomyMetadata(entity);
  const metadata = toNextMetadata(meta, entity, locale as 'fr' | 'ar');

  // Only brands without a category in the shop (Dell, HP…) still render here
  // (the others redirect, see below): thin pages, kept out of Google.
  metadata.robots = { index: false, follow: true };
  return metadata;
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function BrandPage({ params }: Props) {
  const { locale, brandSlug } = await params;
  const brand = getBrand(brandSlug);
  if (!brand) notFound();

  // Old page of a brand the shop covers → its category (lib/catalog/legacy-brand.ts)
  const target = await getLegacyBrandTarget({ brand: brand.name }, locale);
  if (target) permanentRedirect(target);

  const isAr   = locale === 'ar';
  const entity: ResolvedEntity = { type: 'brand', id: brand.id, brand };

  // Parallel: breadcrumbs + products + related links
  const [products, crumbs, relatedLinks, seriesLinks] = await Promise.all([
    fetchBrandBestSellers(brand.name, 8),
    Promise.resolve(buildBreadcrumbs(entity, isAr ? 'ar' : 'fr')),
    Promise.resolve(buildRelatedLinks(entity, isAr ? 'ar' : 'fr')),
    Promise.resolve(buildSeriesLinks(brandSlug, isAr ? 'ar' : 'fr')),
  ]);

  const jsonLd = buildBreadcrumbJsonLd(crumbs, 'https://remo.ma');
  const searchUrl = buildTaxonomySearchUrl(entity, locale);

  return (
    <main className="min-h-screen bg-white" dir={isAr ? 'rtl' : 'ltr'}>
      <JsonLd schema={jsonLd} />

      {/* Breadcrumbs */}
      <nav className="max-w-6xl mx-auto px-4 pt-4 pb-2">
        <ol className="flex items-center gap-1.5 text-xs text-gray-400 flex-wrap">
          {crumbs.map((crumb, i) => (
            <li key={crumb.href} className="flex items-center gap-1.5">
              {i > 0 && <span className="text-gray-300">{isAr ? '‹' : '›'}</span>}
              {crumb.current ? (
                <span className="text-gray-700 font-medium">
                  {isAr ? crumb.labelAr : crumb.label}
                </span>
              ) : (
                <Link href={crumb.href} className="hover:text-[var(--color-primary)] transition-colors">
                  {isAr ? crumb.labelAr : crumb.label}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>

      {/* Brand header */}
      <div className="border-b border-gray-100 pb-8 pt-4">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center gap-5">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-md flex-shrink-0"
              style={{ background: brand.brandColor ?? '#6b7280' }}
            >
              {brand.name[0]}
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                {isAr && brand.nameAr ? brand.nameAr : brand.name}
              </h1>
              {brand.description && (
                <p className="text-gray-500 text-sm mt-1 max-w-xl">{brand.description}</p>
              )}
              <div className="flex items-center gap-3 mt-3">
                <Link
                  href={searchUrl}
                  className="text-xs bg-[var(--color-primary)] text-white px-4 py-1.5 rounded-full hover:opacity-90 transition"
                >
                  {isAr ? `تصفح منتجات ${brand.nameAr ?? brand.name}` : `Voir tous les produits ${brand.name}`}
                </Link>
                {brand.origin && (
                  <span className="text-xs text-gray-400">
                    {brand.origin === 'KR' ? '🇰🇷' : brand.origin === 'US' ? '🇺🇸' : brand.origin === 'CN' ? '🇨🇳' : ''}
                    {' '}{brand.origin}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

          {/* Sidebar — Series navigation */}
          <aside className="lg:col-span-1">
            <div className="bg-gray-50 rounded-2xl p-4 sticky top-24">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                {isAr ? 'السلاسل' : 'Séries'}
              </p>
              <ul className="space-y-1">
                {seriesLinks.map(link => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="block text-sm text-gray-700 hover:text-[var(--color-primary)] hover:bg-white rounded-lg px-3 py-2 transition-all"
                    >
                      {isAr ? link.labelAr : link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Main — Series + Devices */}
          <div className="lg:col-span-3 space-y-10">
            {brand.series.map(series => (
              <section key={series.id}>
                <div className="flex items-center justify-between mb-4">
                  <Link
                    href={`/${locale}/brand/${brandSlug}/${series.slug}`}
                    className="group"
                  >
                    <h2 className="text-lg font-bold text-gray-800 group-hover:text-[var(--color-primary)] transition-colors">
                      {isAr && series.nameAr ? series.nameAr : series.name}
                    </h2>
                    {series.description && (
                      <p className="text-xs text-gray-400 mt-0.5">{series.description}</p>
                    )}
                  </Link>
                  <Link
                    href={`/${locale}/brand/${brandSlug}/${series.slug}`}
                    className="text-xs text-[var(--color-primary)] hover:underline whitespace-nowrap"
                  >
                    {isAr ? 'عرض الكل ›' : 'Voir tout ›'}
                  </Link>
                </div>

                {/* Device grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {series.devices
                    .filter(d => d.active !== false)
                    .slice(0, 6)
                    .map(device => (
                      <Link
                        key={device.id}
                        href={`/${locale}/brand/${brandSlug}/${device.slug}`}
                        className="group p-3 rounded-xl border border-gray-100 hover:border-[var(--color-primary)] hover:shadow-sm bg-white transition-all"
                      >
                        <p className="text-sm font-semibold text-gray-800 group-hover:text-[var(--color-primary)] transition-colors leading-tight">
                          {isAr && device.nameAr ? device.nameAr : device.name}
                        </p>
                        {device.year && (
                          <p className="text-xs text-gray-400 mt-1">{device.year}</p>
                        )}
                        <p className="text-xs text-[var(--color-primary)] mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          {isAr ? 'عرض المنتجات ›' : 'Voir produits ›'}
                        </p>
                      </Link>
                    ))}
                </div>
              </section>
            ))}
          </div>
        </div>

        {/* Best sellers from WooCommerce */}
        {products.length > 0 && (
          <section className="mt-12 pt-8 border-t border-gray-100">
            <h2 className="text-lg font-bold text-gray-800 mb-5">
              {isAr
                ? `أفضل منتجات ${brand.nameAr ?? brand.name}`
                : `Meilleurs produits ${brand.name}`}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {products.slice(0, 4).map(product => (
                <Link
                  key={product.id}
                  href={`/${locale}/product/${product.slug}`}
                  className="group p-3 rounded-xl border border-gray-100 hover:border-[var(--color-primary)] hover:shadow-sm bg-white transition-all"
                >
                  <p className="text-sm font-medium text-gray-800 group-hover:text-[var(--color-primary)] transition-colors line-clamp-2">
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

        {/* Related brands */}
        {relatedLinks.length > 0 && (
          <div className="mt-8 pt-6 border-t border-gray-100">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
              {isAr ? 'ماركات أخرى' : 'Autres marques'}
            </p>
            <div className="flex flex-wrap gap-2">
              {relatedLinks.slice(0, 6).map(link => (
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
