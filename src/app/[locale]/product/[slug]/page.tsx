import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { cn } from '@/lib/utils';
import {
  getProduct,
  getRelatedProducts,
  getProductReviews,
} from '@/lib/woocommerce.server';
import ProductGallery from '@/components/product/ProductGallery';
import ProductInfo    from '@/components/product/ProductInfo';
import ProductTabs    from '@/components/product/ProductTabs';
import Breadcrumb     from '@/components/ui/Breadcrumb';
import { SectionHeader, ProductRail } from '@/components/home';
import JsonLd from '@/components/seo/JsonLd';
import ImageJsonLd from '@/components/seo/ImageJsonLd';
import { getAllGuides, getGuidesByCategory } from '@/lib/eeat/guides';
import { GuideCard }    from '@/components/eeat';
import ReviewHighlight  from '@/components/smo/ReviewHighlight';
void getAllGuides;
import {
  buildProductSocialMeta,
  buildTwitterCardMeta,
  buildProductImageSchemas,
} from '@/lib/iseo';
import {
  buildProductSchema,
  buildBreadcrumbSchema,
  buildItemPageSchema,
  SITE_URL,
} from '@/lib/seo/schemas';
import {
  buildProductAnswerSurface,
} from '@/lib/retrieval';
import { detectNamedDevice, deviceBrandName, isAccessoryProduct } from '@/lib/geo/devices';
import FBTSection                from '@/components/product/FBTSection';
import { getProductInternalLinks } from '@/lib/linking';
import { RelatedLinksBar }       from '@/components/linking';
import { PRERENDER_CATALOG }     from '@/lib/build-flags';

// Rendered on each request: the [locale] layout reads the locale through
// next-intl from the request headers (no setRequestLocale), so this page
// cannot be generated statically on demand — that fails at runtime with
// "An error occurred in the Server Components render".
// WooCommerce responses stay cached by wcFetch (next.revalidate).
export const revalidate = 0;

/**
 * Product pages are not prerendered at build time unless PRERENDER_CATALOG=1
 * (see lib/build-flags.ts): building them all at once floods the WooCommerce
 * API.
 */
export async function generateStaticParams() {
  if (!PRERENDER_CATALOG) return [];
  try {
    const { cachedAllProductSlugs } = await import('@/lib/performance/cache');
    const slugs = await cachedAllProductSlugs();
    // Generate for both locales
    return slugs.flatMap((slug: string) => [
      { locale: 'fr', slug },
      { locale: 'ar', slug },
    ]);
  } catch {
    return []; // fallback: all pages rendered on-demand
  }
}

// ── Metadata ───────────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const isAr    = locale === 'ar';
  const product = await getProduct(slug);

  if (!product) {
    return { title: isAr ? 'المنتج غير موجود' : 'Produit introuvable' };
  }

  const name  = isAr ? product.name.ar  : product.name.fr;
  const desc  = isAr ? product.description.ar : product.description.fr;

  const loc       = isAr ? 'ar' : 'fr';
  const socialMeta = buildProductSocialMeta(product, loc);
  const twitterMeta = buildTwitterCardMeta(product, loc);
  const cleanDesc  = desc.replace(/<[^>]+>/g, '').slice(0, 160);

  return {
    title:       `${name} — ${product.price} MAD | Remo.ma`,
    description: cleanDesc,
    keywords:    [
      name,
      product.brand ?? '',
      product.category?.name.fr ?? '',
      'Maroc',
      'prix Maroc',
      `${name} prix`,
      `acheter ${name}`,
    ].filter(Boolean),
    openGraph: {
      title:       `${name} — ${product.price} MAD`,
      description: cleanDesc,
      images:      socialMeta.images,
      type:        'website',
      siteName:    'Remo.ma',
      locale:      isAr ? 'ar_MA' : 'fr_MA',
    },
    twitter: twitterMeta,
    alternates: {
      canonical: `https://remo.ma/${locale}/product/${slug}`,
      languages: { fr: `/fr/product/${slug}`, ar: `/ar/product/${slug}` },
      // Markdown twin for AI agents (src/app/md/[locale]/[type]/[file]/route.ts)
      types: { 'text/markdown': `https://remo.ma/md/${locale}/product/${slug}.md` },
    },
    other: {
      // Pinterest Rich Pin signals
      'product:price:amount':   String(product.price),
      'product:price:currency': 'MAD',
      'product:availability':   product.stock > 0 ? 'in stock' : 'out of stock',
      'product:condition':      'new',
      'product:retailer_item_id': product.sku,
    },
  };
}

