import type { Metadata } from 'next';
import SectionRenderer from '@/components/home/SectionRenderer';
import { homepageSections } from '@/config/homepage.config';
import { fetchHomepageData, type HomepageData } from '@/lib/homepage.server';
import { orchestrateHomepage } from '@/lib/homepage/orchestrator';
import HomepageSchemas from '@/components/seo/HomepageSchemas';
import { DELIVERY_DAYS_TYPICAL } from '@/lib/geo/facts';
import { secondItemMeta } from '@/lib/offers/second-item';

// Stored, and made again at most every 2 minutes (visitors never wait for it)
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
    // absolute: the layout template would otherwise append "| Remo.ma" again
    title: {
      absolute: isAr
        ? 'Remo.ma — أغطية وحافظات وإكسسوارات الهواتف في المغرب'
        : 'Remo.ma — Coques, pochettes et accessoires smartphone au Maroc',
    },
    description: isAr
      ? `أغطية وحافظات لهواتف آيفون وسامسونج وشاومي وأونر وأوبو، وزجاج حماية للشاشة. ${secondItemMeta(true)}توصيل خلال ${DELIVERY_DAYS_TYPICAL.min} إلى ${DELIVERY_DAYS_TYPICAL.max} أيام في المتوسط، الدفع عند الاستلام.`
      : `Coques, pochettes et verres trempés pour iPhone, Samsung, Xiaomi, Honor, Oppo. ${secondItemMeta(false)}Livraison en ${DELIVERY_DAYS_TYPICAL.min} à ${DELIVERY_DAYS_TYPICAL.max} jours en moyenne, paiement à la livraison.`,
    alternates: {
      canonical: `https://remo.ma/${locale}`,
      languages: { fr: '/fr', ar: '/ar', 'x-default': '/fr' },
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

  // Fetch all data the config needs in one parallel call
  const data: HomepageData = await fetchHomepageData(homepageSections).catch(() => ({
    categories:          [] as import('@/types').Category[],
    productsMap:         {} as Record<string, import('@/types').Product[]>,
    subcategoriesMap:    {} as Record<string, import('@/types').Category[]>,
    subcategoryProducts: {} as Record<string, import('@/types').Product[]>,
    maxDiscountPct:      0,
    catalogProducts:     0,
  }));

  // -- Orchestration engine ---------------------------------------------------
  // Transforms static config into a strategic, paced, campaign-aware render plan.
  const plan = orchestrateHomepage(homepageSections, data);

  // -- Trending IDs -----------------------------------------------------------
  // Empty on purpose: a "Trending 🔥" badge on every best-seller was not
  // backed by any real trend data (WooCommerce popularity = all-time sales).
  const trendingIds: string[] = [];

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

  // -- Products shown, for the JSON-LD price list -----------------------------
  // Same products the sections render (cards need an image), in page order.
  const shownProducts = plan.sections.flatMap(({ section }) =>
    'source' in section && section.source
      ? (data.productsMap[section.source] ?? []).filter(p => !!p.images[0]?.url)
      : [],
  );

  // -- Render -----------------------------------------------------------------
  return (
    <>
      <HomepageSchemas locale={locale} products={shownProducts} />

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
