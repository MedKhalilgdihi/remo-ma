/**
 * SectionRenderer -- Renders any HomepageSection from config.
 *
 * Server component: receives pre-fetched data from page.tsx,
 * switches on section.type, renders the correct component.
 */
import {
  HeroSection,
  TrustPillars,
  FlashDeals,
  ProductSection,
  PromoBanners,
  EcosystemBanner,
  DarkInterstitial,
  CuratedCollection,
  CommerceUniverses,
  SplitStoryModule,
  RankedProductGrid,
  SpotlightSection,
  BrandStatement,
  EditorialBreak,
  CollectionStory,
  FAQSection,
} from '@/components/home';
import type { HomepageSection } from '@/config/homepage.config';
import type { HomepageData }    from '@/lib/homepage.server';
import type { Product }         from '@/types';
import dynamic from 'next/dynamic';
import LiveOrdersFeedWrapper from './LiveOrdersFeedWrapper';

const SocialProofSection = dynamic(
  () => import('@/components/home/SocialProofSection'),
  { loading: () => <div className="section-remo bg-white" aria-hidden="true" />, ssr: true }
);

const ReviewsSection = dynamic(
  () => import('@/components/home/ReviewsSection'),
  { loading: () => <div className="bg-[var(--color-surface-warm)] py-16" aria-hidden="true" />, ssr: true }
);

interface SectionRendererProps {
  section:        HomepageSection;
  data:           HomepageData;
  locale:         string;
  trendingIds:    string[];
  viewerCountMap: Record<string, number>;
}

function firstWithImage(products: Product[]): Product | null {
  return products.find((p) => !!p.images[0]?.url) ?? null;
}

function withImages(products: Product[], n: number): Product[] {
  return products.filter((p) => !!p.images[0]?.url).slice(0, n);
}

function defaultHref(source: string): string {
  if (source === 'best-sellers')      return '/meilleures-ventes';
  if (source === 'new-arrivals')       return '/nouveautes';
  if (source === 'on-sale')            return '/promotions';
  if (source.startsWith('category:'))  return `/${source.slice('category:'.length)}`;
  return '/';
}