// ── Page ───────────────────────────────────────────────────────────────────────

export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const isAr = locale === 'ar';

  // Fix: deduplicated — single fetch for product, then parallel related
  const product = await getProduct(slug);
  if (!product) notFound();

  const [related, reviews] = await Promise.all([
    getRelatedProducts(product.id, 8),
    getProductReviews(product.id, 3),
  ]);

  // AI Retrieval Layer — server-side, zero client cost
  const answerSurface = buildProductAnswerSurface(product, locale);

  
  // Phase 7 Internal Linking Engine — semantic contextual links
  const internalLinks = getProductInternalLinks(product, locale);

  // Related buying guides (matched by category)
  const relatedGuides = product.category
    ? getGuidesByCategory(product.category.slug).slice(0, 2)
    : [];

  const name = isAr ? product.name.ar : product.name.fr;

  const productUrl = `https://remo.ma/${locale}/product/${slug}`;

  const breadcrumbItems = [
    { label: isAr ? 'الرئيسية' : 'Accueil', href: `/${locale}` },
    ...(product.category
      ? [{
          label: isAr ? product.category.name.ar : product.category.name.fr,
          href:  `/${locale}/category/${product.category.slug}`,
        }]
      : []),
    { label: name },
  ];

  // Device fit — only when an accessory's title explicitly names the device
  // (precision-first; brand-level inference was removed as unreliable)
  const namedDevice = isAccessoryProduct(product.name.fr, product.category?.slug)
    ? detectNamedDevice(product.name.fr)
    : undefined;

  // ItemPage — ties the URL to the Product and exposes the REAL modification
  // date from WooCommerce (honest freshness signal for AI engines)
  const itemPageJsonLd = buildItemPageSchema({
    url:           productUrl,
    name,
    locale,
    datePublished: product.createdAt,
    dateModified:  product.updatedAt,
    imageUrl:      product.images[0]?.url,
  });

  // JSON-LD structured data
  const productJsonLd = buildProductSchema({
    name,
    description: isAr ? product.description.ar : product.description.fr,
    images: product.images.map(img => img.url),
    sku: product.sku,
    brand: product.brand,
    price: product.price,
    originalPrice: product.originalPrice,
    availability: product.status === 'out_of_stock' ? 'OutOfStock' : 'InStock',
    url: productUrl,
    rating: product.rating,
    reviewCount: product.reviewCount,
    category: product.category
      ? (isAr ? product.category.name.ar : product.category.name.fr)
      : undefined,
    // → isAccessoryOrSparePartFor (schema.org) — explicit title match only
    compatibleDevices: namedDevice
      ? [{ name: namedDevice.nameFr, brand: deviceBrandName(namedDevice) }]
      : undefined,
  });

  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: isAr ? 'الرئيسية' : 'Accueil', url: `${SITE_URL}/${locale}` },
    ...(product.category
      ? [{
          name: isAr ? product.category.name.ar : product.category.name.fr,
          url: `${SITE_URL}/${locale}/category/${product.category.slug}`,
        }]
      : []),
    { name },
  ]);

  return (
    <>
      <JsonLd id="schema-product"    schema={productJsonLd} />
      <JsonLd id="schema-itempage"   schema={itemPageJsonLd} />
      <JsonLd id="schema-breadcrumb" schema={breadcrumbJsonLd} />
      <JsonLd id="schema-faq"        schema={answerSurface.jsonLd} />
      <ImageJsonLd
        schemas={buildProductImageSchemas(product, isAr ? 'ar' : 'fr')}
        pageUrl={productUrl}
      />

      {/* ── Main product section ──────────────────────────────────────── */}
      <div className="bg-white min-h-screen">
        <div className="container-remo py-5 sm:py-8 lg:py-12">

          {/* Breadcrumb */}
          <Breadcrumb
            items={breadcrumbItems}
            isRTL={isAr}
            className="mb-6 sm:mb-8"
          />

          {/*
            Layout:
            Mobile  — stacked (gallery then info, full-width)
            Desktop — 55/45 grid; gallery left, info right (sticky)
            RTL     — reversed via grid-flow-dense + col-start
          */}
          <div
            className={cn(
              'grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-8 xl:gap-16',
              isAr && 'lg:grid-flow-dense',
            )}
            dir={isAr ? 'rtl' : 'ltr'}
          >
            {/* Gallery */}
            <div className={cn(isAr && 'lg:col-start-2')}>
              <ProductGallery
                images={product.images}
                productName={name}
                price={product.price}
                originalPrice={product.originalPrice}
                isRTL={isAr}
              />
            </div>

            {/* Buy panel — sticky on desktop */}
            <div
              className={cn(
                'lg:sticky lg:top-[88px] lg:self-start',
                'lg:max-h-[calc(100vh-104px)] lg:overflow-y-auto',
                // subtle scrollbar on desktop
                '[&::-webkit-scrollbar]:w-1',
                '[&::-webkit-scrollbar-thumb]:rounded-full',
                '[&::-webkit-scrollbar-thumb]:bg-[var(--color-surface-border)]',
                isAr && 'lg:col-start-1 lg:row-start-1',
              )}
            >
              <ProductInfo
                product={product}
                locale={locale}
                isRTL={isAr}
                productUrl={productUrl}
              />


              {/* Top review — social proof in buy panel */}
              {reviews.length > 0 && (
                <ReviewHighlight
                  review={reviews[0]}
                  locale={locale}
                  variant="compact"
                  className="mt-3"
                />
              )}
              {/* Related buying guides */}
              {relatedGuides.length > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="text-[11px] font-bold text-[var(--color-text-subtle)] uppercase tracking-wide">
                    {isAr ? 'أدلة الشراء ذات الصلة' : "Guides d'achat associés"}
                  </p>
                  {relatedGuides.map(g => (
                    <GuideCard key={g.slug} guide={g} locale={locale} compact />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── Divider ── */}
          <div className="border-t border-[var(--color-surface-border)] mt-12 sm:mt-16 mb-10 sm:mb-12" />

          {/* ── Product tabs (description + specs + FAQ) ── */}
          <div className="max-w-[760px]">
            {/* Compatibilité tab removed — inferred brand-level data reduces trust */}
            <ProductTabs
              product={product}
              isRTL={isAr}
              answerNodes={answerSurface.nodes}
            />
          </div>

          {/* ── Frequently Bought Together (Phase 3) ── */}
          <FBTSection
            productId={product.id}
            locale={locale}
            isRTL={isAr}
            className="mt-10 sm:mt-12 max-w-[760px]"
          />

          {/* Phase 7: Internal links */}
          {internalLinks.length > 0 && (
            <RelatedLinksBar
              links={internalLinks}
              locale={locale}
              isRTL={isAr}
              className="max-w-[760px] mt-8"
              label={{ fr: 'En savoir plus', ar: 'اقرأ أيضاً' }}
            />
          )}

          {/* Related products */}
          {related.length > 0 && (
            <div className="mt-12 sm:mt-16">
              <SectionHeader
                title={isAr ? 'قد يعجبك أيضاً' : 'Vous aimerez aussi'}
              />
              <ProductRail products={related} />
            </div>
          )}

        </div>
      </div>
    </>
  );
}
