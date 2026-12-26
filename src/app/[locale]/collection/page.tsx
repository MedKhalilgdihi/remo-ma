import type { Metadata } from 'next';
import Link from '@/components/ui/ShopLink';
import { Sparkles } from 'lucide-react';
import { getAllCampaigns } from '@/lib/smo/campaigns';
import { SITE_URL } from '@/lib/seo/schemas';

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';
  return {
    // Campaign pages (Ramadan, Black Friday, smartphones…) are linked from
    // nowhere and hold no products: kept for shared links, out of the index
    // and of the sitemap (indexing audit, Dec 2026).
    robots: { index: false, follow: true },
    title: { absolute: isAr ? 'المجموعات — Remo.ma' : 'Collections — Remo.ma' },
    description: isAr
      ? 'اكتشفوا مجموعاتنا الخاصة: عروض رمضان، الجمعة السوداء، العودة للمدرسة والمزيد.'
      : 'Découvrez nos collections spéciales : offres Ramadan, Black Friday, Rentrée scolaire et plus.',
    alternates: {
      canonical: `https://remo.ma/${locale}/collection`,
      languages: { fr: '/fr/collection', ar: '/ar/collection' },
    },
    openGraph: { url: `${SITE_URL}/${locale}/collection`, type: 'website' },
  };
}

export default async function CollectionIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isAr = locale === 'ar';
  const campaigns = getAllCampaigns();

  return (
    <div className="bg-white min-h-screen" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="container-remo py-8 sm:py-12">

        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <Sparkles size={20} className="text-[var(--color-primary)]" />
            <span className="text-[12px] font-bold text-[var(--color-primary)] uppercase tracking-wider">
              {isAr ? 'مجموعات خاصة' : 'Collections Spéciales'}
            </span>
          </div>
          <h1 className="text-[28px] sm:text-[36px] font-black text-[var(--color-text-primary)] mb-3">
            {isAr ? 'كل المجموعات' : 'Toutes les collections'}
          </h1>
          <p className="text-[16px] text-[var(--color-text-secondary)] max-w-[600px] leading-relaxed">
            {isAr
              ? 'عروض منتقاة ومجموعات موسمية — دائماً أفضل الأسعار مع التوصيل لجميع مدن المغرب.'
              : 'Sélections curatées et collections saisonnières — toujours les meilleurs prix avec livraison partout au Maroc.'}
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {campaigns.map(camp => {
            const name    = isAr ? camp.nameAr    : camp.nameFr;
            const tagline = isAr ? camp.taglineAr : camp.taglineFr;
            const badge   = isAr ? camp.discountBadgeAr : camp.discountBadgeFr;

            return (
              <Link
                key={camp.slug}
                href={`/${locale}/collection/${camp.slug}`}
                className="group relative flex flex-col overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-surface-border)] hover:border-transparent hover:shadow-xl transition-all duration-300"
                style={{
                  background: `linear-gradient(135deg, ${camp.color}12 0%, ${camp.colorSecondary}08 100%)`,
                }}
              >
                {/* Color top bar */}
                <div
                  className="h-1 w-full"
                  style={{ background: `linear-gradient(90deg, ${camp.color}, ${camp.colorSecondary})` }}
                />

                <div className="p-5">
                  {/* Emoji */}
                  <div className="text-[44px] mb-4">{camp.emoji}</div>

                  {/* Badge */}
                  {badge && (
                    <span
                      className="inline-block px-2.5 py-1 rounded-full text-[11px] font-black text-white mb-3"
                      style={{ background: camp.color }}
                    >
                      {badge}
                    </span>
                  )}

                  <h2
                    className="text-[18px] font-black mb-1.5 group-hover:opacity-90 transition-opacity"
                    style={{ color: camp.color }}
                  >
                    {name}
                  </h2>

                  <p className="text-[13px] text-[var(--color-text-secondary)] line-clamp-2 leading-relaxed">
                    {tagline}
                  </p>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {camp.hashtags.slice(0, 2).map(h => (
                        <span
                          key={h}
                          className="text-[10px] font-semibold px-2 py-0.5 rounded-full border"
                          style={{ color: camp.color, borderColor: camp.color + '40', background: camp.color + '08' }}
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                    <span
                      className="text-[12px] font-bold group-hover:underline"
                      style={{ color: camp.color }}
                    >
                      {isAr ? 'تصفّح ←' : 'Voir →'}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

      </div>
    </div>
  );
}
