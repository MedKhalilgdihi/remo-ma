import type { Metadata } from 'next';
import PurchaseToast from '@/components/ui/PurchaseToast';
import SectionRenderer from '@/components/home/SectionRenderer';
import { homepageSections } from '@/config/homepage.config';
import { fetchHomepageData } from '@/lib/homepage.server';
import HomepageSchemas from '@/components/seo/HomepageSchemas';

// -- SEO metadata -------------------------------------------------------------

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';
  return {
    title: isAr
      ? 'Remo.ma — متجرك الإلكتروني المغربي'
      : 'Remo.ma — Votre boutique en ligne marocaine',
    description: isAr
      ? 'آلاف المنتجات — إلكترونيات، أزياء، منزل والمزيد. توصيل سريع في جميع أنحاء المغرب.'
      : 'Des milliers de produits — électronique, mode, maison et plus. Livraison rapide partout au Maroc.',
    alternates: {
      canonical: `/${locale}`,
      languages: { fr: '/fr', ar: '/ar' },
    },
    openGraph: {
      siteName: 'Remo.ma',
      locale: locale === 'ar' ? 'ar_MA' : 'fr_MA',
    },
  };
}

// -- Page ---------------------------------------------------------------------

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // One parallel fetch for everything the config needs
  const data = await fetchHomepageData(homepageSections).catch(() => ({ categories: [] as import('@/types').Category[], productsMap: {} as Record<string, import('@/types').Product[]> }));

  // -- Urgency signals (deterministic, SSR-safe) ------------------------------
  const bestSellers = data.productsMap['best-sellers'] ?? [];
  const trendingIds = bestSellers.slice(0, 3).map((p) => p.id);

  const seenIds = new Set<string>();
  const viewerCountMap: Record<string, number> = {};
  for (const p of Object.values(data.productsMap).flat()) {
    if (seenIds.has(p.id)) continue;
    seenIds.add(p.id);
    viewerCountMap[p.id] =
      4 +
      (p.id.charCodeAt(0) + p.id.charCodeAt(Math.max(0, p.id.length - 1))) % 14;
  }

  // -- Render -----------------------------------------------------------------
  return (
    <>
      <HomepageSchemas locale={locale} />
      <PurchaseToast locale={locale} />

      {homepageSections
        .filter((s) => s.enabled !== false)
        .map((section) => (
          <SectionRenderer
            key={section.id}
            section={section}
            data={data}
            locale={locale}
            trendingIds={trendingIds}
            viewerCountMap={viewerCountMap}
          />
        ))}
    </>
  );
}
