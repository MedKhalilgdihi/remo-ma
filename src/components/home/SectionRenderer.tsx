/**
 * SectionRenderer -- Renders any HomepageSection from config.
 */
// One import per file — NOT the '@/components/home' barrel: importing the
// barrel put every client component it re-exports (CategorySpotlight with
// framer-motion, FeaturedGrid, TabbedProductSection, SocialProofSection,
// ReviewsSection…) in the home page's JavaScript, rendered or not.
import HeroSection       from './HeroSection';
import TrustPillars      from './TrustPillars';
import FlashDeals        from './FlashDeals';
import ProductSection    from './ProductSection';
import PromoBanners      from './PromoBanners';
import EcosystemBanner   from './EcosystemBanner';
import DarkInterstitial  from './DarkInterstitial';
import CuratedCollection from './CuratedCollection';
import CommerceUniverses from './CommerceUniverses';
import SplitStoryModule  from './SplitStoryModule';
import RankedProductGrid from './RankedProductGrid';
import SpotlightSection  from './SpotlightSection';
import BrandStatement    from './BrandStatement';
import EditorialBreak    from './EditorialBreak';
import CollectionStory   from './CollectionStory';
import FAQSection        from './FAQSection';
import SubcategoriesStrip        from '@/components/home/SubcategoriesStrip';
import SubcategoryColorCards      from '@/components/home/SubcategoryColorCards';
import type { HomepageSection } from '@/config/homepage.config';
import type { HomepageData }    from '@/lib/homepage.server';
import type { Product }         from '@/types';
import dynamic from 'next/dynamic';
import LiveOrdersFeedWrapper from './LiveOrdersFeedWrapper';
import BrandsRail            from './BrandsRail';
import ProductGridSection    from './ProductGridSection';
import BrandBanners          from './BrandBanners';
import PriceBlock            from './PriceBlock';
import WideBanner            from './WideBanner';
import OfferBox              from '@/components/offers/OfferBox';
import { withProducts, catalogSize } from '@/lib/catalog/phone-brands';
import { bannerCategories } from '@/lib/homepage/banner-categories';

/** Products shown by a grid section (more are fetched to survive de-duplication). */
const GRID_DISPLAY_LIMIT = 8;

const SocialProofSection = dynamic(
  () => import('@/components/home/SocialProofSection')
);

const ReviewsSection = dynamic(
  () => import('@/components/home/ReviewsSection')
);

// Deferred hydration for below-fold heavy components
import ViewportReveal from '@/components/ui/ViewportReveal';

interface SectionRendererProps {
  section:        HomepageSection;
  data:           HomepageData;
  locale:         string;
  trendingIds:    string[];
  viewerCountMap?: Record<string, number>;
}

function firstWithImage(products: Product[]): Product | null {
  return products.find((p) => !!p.images[0]?.url) ?? null;
}

function withImages(products: Product[], n: number): Product[] {
  return products.filter((p) => !!p.images[0]?.url).slice(0, n);
}

