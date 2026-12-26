/**
 * /[locale]/brand — All Brands Listing Page
 *
 * Semantic commerce graph entry point.
 * Lists all brands with their series and device counts.
 * ISR: refreshes every 24h (taxonomy data is static).
 */

import type { Metadata } from 'next';
import Link from '@/components/ui/ShopLink';
import { getAllBrands } from '@/lib/taxonomy';

export const revalidate = 86400; // 24h

type Props = { params: Promise<{ locale: string }> };

// ── Metadata ─────────────────────────────────────────────────────────────────

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';

  return {
    title: isAr
      ? 'جميع الماركات — هواتف وأجهزة | Remo.ma'
      : 'Toutes les Marques — Smartphones, Laptops, Tablettes | Remo.ma',
    description: isAr
      ? 'اكتشف جميع ماركات الهواتف والأجهزة المتوفرة في المغرب: Samsung، Apple، Xiaomi والمزيد.'
      : 'Explorez toutes les marques disponibles au Maroc: Samsung, Apple, Xiaomi, Huawei, OPPO et plus.',
    alternates: {
      canonical: `https://remo.ma/${locale}/brand`,
      languages: { fr: '/fr/brand', ar: '/ar/brand' },
    },
  };
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function BrandsPage({ params }: Props) {
  const { locale } = await params;
  const isAr = locale === 'ar';
  const brands = getAllBrands();

  // Group by product type
  const smartphoneBrands = brands.filter(b =>
    b.series.some(s => s.type === 'smartphone'),
  );
  const laptopBrands = brands.filter(b =>
    b.series.some(s => s.type === 'laptop'),
  );

  return (
    <main className="min-h-screen bg-white" dir={isAr ? 'rtl' : 'ltr'}>

      {/* Header */}
      <div className="bg-gradient-to-b from-gray-50 to-[var(--color-bg)] border-b border-gray-100 pt-10 pb-8 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-xs font-semibold tracking-widest text-[var(--color-primary)] uppercase mb-3">
            {isAr ? 'الماركات' : 'Marques'}
          </p>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
            {isAr ? 'جميع الماركات' : 'Toutes les Marques'}
          </h1>
          <p className="text-gray-500 text-sm max-w-lg mx-auto">
            {isAr
              ? 'تصفح جميع ماركات الهواتف والأجهزة الإلكترونية المتوفرة بأفضل الأسعار في المغرب'
              : 'Parcourez toutes les marques disponibles aux meilleurs prix au Maroc'}
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-10">

        {/* Smartphones Section */}
        <section className="mb-12">
          <h2 className="text-lg font-bold text-gray-800 mb-5 flex items-center gap-2">
            <span className="text-xl">📱</span>
            {isAr ? 'ماركات الهواتف' : 'Smartphones & Mobiles'}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {smartphoneBrands.map(brand => {
              const deviceCount = brand.series.reduce((acc, s) => acc + s.devices.length, 0);
              return (
                <Link
                  key={brand.id}
                  href={`/${locale}/brand/${brand.slug}`}
                  className="group flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-100 hover:border-[var(--color-primary)] hover:shadow-md bg-white transition-all duration-200"
                >
                  {/* Brand initial avatar */}
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white text-lg font-bold shadow-sm"
                    style={{ background: brand.brandColor ?? '#6b7280' }}
                  >
                    {brand.name[0]}
                  </div>
                  <div className="text-center">
                    <p className="font-semibold text-gray-900 text-sm group-hover:text-[var(--color-primary)] transition-colors">
                      {isAr && brand.nameAr ? brand.nameAr : brand.name}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {deviceCount} {isAr ? 'موديل' : 'modèles'}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Laptops Section */}
        {laptopBrands.length > 0 && (
          <section className="mb-12">
            <h2 className="text-lg font-bold text-gray-800 mb-5 flex items-center gap-2">
              <span className="text-xl">💻</span>
              {isAr ? 'ماركات الحواسيب المحمولة' : 'Laptops & Ordinateurs'}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {laptopBrands.map(brand => {
                const deviceCount = brand.series.reduce((acc, s) => acc + s.devices.length, 0);
                return (
                  <Link
                    key={brand.id}
                    href={`/${locale}/brand/${brand.slug}`}
                    className="group flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-100 hover:border-[var(--color-primary)] hover:shadow-md bg-white transition-all duration-200"
                  >
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center text-white text-lg font-bold shadow-sm"
                      style={{ background: brand.brandColor ?? '#6b7280' }}
                    >
                      {brand.name[0]}
                    </div>
                    <div className="text-center">
                      <p className="font-semibold text-gray-900 text-sm group-hover:text-[var(--color-primary)] transition-colors">
                        {isAr && brand.nameAr ? brand.nameAr : brand.name}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {deviceCount} {isAr ? 'موديل' : 'modèles'}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* SEO text block */}
        <div className="bg-gray-50 rounded-2xl p-6 text-sm text-gray-500 leading-relaxed">
          {isAr ? (
            <p>
              رمو.ما يقدم أفضل الماركات العالمية من هواتف وأجهزة لوحية وحواسيب محمولة بأسعار تنافسية في المغرب.
              جميع المنتجات مع ضمان التوصيل السريع لجميع مدن المملكة والدفع عند الاستلام.
            </p>
          ) : (
            <p>
              Remo.ma vous propose les meilleures marques mondiales de smartphones, tablettes et laptops
              aux prix les plus compétitifs au Maroc. Livraison rapide dans tout le Maroc,
              paiement à la livraison disponible.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
