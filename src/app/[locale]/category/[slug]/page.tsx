import { notFound }   from 'next/navigation';
import type { Metadata } from 'next';
import Image           from 'next/image';
import Link            from '@/components/ui/ShopLink';
import { cn }          from '@/lib/utils';
import {
  getCategories,
  getCategoryProductNames,
  getProducts,
  getProductsByCategory,
  getSubcategoriesByParent,
} from '@/lib/woocommerce.server';
import ModelFilter from '@/components/category/ModelFilter';
import { CategoryFaq, ModelLinks, SiblingCategories } from '@/components/category/CategoryLinks';
import { categoryDisplayName, phoneCategoryLabel } from '@/lib/catalog/phone-brands';
import { buildCategoryFaqs, buildCategoryFaqSchema, buildDepartmentFaqs, modelsOfBrand } from '@/lib/catalog/category-faq';
import { categoryAsk } from '@/lib/catalog/category-copy';
import { loadCategory } from '@/lib/catalog/page-data.server';
import {
  CATEGORY_PAGE_SIZE as PER_PAGE,
  categorySummary,
  getCategoryPriceRange,
} from '@/lib/catalog/category-summary.server';
import { getDeviceIndex } from '@/lib/catalog/device-index.server';
import { MIN_PRODUCTS_TO_INDEX, devicePath } from '@/lib/catalog/device-index';
import {
  MODEL_PARAM,
  activeModel,
  devicePagesOf,
  modelOptions,
  productIdsForModel,
} from '@/lib/catalog/model-filter';
import { getSiblingCategories } from '@/lib/linking';
import type { WCProductsQuery } from '@/types/woocommerce';
import type { Category }        from '@/types';
import CategoryFiltersClient from '@/components/category/CategoryFiltersClient';
import { toCardProducts } from '@/lib/product/card';
import OfferBox from '@/components/offers/OfferBox';
import { parseFilterParams, sortToWC } from '@/lib/filters';
import Breadcrumb   from '@/components/ui/Breadcrumb';
import JsonLd from '@/components/seo/JsonLd';
import {
  buildBreadcrumbSchema,
  buildItemListSchema,
  buildCollectionPageSchema,
  SITE_URL,
} from '@/lib/seo/schemas';
import { PRERENDER_CATALOG } from '@/lib/build-flags';
import { shareMetadata } from '@/lib/seo/share-metadata';

// Rendered on each request: the filters, the sort and the page number are in
// the query string. WooCommerce responses stay cached by wcFetch.
export const revalidate = 0;

/**
 * Category pages are not prerendered at build time unless PRERENDER_CATALOG=1
 * (lib/build-flags.ts): they call WooCommerce. They render on first visit (ISR).
 */
