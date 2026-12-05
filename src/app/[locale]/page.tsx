import type { Metadata } from 'next';
import SectionRenderer from '@/components/home/SectionRenderer';
import { homepageSections } from '@/config/homepage.config';
import { fetchHomepageData } from '@/lib/homepage.server';
import { orchestrateHomepage } from '@/lib/homepage/orchestrator';
import HomepageSchemas from '@/components/seo/HomepageSchemas';

// ISR: refresh homepage every 2 minutes
export const revalidate = 120;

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
      ? 'Remo.ma — أغطية، شواحن، وسماعات للهاتف في المغرب'
      : 'Remo.ma — Coques, Chargeurs & Accessoires Tech Maroc',
    description: isAr
      ? 'أغطية، شواحن، سماعات، هواتف سامسونج وآبل وشاومي — توصيل 2-4 أيام، الدفع عند الاستلام.'
      : 'Coques, chargeurs, écouteurs, smartphones Samsung, Apple, Xiaomi — livraison 2-4 jours, paiement à la livraison.',
    alternates: {
      canonical: `https://remo.ma/${locale}`,
      languages: { fr: '/fr', ar: '/ar' },
    },
    openGraph: {
      siteName: 'Remo.ma — Mobile & Tech',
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

  // Fetch all data the config needs in one parallel call
  const data = await fetchHomepageData(homepageSections).catch(() => ({
    categories:       [] as import('@/types').Category[],
    productsMap:      {} as Record<string, import('@/types').Product[]>,
    subcategoriesMap: {} as Record<string, import('@/types').Category[]>,
  }));


  // -- Orchestration engine ---------------------------------------------------
  // Transforms static config into a strategic, paced, campaign-aware render plan.
  const plan = orchestrateHomepage(homepageSections, data);

  // -- Trending IDs -----------------------------------------------------------
  const bestSellers = data.productsMap['best-sellers'] ?? [];
  const trendingIds = plan.campaignSignals.hasSocialMomentum
    ? bestSellers.slice(0, 12).map((p) => p.id)
    : bestSellers.slice(0, 3).map((p) => p.id);

  // -- viewerCountMap removed — was deterministic/fake data.
  // Real viewer counts should come from analytics API if needed in the future.

  // -- Dev rhythm report ------------------------------------------------------
  if (process.env.NODE_ENV === 'development') {
    const r = plan.rhythmReport;
    const sig = plan.campaignSignals;
    console.log(
      '[homepage] ' + r.inputCount + ' -> ' + r.outputCount + ' sections' +
      (r.suppressed.length ? ' | suppressed: ' + r.suppressed.join(', ') : '') +
      (r.violations.length ? ' | rhythm fixes: ' + r.violations.length : '') +
      (sig.hasUrgentDeals ? ' | URGENT_DEALS' : '') +
      (sig.hasFreshArrivals ? ' | FRESH_ARRIVALS' : '') +
      (sig.hasSocialMomentum ? ' | SOCIAL_MOMENTUM' : '')
    );
  }

  // -- Render -----------------------------------------------------------------
  return (
    <>
      <HomepageSchemas locale={locale} />

      {plan.sections.map(({ section }) => (
        <SectionRenderer
          key={section.id}
          section={section}
          data={data}
          locale={locale}
          trendingIds={trendingIds}
        />
      ))}
    </>
  );
}