// Every target below is an existing route (the old /meilleures-ventes,
// /nouveautes and /promotions pages never existed → 404).
function defaultHref(source: string): string {
  if (source === 'best-sellers')      return '/category/protection?sort=bestsellers';
  if (source === 'new-arrivals')       return '/category/protection?sort=newest';
  if (source === 'on-sale')            return '/deals';
  if (source.startsWith('category:'))  return '/category/' + source.slice('category:'.length);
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

  if (section.type === 'hero') {
    // Real data only: products claimed for the hero (see homepage.config),
    // the sub-categories of the hero's category that hold products (chips),
    // and the catalogue size from the category counts.
    const heroParent = section.source?.startsWith('category:')
      ? section.source.slice('category:'.length)
      : undefined;
    return (
      <HeroSection
        locale={locale}
        products={section.source ? (data.productsMap[section.source] ?? []) : []}
        phoneCategories={withProducts(heroParent ? (data.subcategoriesMap?.[heroParent] ?? []) : [])}
        departments={data.categories}
        productsBySlug={data.showcaseProducts ?? {}}
        catalogSize={catalogSize(data.catalogProducts ?? 0)}
        maxDiscountPct={data.maxDiscountPct ?? 0}
      />
    );
  }

  if (section.type === 'brand-banners') {
    return (
      <BrandBanners
        locale={locale}
        categories={bannerCategories(section, data)}
        productsBySlug={data.showcaseProducts ?? {}}
      />
    );
  }

  if (section.type === 'wide-banner') {
    return (
      <WideBanner
        locale={locale}
        variant={section.variant}
        phoneCategories={section.categorySlug ? (data.subcategoriesMap?.[section.categorySlug] ?? []) : []}
        devices={data.topDevices ?? []}
      />
    );
  }

  if (section.type === 'price-block') {
    const isAr = locale === 'ar';
    return (
      <PriceBlock
        locale={locale}
        title={isAr ? section.titleAr : section.titleFr}
        sub={isAr ? (section.subAr ?? section.subFr) : (section.subFr ?? section.subAr)}
        products={data.productsMap[section.source] ?? []}
        href={section.href ? `/${locale}${section.href}` : undefined}
      />
    );
  }

  if (section.type === 'offer')        return <OfferBox locale={locale} variant="home" />;
  if (section.type === 'trust-bar')    return <TrustPillars locale={locale} />;
  if (section.type === 'social-proof') return (
    <ViewportReveal placeholderHeight="520px" rootMargin="400px">
      <SocialProofSection />
    </ViewportReveal>
  );
  if (section.type === 'stats')        return <DarkInterstitial locale={locale} />;

  if (section.type === 'brands') {
    return <BrandsRail locale={locale} />;
  }

  if (section.type === 'categories') {
    if (!data.categories.length) return null;
    return (
      <CommerceUniverses
        locale={locale}
        id={section.id}
        categories={data.categories.slice(0, section.limit)}
        productsBySlug={data.showcaseProducts ?? {}}
      />
    );
  }

  if (section.type === 'banners') {
    if (!data.categories.length) return null;
    return <PromoBanners locale={locale} categories={data.categories} />;
  }

  if (section.type === 'flash-deals') {
    const products = (data.productsMap['on-sale'] ?? []).slice(0, GRID_DISPLAY_LIMIT);
    if (!products.length) return null;
    return <FlashDeals products={products} locale={locale} />;
  }

  if (section.type === 'product-grid') {
    const products = data.productsMap[section.source] ?? [];
    if (!products.length) return null;
    const href = '/' + locale + (section.href ?? defaultHref(section.source));

    if (section.layoutVariant === 'grid') {
      const isAr = locale === 'ar';
      return (
        <ProductGridSection
          locale={locale}
          title={isAr ? section.titleAr : section.titleFr}
          sub={isAr ? (section.subAr ?? section.subFr) : (section.subFr ?? section.subAr)}
          products={products}
          href={href}
          linkLabel={isAr ? section.linkAr : section.linkFr}
          limit={GRID_DISPLAY_LIMIT}
          alwaysShowDiscount={section.alwaysShowDiscount}
        />
      );
    }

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
    // Fallback chain: configured source -> best-sellers -> new-arrivals
    // Guarantees the editorial section never renders empty.
    // best-sellers is always pre-fetched (registered by the ranked grid section),
    // so the fallback costs zero extra API calls.
    const primary   = data.productsMap[section.source] ?? [];
    const fallback1 = data.productsMap['best-sellers'] ?? [];
    const fallback2 = data.productsMap['new-arrivals'] ?? [];
    const resolved  = primary.length > 0 ? primary : fallback1.length > 0 ? fallback1 : fallback2;
    const product   = firstWithImage(resolved);
    if (!product) return null;
    if (process.env.NODE_ENV === 'development' && primary.length === 0) {
      console.info('[SectionRenderer] featured-product: source empty — using fallback');
    }

    const nameFr = (product.name.fr || '').slice(0, 60);
    const nameAr = (product.name.ar || '').slice(0, 60);

    return (
      <SplitStoryModule
        locale={locale}
        titleFr={section.titleFr ?? 'Notre selection du moment'}
        titleAr={section.titleAr ?? 'اختيارنا للحظة الراهنة'}
        subFr={nameFr + (nameFr.length === 60 ? '...' : '') + ' - Le meilleur rapport qualite-prix.'}
        subAr={nameAr + (nameAr.length === 60 ? '...' : '') + ' - افضل قيمة في السوق المغربي.'}
        tagFr={section.tagFr ?? 'Coup de coeur Remo'}
        tagAr={section.tagAr ?? 'اختيار ريمو'}
        product={product}
        accentColor={section.accentColor ?? 'var(--color-primary)'}
      />
    );
  }

  if (section.type === 'curated-collection') {
    const products = (data.productsMap[section.source] ?? [])
      .filter((p: Product) => !!p.images[0]?.url)
      .slice(0, 3);
    if (products.length < 3) return null;
    const href = '/' + locale + (section.href ?? defaultHref(section.source));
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
    return (
      <ViewportReveal placeholderHeight="480px" rootMargin="400px">
        <ReviewsSection locale={locale} />
      </ViewportReveal>
    );
  }

  if (section.type === 'ecosystem') {
    const products = withImages(data.productsMap[section.source] ?? [], 4);
    if (products.length < 2) return null;
    const href = '/' + locale + (section.href ?? defaultHref(section.source));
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
        accentColor={section.accentColor ?? 'var(--color-primary)'}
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

  if (section.type === 'subcategory-cards') {
    return (
      <SubcategoryColorCards
        locale={locale}
        titleFr={section.titleFr}
        titleAr={section.titleAr}
        subFr={section.subFr}
        subAr={section.subAr}
        cards={section.cards}
      />
    );
  }

  if (section.type === 'subcategories-strip') {
    const subcategories = data.subcategoriesMap?.[section.categorySlug] ?? [];
    if (!subcategories.length) return null;
    return (
      <SubcategoriesStrip
        locale={locale}
        titleFr={section.titleFr}
        titleAr={section.titleAr}
        subFr={section.subFr}
        subAr={section.subAr}
        subcategories={subcategories}
        productsBySlug={data.showcaseProducts ?? {}}
        href={`/${locale}/category/${section.categorySlug}`}
        id={section.id}
      />
    );
  }

  if (section.type === 'faq') {
    return <FAQSection locale={locale} id="faq" />;
  }

  return null;
}
