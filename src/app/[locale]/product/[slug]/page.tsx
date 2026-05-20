import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { cn } from '@/lib/utils';
import {
  getProduct,
  getRelatedProducts,
} from '@/lib/woocommerce.server';
import ProductGallery from '@/components/product/ProductGallery';
import ProductInfo    from '@/components/product/ProductInfo';
import ProductTabs    from '@/components/product/ProductTabs';
import Breadcrumb     from '@/components/ui/Breadcrumb';
import { SectionHeader, ProductRail } from '@/components/home';
import JsonLd from '@/components/seo/JsonLd';
import {
  buildProductSchema,
  buildBreadcrumbSchema,
  SITE_URL,
} from '@/lib/seo/schemas';

// ISR: revalidate via fetch options in woocommerce.server.ts
export const dynamic = 'force-dynamic';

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
  const image = product.images[0]?.url;

  return {
    title:       `${name} — Remo.ma`,
    description: desc.replace(/<[^>]+>/g, '').slice(0, 160),
    openGraph: {
      title:       name,
      description: desc.replace(/<[^>]+>/g, '').slice(0, 160),
      images:      image ? [{ url: image, width: 800, height: 800, alt: name }] : [],
      type:        'website',
    },
    alternates: {
      canonical: `/${locale}/product/${slug}`,
      languages: { fr: `/fr/product/${slug}`, ar: `/ar/product/${slug}` },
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

  const [product, related] = await Promise.all([
    getProduct(slug),
    getProduct(slug).then(p => p ? getRelatedProducts(p.id, 8) : []),
  ]);
  if (!product) notFound();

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
      <JsonLd id="schema-breadcrumb" schema={breadcrumbJsonLd} />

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
            </div>
          </div>

          {/* ── Divider ── */}
          <div className="border-t border-[var(--color-surface-border)] mt-12 sm:mt-16 mb-10 sm:mb-12" />

          {/* ── Product tabs (description + specs) ── */}
          <div className="max-w-[760px]">
            <ProductTabs product={product} isRTL={isAr} />
          </div>

        </div>
      </div>

      {/* ── Related products ── */}
      {related.length > 0 && (
        <section className="py-10 sm:py-14 bg-[var(--color-surface-muted)]">
          <div className="container-remo">
            <SectionHeader
              title={isAr ? 'قد يعجبك أيضاً' : 'Vous aimerez aussi'}
              href={
                product.category
                  ? `/${locale}/category/${product.category.slug}`
                  : `/${locale}`
              }
              isRTL={isAr}
            />
          </div>
          <ProductRail products={related} />
        </section>
      )}
    </>
  );
}
