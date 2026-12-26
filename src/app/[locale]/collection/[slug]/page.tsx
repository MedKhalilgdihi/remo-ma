import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ShoppingBag, Zap, Tag } from 'lucide-react';
import { getCampaign, getAllCampaigns } from '@/lib/smo/campaigns';
import { getProducts } from '@/lib/woocommerce.server';
import SectionHeader from '@/components/home/SectionHeader';
import ProductRail from '@/components/home/ProductRail';
import Breadcrumb from '@/components/ui/Breadcrumb';
import JsonLd from '@/components/seo/JsonLd';
import { buildHashtags } from '@/lib/smo';
import { SITE_URL } from '@/lib/seo/schemas';
import { RETURN_WINDOW_DAYS, withinDaysAr } from '@/lib/geo/facts';
import { PRERENDER_CATALOG } from '@/lib/build-flags';
import { toCardProducts } from '@/lib/product/card';

// Rendered on each request. The layout no longer needs that (the locale comes
// from the URL): this page could be stored like product/[slug] (revalidate =
// 600) if it ever gets visits. WooCommerce responses stay cached by wcFetch.
export const revalidate = 0;

// ── Static params ─────────────────────────────────────────────────────────────
// Off at build time unless PRERENDER_CATALOG=1 (lib/build-flags.ts): each
// collection page calls WooCommerce. They render on first visit (ISR).

export async function generateStaticParams() {
  if (!PRERENDER_CATALOG) return [];
  const locales   = ['fr', 'ar'];
  const campaigns = getAllCampaigns();
  return campaigns.flatMap(c =>
    locales.map(locale => ({ locale, slug: c.slug })),
  );
}

