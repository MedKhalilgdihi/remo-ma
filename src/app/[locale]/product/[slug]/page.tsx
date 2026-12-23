import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  getRelatedProducts,
  getProductReviews,
  getProductsByCategory,
  getCategories,
  searchProducts,
} from '@/lib/woocommerce.server';
import ProductGallery from '@/components/product/ProductGallery';
import ProductInfo    from '@/components/product/ProductInfo';
import ProductTabs    from '@/components/product/ProductTabs';
import Breadcrumb     from '@/components/ui/Breadcrumb';
import ProductGridSection from '@/components/home/ProductGridSection';
import JsonLd from '@/components/seo/JsonLd';
import type { Category, Product } from '@/types';
import ImageJsonLd from '@/components/seo/ImageJsonLd';
import { getAllGuides, getGuidesByCategory } from '@/lib/eeat/guides';
import { GuideCard }    from '@/components/eeat';
import ProductReviews   from '@/components/reviews/ProductReviews';
import { buildReviewSchema, summarizeReviews } from '@/lib/reviews/reviews';
import { reviewsAreOpen } from '@/lib/reviews/wordpress.server';
import type { ProductReview } from '@/lib/reviews/types';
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
import { isAccessoryProduct } from '@/lib/geo/devices';
import { getProductCatalogLinks } from '@/lib/linking';
import { extractModels, namesModel, type DeviceModel } from '@/lib/catalog/models';
import { loadProduct } from '@/lib/catalog/page-data.server';
import { getDeviceIndex } from '@/lib/catalog/device-index.server';
import { isIndexableDevice } from '@/lib/catalog/device-index';
import {
  DELIVERY_DAYS_TYPICAL,
  RETURN_WINDOW_DAYS,
  daysFr,
  withinDaysAr,
} from '@/lib/geo/facts';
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
  const product = await loadProduct(slug);

  if (!product) {
    return { title: isAr ? 'المنتج غير موجود' : 'Produit introuvable' };
  }

  const name  = isAr ? product.name.ar  : product.name.fr;

  const loc       = isAr ? 'ar' : 'fr';
  const socialMeta = buildProductSocialMeta(product, loc);
  const twitterMeta = buildTwitterCardMeta(product, loc);

  // Meta description from real facts (price, delivery, payment, returns —
  // lib/geo/facts.ts) instead of the first 160 characters of the supplier
  // text: clearer in Google results and consistent across 600+ products.
  const price   = Number.isInteger(product.price) ? String(product.price) : product.price.toFixed(2);
  const t       = DELIVERY_DAYS_TYPICAL;
  const inStock = product.status !== 'out_of_stock' && product.stock > 0;
  const shortName = name.length > 70 ? `${name.slice(0, 69).trimEnd()}…` : name;
  const cleanDesc = isAr
    ? `${shortName} بسعر ${price} درهم${inStock ? '' : ' (غير متوفر حالياً)'}. توصيل لكل المدن المغربية خلال ${t.min} إلى ${t.max} أيام، الدفع عند الاستلام، وإرجاع مجاني ${withinDaysAr(RETURN_WINDOW_DAYS)}.`
    : `${shortName} à ${price} DH${inStock ? '' : ' (bientôt de retour)'}. Livraison partout au Maroc en ${t.min} à ${t.max} jours, paiement à la livraison, retour gratuit sous ${daysFr(RETURN_WINDOW_DAYS)}.`;

  return {
    // The root layout template already appends " | Remo.ma"
    title:       `${name} — ${price} DH`,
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
      title:       `${name} — ${price} DH`,
      description: cleanDesc,
      images:      socialMeta.images,
      type:        'website',
      siteName:    'Remo.ma',
      locale:      isAr ? 'ar_MA' : 'fr_MA',
    },
    twitter: twitterMeta,
    alternates: {
      canonical: `https://remo.ma/${locale}/product/${slug}`,
      languages: { fr: `/fr/product/${slug}`, ar: `/ar/product/${slug}`, 'x-default': `/fr/product/${slug}` },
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

// ── Similar products ───────────────────────────────────────────────────────────
// WooCommerce "related_ids" are drawn from the whole parent category, which
// showed Huawei or Moto cases under an iPhone case. Priority instead:
//   1. other products naming the SAME phone model ("iPhone 16e")
//   2. the same series from the catalogue search ("Redmi Note 13 Pro" next
//      to "Redmi Note 13")
//   3. the product's own category, best sellers first
//   4. WooCommerce related products (last resort)
// Products for one model now link to each other — internal linking that
// matches how people search ("coque redmi note 13").

const SIMILAR_LIMIT = 8;

async function getSimilarProducts(
  product: Product,
  model: DeviceModel | undefined,
): Promise<{ products: Product[]; sameModel: number }> {
  const picked: Product[] = [];
  const add = (list: Product[]) => {
    for (const p of list) {
      if (picked.length >= SIMILAR_LIMIT) return;
      if (p.id === product.id || p.status === 'out_of_stock' || !p.images[0]?.url) continue;
      if (!picked.some(x => x.id === p.id)) picked.push(p);
    }
  };

  let sameModel = 0;
  if (model) {
    const found = await searchProducts(model.query, { per_page: 24 }).catch(() => [] as Product[]);
    const exact = found.filter(p => namesModel(p.name.fr, model));
    add(exact);
    sameModel = picked.length;
    add(found);
  }

  if (picked.length < SIMILAR_LIMIT && product.categoryId) {
    add(await getProductsByCategory(product.categoryId, { per_page: 16, orderby: 'popularity', order: 'desc' })
      .catch(() => [] as Product[]));
  }

  if (picked.length < 4) {
    add(await getRelatedProducts(product.id, SIMILAR_LIMIT).catch(() => [] as Product[]));
  }

  return { products: picked, sameModel };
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
  const product = await loadProduct(slug);
  if (!product) notFound();

  // Phone models named in the title ("iPhone 15 Plus et 14 Plus") —
  // drive "similar products" and the structured-data device fit
  const titleModels = extractModels(product.name.fr);
  const titleModel  = titleModels[0];

  const [similarResult, reviews, categories, deviceIndex, reviewsOpen] = await Promise.all([
    getSimilarProducts(product, titleModel),
    // reviewCount = verified reviews (product meta): no request for the products without any
    product.reviewCount ? getProductReviews(product.id) : Promise.resolve([] as ProductReview[]),
    getCategories({ per_page: 100 }, { revalidate: 3600 }).catch(() => [] as Category[]),
    getDeviceIndex(),
    reviewsAreOpen(),
  ]);
  const similar = similarResult.products;
  const reviewSummary = summarizeReviews(reviews);
  // Title "Autres coques et pochettes pour iPhone 16e" only when that is what we show
  const similarModel = titleModel && similarResult.sameModel >= 2 ? titleModel : undefined;

  // AI Retrieval Layer — server-side, zero client cost
  const answerSurface = buildProductAnswerSurface(product, locale);

  // Internal links — real categories only (own, same brand, parent, delivery)
  const internalLinks = getProductCatalogLinks(product, categories);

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

  // Device fit — only the models an accessory's title explicitly names
  // (precision-first; brand-level inference was removed as unreliable)
  const namedDevices = isAccessoryProduct(product.name.fr, product.category?.slug)
    ? titleModels.slice(0, 4)
    : [];
  // Each named model links to its page (/compatibilite/…) when that page is indexed
  const devicePageUrl = (model: DeviceModel): string | undefined =>
    isIndexableDevice(deviceIndex.byKey.get(model.key))
      ? `/${locale}/compatibilite/${model.key}`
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
    // Brand of the accessory itself (attribute « Marque »): Google lists it as recommended
    brand: product.manufacturer ?? product.brand,
    price: product.price,
    originalPrice: product.originalPrice,
    availability: product.status === 'out_of_stock' ? 'OutOfStock' : 'InStock',
    url: productUrl,
    category: product.category
      ? (isAr ? product.category.name.ar : product.category.name.fr)
      : undefined,
    // → isAccessoryOrSparePartFor (schema.org) — explicit title match only
    compatibleDevices: namedDevices.length
      ? namedDevices.map(d => {
          const path = devicePageUrl(d);
          return { name: d.label, brand: d.brand, ...(path ? { url: `${SITE_URL}${path}` } : {}) };
        })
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
      {/* Rating and reviews: exactly the ones shown in the reviews section */}
      <JsonLd id="schema-product"    schema={{ ...productJsonLd, ...buildReviewSchema(reviews, reviewSummary) }} />
      <JsonLd id="schema-itempage"   schema={itemPageJsonLd} />
      <JsonLd id="schema-breadcrumb" schema={breadcrumbJsonLd} />
      <JsonLd id="schema-faq"        schema={answerSurface.jsonLd} />
      <ImageJsonLd
        schemas={buildProductImageSchemas(product, isAr ? 'ar' : 'fr')}
        pageUrl={productUrl}
      />

      {/* ── Main product section ──────────────────────────────────────── */}
      <div className="bg-white">
        <div className="container-remo pb-12 pt-4 sm:pb-16 sm:pt-6">

          {/* Breadcrumb */}
          <Breadcrumb
            items={breadcrumbItems}
            isRTL={isAr}
            className="mb-5 sm:mb-7"
          />

          {/*
            Mobile  — gallery, then the buy panel.
            Desktop — gallery (sticky) + buy panel. The page `dir` mirrors the
            columns in Arabic; no col-start / nested-scroll tricks any more.
          */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12 xl:gap-16">
            {/* Gallery — sticky while the buy panel scrolls */}
            <div className="lg:sticky lg:top-[88px] lg:self-start">
              <ProductGallery
                images={product.images}
                productName={name}
                price={product.price}
                originalPrice={product.originalPrice}
                isRTL={isAr}
              />
            </div>

            {/* Buy panel */}
            <div className="min-w-0">
              <ProductInfo
                product={product}
                locale={locale}
                isRTL={isAr}
                productUrl={productUrl}
                compatibleModels={namedDevices.map(d => ({ label: d.label, href: devicePageUrl(d) }))}
              />

              {/* Related buying guides */}
              {relatedGuides.length > 0 && (
                <div className="mt-6 space-y-2">
                  <p className="text-[13px] font-semibold text-[var(--color-text-primary)]">
                    {isAr ? 'أدلة الشراء ذات الصلة' : "Guides d'achat associés"}
                  </p>
                  {relatedGuides.map(g => (
                    <GuideCard key={g.slug} guide={g} locale={locale} compact />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── Description, specs, FAQ ── */}
          <section
            id="product-details"
            aria-label={isAr ? 'تفاصيل المنتج' : 'Détails du produit'}
            className="mt-12 scroll-mt-24 border-t border-[var(--color-surface-border)] pt-8 sm:mt-16 sm:pt-10"
          >
            <div className="max-w-[820px]">
              <ProductTabs
                product={product}
                isRTL={isAr}
                answerNodes={answerSurface.nodes}
              />
            </div>

            {/* Internal links — the product's real categories + delivery */}
            {internalLinks.length > 0 && (
              <RelatedLinksBar
                links={internalLinks}
                locale={locale}
                isRTL={isAr}
                className="mt-8 max-w-[820px]"
                label={{ fr: 'Voir aussi', ar: 'تصفح أيضاً' }}
              />
            )}
          </section>

          {/* ── Reviews — delivered orders only ── */}
          {(reviewSummary || reviewsOpen) && (
            <ProductReviews reviews={reviews} summary={reviewSummary} productName={name} locale={locale} />
          )}
        </div>
      </div>

      {/* ── Similar products — same phone model first ── */}
      {similar.length >= 2 && (
        <ProductGridSection
          locale={locale}
          title={
            similarModel
              ? (isAr ? `منتجات أخرى لـ ${similarModel.label}` : `Autres coques et pochettes pour ${similarModel.label}`)
              : (isAr ? 'قد يعجبك أيضاً' : 'Vous aimerez aussi')
          }
          products={similar}
          href={
            // "Voir tout" → the category filtered on this phone model (a real
            // page with every product for it), not the internal search
            similarModel && product.category
              ? `/${locale}/category/${product.category.slug}?modele=${encodeURIComponent(similarModel.key)}`
              : similarModel
                ? `/${locale}/search?q=${encodeURIComponent(similarModel.query)}`
                : product.category ? `/${locale}/category/${product.category.slug}` : undefined
          }
          limit={8}
          bg="warm"
          className="border-t border-[var(--color-surface-border)]"
        />
      )}
    </>
  );
}