export async function generateStaticParams() {
  if (!PRERENDER_CATALOG) return [];
  try {
    const { cachedAllCategorySlugs } = await import('@/lib/performance/cache');
    const slugs = await cachedAllCategorySlugs();
    return slugs.flatMap((slug: string) => [
      { locale: 'fr', slug },
      { locale: 'ar', slug },
    ]);
  } catch {
    return [];
  }
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface PageProps {
  params:       Promise<{ locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/** Most links in "… par modèle"; /compatibilite lists every model. */
const MAX_MODEL_LINKS = 36;

// The per-category colour themes (dark red for Protection, purple for
// Tablettes…) were removed in Dec 2026: every category now uses the same
// light layout and the single brand colour (emerald), like the homepage.

// sortToWC is imported from @/lib/filters

// ─── Metadata ─────────────────────────────────────────────────────────────────

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const sp       = await searchParams;
  const isAr     = locale === 'ar';
  const category = await loadCategory(slug);

  if (!category) return { title: isAr ? 'الفئة غير موجودة' : 'Catégorie introuvable' };

  const name  = categoryDisplayName(slug, locale) ?? (isAr ? category.name.ar : category.name.fr);
  const range = await getCategoryPriceRange(category.id);

  // Each results page is its own canonical page (?page=3), so Google keeps
  // crawling the products listed beyond page 1. Sort and filter parameters
  // are dropped: they only reorder the same products.
  const rawPage = Array.isArray(sp.page) ? sp.page[0] : sp.page;
  const page    = Math.max(1, parseInt(rawPage || '1', 10) || 1);
  const suffix  = page > 1 ? `?page=${page}` : '';
  const pageFr  = page > 1 ? ` – Page ${page}` : '';
  const pageAr  = page > 1 ? ` – صفحة ${page}` : '';

  const title       = isAr ? `${name} في المغرب${pageAr}` : `${name} au Maroc${pageFr}`;
  const description = categorySummary(name, category.productCount, range, isAr);

  return {
    // The root layout template appends " | Remo.ma"
    title,
    description,
    // An empty category ("Aucun produit") is a thin page, and one with a
    // single product repeats the product page (the same mouse fills Gaming,
    // Souris Gamer, Souris and PC & Bureau): keep both out of Google until
    // the category grows. Same rule as the device pages, and the sitemap
    // leaves them out too (WC counts include sub-categories).
    ...(category.productCount !== undefined && category.productCount < MIN_PRODUCTS_TO_INDEX
      ? { robots: { index: false, follow: true } }
      : {}),
    alternates: {
      canonical: `https://remo.ma/${locale}/category/${slug}${suffix}`,
      languages: {
        fr:          `/fr/category/${slug}${suffix}`,
        ar:          `/ar/category/${slug}${suffix}`,
        'x-default': `/fr/category/${slug}${suffix}`,
      },
      // The same products in 4 KB for AI agents (lib/geo/category-markdown.server.ts)
      types: { 'text/markdown': `https://remo.ma/md/${locale}/category/${slug}.md${suffix}` },
    },
    ...shareMetadata({ locale, path: `/category/${slug}${suffix}`, title, description, image: 'own' }),
  };
}

// ─── Category Hero ────────────────────────────────────────────────────────────

// Light, same layout for every category (matches the homepage hero).
function CategoryHero({
  name,
  description,
  summary,
  imageUrl,
  isRTL,
  productCount,
  breadcrumb,
}: {
  name:          string;
  description?:  string;
  /** "En bref" sentence built from real facts (count, price range, delivery) */
  summary?:      string;
  imageUrl?:     string;
  isRTL:         boolean;
  productCount?: number;
  breadcrumb:    React.ReactNode;
}) {
  const cleanDesc = description
    ? description.replace(/<[^>]+>/g, '').trim().slice(0, 160)
    : null;

  return (
    <section
      dir={isRTL ? 'rtl' : 'ltr'}
      aria-labelledby="category-title"
      className="border-b border-[var(--color-surface-border)] bg-gradient-to-b from-[var(--color-surface-warm)] to-[var(--color-bg)]"
    >
      <div className="container-remo pb-8 pt-5 sm:pb-10 sm:pt-6">
        {breadcrumb}

        <div className="mt-5 flex items-center justify-between gap-6 sm:mt-7">
          <div className="min-w-0 max-w-[720px]">
            {productCount !== undefined && productCount > 0 && (
              <p className="mb-2 text-[13px] font-semibold text-[var(--color-primary)]">
                {isRTL ? `${productCount} منتج متوفر` : `${productCount} produits disponibles`}
              </p>
            )}
            <h1
              id="category-title"
              className="text-[clamp(1.75rem,4vw,2.6rem)] font-extrabold leading-[1.1] tracking-[-0.025em] text-[var(--color-text-primary)]"
            >
              {name}
            </h1>
            {summary && (
              <p
                data-speakable="summary"
                className="mt-3 max-w-[640px] text-[15px] leading-[1.65] text-[var(--color-text-secondary)]"
              >
                <strong className="font-semibold text-[var(--color-text-primary)]">{isRTL ? 'باختصار: ' : 'En bref : '}</strong>
                {summary}
              </p>
            )}
            {cleanDesc && (
              <p className="mt-2 max-w-[600px] text-[14px] leading-[1.6] text-[var(--color-text-muted)]">
                {cleanDesc}
              </p>
            )}
          </div>

          {/* Category image (when WooCommerce has one) — product-first, no overlay */}
          {imageUrl && (
            <div className="relative hidden h-[120px] w-[120px] flex-none overflow-hidden rounded-[20px] bg-[var(--color-surface-product)] sm:block">
              <Image
                src={imageUrl}
                alt={name}
                fill
                sizes="120px"
                className="object-contain p-3 mix-blend-multiply"
                priority
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ─── Subcategory pills ────────────────────────────────────────────────────────

function SubcategoryPills({
  subcategories,
  locale,
  isRTL,
  currentSlug,
}: {
  subcategories: Category[];
  locale:        string;
  isRTL:         boolean;
  currentSlug:   string;
}) {
  // Real data only: empty sub-categories are hidden, biggest first.
  const visible = subcategories
    .filter(sub => (sub.productCount ?? 0) > 0 || sub.slug === currentSlug)
    .sort((a, b) => (b.productCount ?? 0) - (a.productCount ?? 0));
  if (visible.length === 0) return null;

  return (
    <nav
      dir={isRTL ? 'rtl' : 'ltr'}
      aria-label={isRTL ? 'الأقسام الفرعية' : 'Sous-catégories'}
      className="border-b border-[var(--color-surface-border)] bg-white"
    >
      {/* One neutral style for every pill; only the active one takes the
          brand colour (the old pills each had their own colour). */}
      <ul className="container-remo scroll-hide flex gap-2 overflow-x-auto py-4 sm:flex-wrap sm:overflow-visible">
        {visible.map((sub) => {
          const name     = isRTL ? sub.name.ar : sub.name.fr;
          const isActive = sub.slug === currentSlug;
          const count    = sub.productCount ?? 0;

          return (
            <li key={sub.id} className="flex-none">
              <Link
                href={`/${locale}/category/${sub.slug}`}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border ps-4 pe-2',
                  'text-[13.5px] font-medium transition-colors duration-150',
                  isActive
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                    : 'border-[var(--color-surface-border)] bg-white text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]',
                )}
              >
                {name}
                {count > 0 && (
                  <span
                    className={cn(
                      'inline-flex h-6 min-w-[24px] items-center justify-center rounded-full px-1.5 text-[11.5px] font-semibold tabular-nums',
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)]',
                    )}
                  >
                    {count}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { locale, slug } = await params;
  const sp               = await searchParams;
  const isAr             = locale === 'ar';

  // Parse URL params using shared filter utilities
  const rawParams = Object.fromEntries(
    Object.entries(sp).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v ?? ''])
  );
  const filters = parseFilterParams(rawParams);
  const { sort, minPrice, maxPrice, onSale, tags } = filters;

  // Server-side pagination — page from URL, default to 1
  const currentPage = Math.max(1, parseInt(rawParams.page || '1', 10));

  // ── Step 1: resolve category (needed for id) ─────────────────────────────
  const category = await loadCategory(slug);
  if (!category) notFound();

  // "Pochette Xiaomi" → "Coques et pochettes Xiaomi, Redmi et Poco" (H1/title
  // in the words people search; slug and URL unchanged)
  const categoryName = categoryDisplayName(slug, locale) ?? (isAr ? category.name.ar : category.name.fr);
  const categoryDesc = category.description
    ? (isAr ? category.description.ar : category.description.fr)
    : undefined;

  // ── Step 2: subcategories + products in PARALLEL ──────────────────────────
  // Server-side pagination: fetch only PER_PAGE products per page.
  // Previous approach fetched 100 products and paginated client-side,
  // which meant every page load downloaded the entire category pool.
  const wcSort = sortToWC(sort);
  const wcQuery: WCProductsQuery = {
    per_page: PER_PAGE,
    page:     currentPage,
    status:   'publish',
    ...(minPrice && { min_price: String(minPrice) }),
    ...(maxPrice && { max_price: String(maxPrice) }),
    ...(onSale   && { on_sale: true }),
    ...(tags.length > 0 && { tag: tags[0] }),
    orderby: wcSort.orderby as WCProductsQuery['orderby'],
    order:   wcSort.order as 'asc' | 'desc',
  };

  const [subcategories, pageProducts, priceRange, allCategories, productNames, deviceIndex] = await Promise.all([
    getSubcategoriesByParent(category.id),
    getProductsByCategory(category.id, wcQuery),
    getCategoryPriceRange(category.id),
    getCategories({ per_page: 100 }, { revalidate: 3600 }).catch(() => [] as Category[]),
    getCategoryProductNames(category.id).catch(() => [] as { id: string; name: string }[]),
    getDeviceIndex(),
  ]);

  // ── Phone-model filter (?modele=redmi-note-13) ────────────────────────────
  // Models come from the product titles of the whole category; with a model
  // picked, the page lists every product for it (all pages of the category).
  const models   = modelOptions(productNames);
  const model    = activeModel(models, rawParams[MODEL_PARAM]);
  const modelIds = model ? productIdsForModel(productNames, model.key) : [];
  const modelPageIds = modelIds.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);
  const products = model
    ? (modelPageIds.length
        ? await getProducts({
            include:  modelPageIds.map(Number),
            per_page: PER_PAGE,
            orderby:  'include',
            status:   'publish',
          }).catch(() => pageProducts)
        : [])
    : pageProducts;

  // Links to the page of each model ("… par modèle"), on the category's
  // first page only: ?page= and ?modele= pages list products, not models.
  // Phone-brand categories name only their own brand's models: a misfiled
  // product (an iPad or HMD case in "Coques iPhone") is not an iPhone model.
  const phoneLabel  = phoneCategoryLabel(category, locale);
  const brandModels = phoneLabel.isPhoneBrand
    ? modelsOfBrand(models, phoneCategoryLabel(category, 'fr').brand)
    : models;
  const modelPages = !model && currentPage === 1
    ? devicePagesOf(brandModels, deviceIndex, MAX_MODEL_LINKS)
    : [];
  const oneBrand = new Set(modelPages.map(d => d.brand)).size === 1;

  // Parent (breadcrumb) and the other categories under it ("Voir aussi dans …")
  const parent   = category.parentId ? allCategories.find(c => c.id === category.parentId) : undefined;
  const siblings = getSiblingCategories(category, allCategories);

  // Numbered pages when the total is known (no filter applied): every page
  // is one click from page 1, so Google reaches every product quickly.
  const filtered   = Boolean(minPrice || maxPrice || onSale || tags.length > 0);
  const totalPages = model
    ? Math.max(1, Math.ceil(modelIds.length / PER_PAGE))
    : !filtered && category.productCount
      ? Math.max(1, Math.ceil(category.productCount / PER_PAGE))
      : undefined;

  // Product count shown above the grid: the real total when it is known
  // (it used to show "24 produits", the size of one page, for 129 products)
  const knownTotal = model
    ? modelIds.length
    : !filtered
      ? category.productCount
      : currentPage === 1 && products.length < PER_PAGE ? products.length : undefined;
  const hasNextPage = totalPages ? currentPage < totalPages : products.length === PER_PAGE;
  const hasPrevPage = currentPage > 1;

  // 1 2 … 7 8 [9] 10 11 … 27 28 — all pages when there are few
  const pageItems: (number | 'gap')[] = [];
  if (totalPages && totalPages > 1) {
    const shown = new Set<number>();
    for (let p = 1; p <= totalPages; p++) {
      if (totalPages <= 12 || p <= 2 || p > totalPages - 2 || Math.abs(p - currentPage) <= 2) shown.add(p);
    }
    let previous = 0;
    for (const p of [...shown].sort((a, b) => a - b)) {
      if (p - previous > 1) pageItems.push('gap');
      pageItems.push(p);
      previous = p;
    }
  }

  // Pagination keeps the active sort/filters (e.g. ?sort=bestsellers from
  // the homepage "Voir tout"); they used to be dropped on page 2.
  const pageHref = (page: number): string => {
    const qs = new URLSearchParams(
      Object.entries(rawParams).filter(([key, value]) => key !== 'page' && value !== ''),
    );
    if (page > 1) qs.set('page', String(page));
    const query = qs.toString();
    return `/${locale}/category/${slug}${query ? `?${query}` : ''}`;
  };

  // ── JSON-LD schemas ───────────────────────────────────────────────────────
  const categoryUrl = `${SITE_URL}/${locale}/category/${slug}`;

  const parentName = parent ? (isAr ? parent.name.ar : parent.name.fr) : undefined;

  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: isAr ? 'الرئيسية' : 'Accueil', url: `${SITE_URL}/${locale}` },
    ...(parent && parentName
      ? [{ name: parentName, url: `${SITE_URL}/${locale}/category/${parent.slug}` }]
      : []),
    { name: categoryName, url: categoryUrl },
  ]);

  const itemListJsonLd = buildItemListSchema(
    categoryName,
    categoryUrl,
    products.map((p) => ({
      name: isAr ? p.name.ar : p.name.fr,
      url: `${SITE_URL}/${locale}/product/${p.slug}`,
      image: p.images[0]?.url,
    })),
  );

  // Questions people ask a voice assistant or an AI engine ("Où acheter une
  // coque iPhone au Maroc ?", "Où acheter un chargeur au Maroc ?"), answered
  // from the catalogue, on the plain first page only (filtered or paged
  // variants would repeat the same block).
  const ask     = categoryAsk(slug, locale);
  const figures = { locale, name: categoryName, count: category.productCount ?? 0, range: priceRange };
  const faqs    = currentPage > 1 || model || filtered
    ? []
    : phoneLabel.isPhoneBrand
      ? buildCategoryFaqs({ ...figures, brand: phoneLabel.brand, models: brandModels })
      : ask ? buildDepartmentFaqs({ ...figures, ask }) : [];

  const collectionPageJsonLd = buildCollectionPageSchema({
    name: categoryName,
    description: categoryDesc,
    url: categoryUrl,
    imageUrl: category.imageUrl ?? undefined,
    locale,
  });

  return (
    <>
      <JsonLd id="schema-breadcrumb"      schema={breadcrumbJsonLd} />
      <JsonLd id="schema-itemlist"        schema={itemListJsonLd} />
      <JsonLd id="schema-collectionpage"  schema={collectionPageJsonLd} />
      {faqs.length > 0 && (
        <JsonLd id="schema-faq" schema={buildCategoryFaqSchema(categoryUrl, faqs)} />
      )}

      {/* 1. HERO — light, same for every category; breadcrumb inside */}
      <CategoryHero
        name={categoryName}
        description={categoryDesc}
        summary={categorySummary(categoryName, category.productCount, priceRange, isAr)}
        imageUrl={category.imageUrl || undefined}
        isRTL={isAr}
        productCount={category.productCount}
        breadcrumb={
          <Breadcrumb
            isRTL={isAr}
            items={[
              { label: isAr ? 'الرئيسية' : 'Accueil', href: `/${locale}` },
              ...(parent && parentName
                ? [{ label: parentName, href: `/${locale}/category/${parent.slug}` }]
                : []),
              { label: categoryName },
            ]}
          />
        }
      />

      {/* 2. SUBCATEGORY PILLS */}
      {subcategories.length > 0 && (
        <SubcategoryPills
          subcategories={subcategories}
          locale={locale}
          isRTL={isAr}
          currentSlug={slug}
        />
      )}

      {/* 3. PHONE MODEL — "Votre modèle" (only when the category has several) */}
      <ModelFilter options={models} activeKey={model?.key} isRTL={isAr} />

      <div className="container-remo pt-4"><OfferBox locale={locale} /></div>

      {/* 4. FACETED FILTER BAR + DRAWER + PRODUCT GRID */}
      <CategoryFiltersClient
        products={toCardProducts(products)}
        knownTotal={knownTotal}
        isRTL={isAr}
        locale={locale}
        perPage={PER_PAGE}
        searchParams={new URLSearchParams(
          Object.fromEntries(
            Object.entries(sp)
              .filter(([, v]) => v !== undefined)
              .map(([k, v]) => [k, Array.isArray(v) ? v[0] : (v ?? '')])
          )
        ).toString()}
      />

      {/* 5. SERVER-SIDE PAGINATION */}
      {(hasPrevPage || hasNextPage) && (
        <nav
          aria-label={isAr ? 'التنقل بين الصفحات' : 'Pagination'}
          className="container-remo py-8 flex flex-wrap items-center justify-center gap-3"
          dir={isAr ? 'rtl' : 'ltr'}
        >
          {hasPrevPage && (
            <Link
              href={pageHref(currentPage - 1)}
              rel="prev"
              className="pg-prev"
            >
              {isAr ? 'الصفحة السابقة' : 'Page précédente'}
            </Link>
          )}
          {pageItems.length > 0 ? (
            <ol className="flex flex-wrap items-center justify-center gap-1.5">
              {pageItems.map((page, i) => (
                <li key={page === 'gap' ? `gap-${i}` : page}>
                  {page === 'gap' ? (
                    <span className="px-1 text-[13px] text-[var(--color-text-muted)]" aria-hidden="true">…</span>
                  ) : page === currentPage ? (
                    <span
                      aria-current="page"
                      className="pg-num"
                    >
                      {page}
                    </span>
                  ) : (
                    <Link
                      href={pageHref(page)}
                      aria-label={isAr ? `صفحة ${page}` : `Page ${page}`}
                      className="pg-num"
                    >
                      {page}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          ) : (
            <span className="text-[13px] text-[var(--color-text-muted)] tabular-nums px-3">
              {isAr ? `صفحة ${currentPage}` : `Page ${currentPage}`}
            </span>
          )}
          {hasNextPage && (
            <Link
              href={pageHref(currentPage + 1)}
              rel="next"
              className="pg-next"
            >
              {isAr ? 'الصفحة التالية' : 'Page suivante'}
            </Link>
          )}
        </nav>
      )}

      {/* 6. MODEL PAGES — plain links Google can follow (the filter above is a
          <select>), from the strongest pages to the ones people search for.
          "Galaxy A16" under a "Coques Samsung" title, the full name where brands mix */}
      {modelPages.length > 1 && (
        <ModelLinks
          locale={locale}
          title={isAr ? `${categoryName} حسب الموديل` : `${categoryName} par modèle`}
          basePath={devicePath(locale, '')}
          models={modelPages.map(d => [d.key, oneBrand ? d.label.replace(`${d.brand} `, '') : d.label, d.inStock])}
        />
      )}

      {/* 7. QUESTIONS — same text as the FAQPage markup */}
      {faqs.length > 0 && <CategoryFaq isRTL={isAr} faqs={faqs} />}

      {/* 8. SAME PARENT — "Voir aussi dans Protection": every brand category
          links to the others (internal linking between category hubs) */}
      {siblings.length > 0 && parent && parentName && (
        <SiblingCategories
          locale={locale}
          parent={[parent.slug, parentName]}
          categories={siblings.map(sib => [sib.slug, isAr ? sib.name.ar : sib.name.fr, sib.productCount])}
        />
      )}
    </>
  );
}