// ── Metadata ──────────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const isAr    = locale === 'ar';
  const campaign = getCampaign(slug);
  if (!campaign) return { title: { absolute: 'Collection — Remo.ma' } };

  const title = isAr ? campaign.metaTitleAr : campaign.metaTitleFr;
  const desc  = isAr ? campaign.metaDescAr  : campaign.metaDescFr;

  return {
    // Off-topic campaigns with no products and no internal link: kept for
    // shared links, but out of the index and the sitemap (Dec 2026).
    robots: { index: false, follow: true },
    title,
    description: desc,
    keywords: campaign.hashtags.map(h => h.replace('#', '')),
    alternates: {
      canonical: `https://remo.ma/${locale}/collection/${slug}`,
      languages: {
        fr: `/fr/collection/${slug}`,
        ar: `/ar/collection/${slug}`,
      },
    },
    openGraph: {
      title,
      description: desc,
      url: `${SITE_URL}/${locale}/collection/${slug}`,
      siteName: 'Remo.ma',
      locale: isAr ? 'ar_MA' : 'fr_MA',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      site: '@remo_ma',
      title,
      description: desc,
    },
  };
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const isAr    = locale === 'ar';
  const campaign = getCampaign(slug);
  if (!campaign) notFound();

  // Fetch products by WooCommerce tags
  let products: Awaited<ReturnType<typeof getProducts>> = [];
  try {
    // Attempt to fetch by each tag; merge results
    const batches = await Promise.all(
      campaign.wooTags.slice(0, 2).map(tag =>
        getProducts(
          { per_page: 16, tag, status: 'publish', orderby: 'popularity' },
          { revalidate: 3600 },
        ).catch(() => []),
      ),
    );
    // Deduplicate by id
    const seen = new Set<string>();
    for (const batch of batches) {
      for (const p of batch) {
        if (!seen.has(p.id)) { seen.add(p.id); products.push(p); }
      }
    }
    products = products.slice(0, 24);
  } catch {
    // WooCommerce unavailable — show empty state gracefully
  }

  const name    = isAr ? campaign.nameAr    : campaign.nameFr;
  const tagline = isAr ? campaign.taglineAr : campaign.taglineFr;
  const desc    = isAr ? campaign.descAr    : campaign.descFr;
  const badge   = isAr ? campaign.discountBadgeAr : campaign.discountBadgeFr;
  const hashtags = buildHashtags(isAr ? 'ar' : 'fr', undefined, 'default');

  const breadcrumbItems = [
    { label: isAr ? 'الرئيسية' : 'Accueil', href: `/${locale}` },
    { label: isAr ? 'المجموعات' : 'Collections', href: `/${locale}/collection` },
    { label: name },
  ];

  // JSON-LD: ItemList for campaign products
  const listSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    description: desc,
    url: `${SITE_URL}/${locale}/collection/${slug}`,
    numberOfItems: products.length,
    itemListElement: products.slice(0, 12).map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `${SITE_URL}/${locale}/product/${p.slug}`,
      name: isAr ? p.name.ar : p.name.fr,
    })),
  };

  return (
    <>
      <JsonLd id="schema-collection" schema={listSchema} />

      <div className="bg-white min-h-screen">
        {/* ── Hero banner ── */}
        <div
          className="w-full py-10 sm:py-14 lg:py-20 relative overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${campaign.color}18 0%, ${campaign.colorSecondary}10 100%)`,
          }}
        >
          {/* Decorative accent */}
          <div
            className="absolute inset-0 pointer-events-none"
            aria-hidden="true"
            style={{
              background: `radial-gradient(ellipse at 50% 0%, ${campaign.color}25, transparent 70%)`,
            }}
          />

          <div className="container-remo relative" dir={isAr ? 'rtl' : 'ltr'}>
            <Breadcrumb items={breadcrumbItems} isRTL={isAr} className="mb-6" />

            {/* Campaign identity */}
            <div className="flex flex-col items-center text-center gap-5 max-w-[720px] mx-auto">
              <span className="text-[56px] sm:text-[72px]" aria-hidden="true">
                {campaign.emoji}
              </span>

              <div className="flex flex-wrap items-center justify-center gap-3">
                {badge && (
                  <span
                    className="px-3 py-1.5 rounded-full text-[13px] font-black text-white"
                    style={{ background: campaign.color }}
                  >
                    {badge}
                  </span>
                )}
                <span
                  className="px-3 py-1.5 rounded-full text-[12px] font-bold border"
                  style={{ color: campaign.color, borderColor: campaign.color + '60', background: campaign.color + '12' }}
                >
                  <Zap size={11} className="inline -mt-0.5 mr-1" />
                  {isAr ? 'عرض محدود' : 'Offre limitée'}
                </span>
              </div>

              <h1
                className="text-[32px] sm:text-[42px] lg:text-[52px] font-black leading-[1.1] tracking-[-0.02em]"
                style={{ color: campaign.color }}
              >
                {name}
              </h1>

              <p className="text-[17px] sm:text-[19px] text-[var(--color-text-secondary)] leading-relaxed max-w-[600px]">
                {tagline}
              </p>

              <p className="text-[14px] text-[var(--color-text-subtle)] max-w-[560px]">
                {desc}
              </p>

              {/* Trust pills */}
              <div className="flex flex-wrap justify-center gap-2 mt-1">
                {[
                  isAr ? '🚚 توصيل سريع' : '🚚 Livraison rapide',
                  isAr ? '💳 الدفع عند الاستلام' : '💳 Paiement à la livraison',
                  isAr
                    ? `↩️ إرجاع مجاني ${withinDaysAr(RETURN_WINDOW_DAYS)}`
                    : `↩️ Retour gratuit ${RETURN_WINDOW_DAYS}j`,
                ].map(t => (
                  <span
                    key={t}
                    className="px-3 py-1 rounded-full text-[12px] font-semibold bg-white border border-[var(--color-surface-border)] text-[var(--color-text-secondary)]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Products ── */}
        <div className="container-remo py-10 sm:py-14" dir={isAr ? 'rtl' : 'ltr'}>
          {products.length > 0 ? (
            <>
              <SectionHeader
                title={isAr ? `منتجات ${name}` : `Produits ${name}`}
                subtitle={isAr
                  ? `${products.length} منتجاً — متجدّد باستمرار`
                  : `${products.length} produits — mis à jour régulièrement`}
              />
              <ProductRail products={toCardProducts(products)} />
            </>
          ) : (
            /* Empty state */
            <div className="flex flex-col items-center gap-4 py-16 text-center">
              <ShoppingBag size={40} className="text-[var(--color-text-subtle)] opacity-40" />
              <p className="text-[16px] font-semibold text-[var(--color-text-secondary)]">
                {isAr ? 'قريباً — نعمل على تجميع أفضل العروض' : 'Bientôt disponible — nous préparons les meilleures offres'}
              </p>
              <a
                href={`/${locale}/deals`}
                className="px-5 py-2.5 rounded-full text-[14px] font-bold text-white"
                style={{ background: campaign.color }}
              >
                {isAr ? 'تصفّح جميع العروض' : 'Voir toutes les offres'}
              </a>
            </div>
          )}

          {/* Social sharing section */}
          <div
            className="mt-14 rounded-[var(--radius-xl)] border border-[var(--color-surface-border)] p-6 sm:p-8 text-center"
            style={{ background: `${campaign.color}08` }}
            dir={isAr ? 'rtl' : 'ltr'}
          >
            <Tag size={20} className="mx-auto mb-3 opacity-50" style={{ color: campaign.color }} />
            <h2 className="text-[16px] font-bold text-[var(--color-text-primary)] mb-1">
              {isAr ? 'شاركوا هذه العروض' : 'Partagez ces offres'}
            </h2>
            <p className="text-[13px] text-[var(--color-text-subtle)] mb-4">
              {hashtags}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {campaign.hashtags.slice(0, 4).map(h => (
                <span
                  key={h}
                  className="px-3 py-1 rounded-full text-[12px] font-semibold border"
                  style={{ color: campaign.color, borderColor: campaign.color + '50', background: campaign.color + '10' }}
                >
                  {h}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