export default function SectionRenderer({
  section,
  data,
  locale,
  trendingIds,
  viewerCountMap,
}: SectionRendererProps) {

  if (section.enabled === false) return null;

  if (section.type === 'hero')         return <HeroSection />;
  if (section.type === 'trust-bar')    return <TrustPillars />;
  if (section.type === 'social-proof') return <SocialProofSection />;
  if (section.type === 'stats')        return <DarkInterstitial locale={locale} />;

  if (section.type === 'categories') {
    if (!data.categories.length) return null;
    return <CommerceUniverses locale={locale} categories={data.categories} />;
  }

  if (section.type === 'banners') {
    if (!data.categories.length) return null;
    return <PromoBanners locale={locale} categories={data.categories} />;
  }

  if (section.type === 'flash-deals') {
    const products = data.productsMap['on-sale'] ?? [];
    if (!products.length) return null;
    return <FlashDeals products={products} />;
  }

  if (section.type === 'product-grid') {
    const products = data.productsMap[section.source] ?? [];
    if (!products.length) return null;
    const href = `/${locale}${section.href ?? defaultHref(section.source)}`;

    if (section.layoutVariant === 'ranked-grid') {
      return (
        <RankedProductGrid
          locale={locale}
          titleFr={section.titleFr}
          titleAr={section.titleAr}
          products={products}
          href={href}
          accentColor={section.accentColor}
          trendingIds={trendingIds}
          viewerCountMap={viewerCountMap}
        />
      );
    }

    if (section.layoutVariant === 'spotlight') {
      return (
        <SpotlightSection
          locale={locale}
          titleFr={section.titleFr}
          titleAr={section.titleAr}
          products={products}
          href={href}
          accentColor={section.accentColor}
          trendingIds={trendingIds}
          viewerCountMap={viewerCountMap}
        />
      );
    }

    return (
      <ProductSection
        locale={locale}
        titleFr={section.titleFr}
        titleAr={section.titleAr}
        products={products}
        href={href}
        accentColor={section.accentColor}
        showRank={section.showRank}
        alwaysShowDiscount={section.alwaysShowDiscount}
        trendingIds={trendingIds}
        viewerCountMap={viewerCountMap}
      />
    );
  }

  if (section.type === 'featured-product') {
    const products = data.productsMap[section.source] ?? [];
    const product  = firstWithImage(products);
    if (!product) return null;

    const nameFr = (product.name.fr || '').slice(0, 60);
    const nameAr = (product.name.ar || '').slice(0, 60);

    return (
      <SplitStoryModule
        locale={locale}
        titleFr={section.titleFr ?? 'Notre selection du moment'}
        titleAr={section.titleAr ?? 'اختيارنا للحظة الراهنة'}
        subFr={`${nameFr}${nameFr.length === 60 ? '...' : ''} - Le meilleur rapport qualite-prix.`}
        subAr={`${nameAr}${nameAr.length === 60 ? '...' : ''} - افضل قيمة في السوق المغربي.`}
        tagFr={section.tagFr ?? 'Coup de coeur Remo'}
        tagAr={section.tagAr ?? 'اختيار ريمو'}
        product={product}
        accentColor={section.accentColor ?? '#E63946'}
      />
    );
  }

  if (section.type === 'curated-collection') {
    const products = (data.productsMap[section.source] ?? [])
      .filter((p: Product) => !!p.images[0]?.url)
      .slice(0, 3);
    if (products.length < 3) return null;
    const href = `/${locale}${section.href ?? defaultHref(section.source)}`;
    return (
      <CuratedCollection
        locale={locale}
        titleFr={section.titleFr}
        titleAr={section.titleAr}
        tagFr={section.tagFr}
        tagAr={section.tagAr}
        href={href}
        products={products}
      />
    );
  }

  if (section.type === 'live-orders') {
    return (
      <div className="bg-[var(--color-surface-warm)] py-4 border-y border-[var(--color-surface-border)]">
        <div className="mb-2 container-remo">
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--color-text-subtle)]">
            {locale === 'ar' ? 'طلبيات حديثة' : 'Commandes recentes'}
          </p>
        </div>
        <LiveOrdersFeedWrapper />
      </div>
    );
  }

  if (section.type === 'reviews') {
    return <ReviewsSection locale={locale} />;
  }

  if (section.type === 'ecosystem') {
    const products = withImages(data.productsMap[section.source] ?? [], 4);
    if (products.length < 2) return null;
    const href = `/${locale}${section.href ?? defaultHref(section.source)}`;
    return (
      <EcosystemBanner
        locale={locale}
        titleFr={section.titleFr}
        titleAr={section.titleAr}
        subFr={section.subFr}
        subAr={section.subAr}
        tagFr={section.tagFr ?? ''}
        tagAr={section.tagAr ?? ''}
        href={href}
        products={products}
        accentColor={section.accentColor ?? '#E63946'}
      />
    );
  }

  if (section.type === 'brand-statement') {
    return (
      <BrandStatement
        locale={locale}
        titleFr={section.titleFr}
        titleAr={section.titleAr}
        subFr={section.subFr}
        subAr={section.subAr}
        ctaFr={section.ctaFr}
        ctaAr={section.ctaAr}
        href={section.href}
        variant={section.variant}
      />
    );
  }

  if (section.type === 'editorial-break') {
    return (
      <EditorialBreak
        locale={locale}
        titleFr={section.titleFr}
        titleAr={section.titleAr}
        subFr={section.subFr}
        subAr={section.subAr}
        tagFr={section.tagFr}
        tagAr={section.tagAr}
        ctaFr={section.ctaFr}
        ctaAr={section.ctaAr}
        href={section.href}
        accentColor={section.accentColor}
        align={section.align}
      />
    );
  }

  if (section.type === 'collection-story') {
    return (
      <CollectionStory
        locale={locale}
        titleFr={section.titleFr}
        titleAr={section.titleAr}
        subFr={section.subFr}
        subAr={section.subAr}
        panels={section.panels}
      />
    );
  }

  if (section.type === 'faq') {
    return <FAQSection locale={locale} />;
  }

  return null;
}
