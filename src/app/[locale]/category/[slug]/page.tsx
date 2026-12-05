import { notFound }   from 'next/navigation';
import type { Metadata } from 'next';
import Image           from 'next/image';
import Link            from 'next/link';
import { cn }          from '@/lib/utils';
import {
  getCategoryBySlug,
  getProductsByCategory,
  getSubcategoriesByParent,
} from '@/lib/woocommerce.server';
import type { WCProductsQuery } from '@/types/woocommerce';
import type { Category }        from '@/types';
import CategoryFiltersClient from '@/components/category/CategoryFiltersClient';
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

// Rendered on each request — see product/[slug]/page.tsx: the locale comes
// from request headers (next-intl), so on-demand static generation fails.
// WooCommerce responses stay cached by wcFetch (next.revalidate).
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



const PER_PAGE = 24;

// ─── Theme system (mirrors CommerceUniverses) ─────────────────────────────────

const THEMES: Record<string, { from: string; to: string; accent: string }> = {
  electron:  { from: '#0c1a3d', to: '#1a3366', accent: '#60a5fa' },
  telephon:  { from: '#0a1e3d', to: '#163566', accent: '#38bdf8' },
  mobile:    { from: '#0a1e3d', to: '#163566', accent: '#38bdf8' },
  informati: { from: '#00213f', to: '#003566', accent: '#34d399' },
  reseaux:   { from: '#001f35', to: '#003352', accent: '#06b6d4' },
  reseau:    { from: '#001f35', to: '#003352', accent: '#06b6d4' },
  tablette:  { from: '#160f40', to: '#241a6e', accent: '#818cf8' },
  accessoir: { from: '#18152e', to: '#2a2550', accent: '#a78bfa' },
  mode:      { from: '#28083d', to: '#3d1060', accent: '#c084fc' },
  vetement:  { from: '#28083d', to: '#3d1060', accent: '#e879f9' },
  beaute:    { from: '#35001a', to: '#5c0030', accent: '#f472b6' },
  cosmetiq:  { from: '#35001a', to: '#5c0030', accent: '#fb7185' },
  maison:    { from: '#2d1a00', to: '#4a2e00', accent: '#fbbf24' },
  deco:      { from: '#2d1a00', to: '#4a2e00', accent: '#f59e0b' },
  sport:     { from: '#003318', to: '#005228', accent: '#4ade80' },
  fitness:   { from: '#003318', to: '#005228', accent: '#86efac' },
  enfant:    { from: '#330d00', to: '#561800', accent: '#fb923c' },
  jeux:      { from: '#200030', to: '#380054', accent: '#c084fc' },
  gaming:    { from: '#200030', to: '#380054', accent: '#a855f7' },
  cuisine:   { from: '#2d1e00', to: '#4a3300', accent: '#fca5a5' },
  jardin:    { from: '#003318', to: '#004d24', accent: '#86efac' },
  tv:        { from: '#001a2a', to: '#003352', accent: '#22d3ee' },
  son:       { from: '#001a2a', to: '#003352', accent: '#38bdf8' },
  photo:     { from: '#1a1a00', to: '#2e2e00', accent: '#facc15' },
  protect:   { from: '#1a0000', to: '#2e0808', accent: '#f87171' },
};

function getTheme(slug: string) {
  const s = slug.toLowerCase();
  for (const [key, theme] of Object.entries(THEMES)) {
    if (s.includes(key)) return theme;
  }
  return { from: '#1a1a2e', to: '#2d2d4a', accent: '#E63946' };
}

// sortToWC is imported from @/lib/filters

// ─── Metadata ─────────────────────────────────────────────────────────────────

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const isAr    = locale === 'ar';
  const category = await getCategoryBySlug(slug);

  if (!category) return { title: isAr ? 'الفئة غير موجودة' : 'Catégorie introuvable' };

  const name = isAr ? category.name.ar : category.name.fr;
  const desc = category.description
    ? (isAr ? category.description.ar : category.description.fr)
    : undefined;

  return {
    title: `${name} — Remo.ma`,
    description: desc?.replace(/<[^>]+>/g, '').slice(0, 160) ??
      (isAr
        ? `تسوق ${name} بأفضل الأسعار في المغرب — Remo.ma`
        : `Découvrez notre sélection ${name} aux meilleurs prix au Maroc — Remo.ma`
      ),
    alternates: {
      canonical: `https://remo.ma/${locale}/category/${slug}`,
      languages: { fr: `/fr/category/${slug}`, ar: `/ar/category/${slug}` },
    },
  };
}

// ─── Category Hero ────────────────────────────────────────────────────────────

function CategoryHero({
  name,
  description,
  imageUrl,
  isRTL,
  productCount,
  slug,
}: {
  name:          string;
  description?:  string;
  imageUrl?:     string;
  isRTL:         boolean;
  productCount?: number;
  slug:          string;
}) {
  const theme = getTheme(slug);
  const cleanDesc = description
    ? description.replace(/<[^>]+>/g, '').slice(0, 110)
    : null;

  return (
    <section
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative w-full overflow-hidden"
      style={{
        background: `linear-gradient(145deg, ${theme.from} 0%, ${theme.to} 100%)`,
        minHeight: 'clamp(280px, 38vw, 440px)',
      }}
      aria-label={name}
    >
      {/* Category image as atmospheric layer */}
      {imageUrl && (
        <div className="absolute inset-0 opacity-[0.18]">
          <Image
              unoptimized
            src={imageUrl}
            alt={name}
            fill
            sizes="(max-width: 1280px) 100vw, 1280px"
            quality={75}
            className="object-cover scale-105"
            priority
          />
        </div>
      )}

      {/* Large decorative orb — top corner */}
      <div
        className="absolute -top-20 -right-20 w-[380px] h-[380px] rounded-full opacity-25"
        style={{ background: `radial-gradient(circle, ${theme.accent} 0%, transparent 65%)` }}
        aria-hidden="true"
      />

      {/* Second orb — lower left for depth */}
      <div
        className="absolute bottom-0 left-1/4 w-[200px] h-[200px] rounded-full opacity-10"
        style={{ background: `radial-gradient(circle, ${theme.accent} 0%, transparent 70%)` }}
        aria-hidden="true"
      />

      {/* Subtle grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `repeating-linear-gradient(0deg, #fff 0px, #fff 1px, transparent 1px, transparent 48px),
                            repeating-linear-gradient(90deg, #fff 0px, #fff 1px, transparent 1px, transparent 48px)`,
        }}
        aria-hidden="true"
      />

      {/* Bottom scrim for text legibility */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.25) 45%, transparent 100%)',
        }}
        aria-hidden="true"
      />

      {/* Accent dot — top corner */}
      <div
        className={cn('absolute top-5', isRTL ? 'left-5' : 'right-5', 'w-2.5 h-2.5 rounded-full')}
        style={{ background: theme.accent }}
        aria-hidden="true"
      />

      {/* Content — bottom aligned */}
      <div
        className={cn(
          'relative z-10 flex flex-col justify-end h-full',
          'px-6 sm:px-8 lg:px-12 pb-10 sm:pb-12',
          'pt-16 sm:pt-20',
          isRTL && 'items-end text-right',
        )}
        style={{ minHeight: 'inherit' }}
      >
        {/* Product count accent */}
        {productCount !== undefined && productCount > 0 && (
          <p
            className="text-[11px] font-bold uppercase tracking-[0.14em] mb-3"
            style={{ color: theme.accent }}
          >
            {productCount}+ {isRTL ? 'منتج متاح' : 'produits disponibles'}
          </p>
        )}

        {/* Category name */}
        <h1
          className="text-white font-black leading-[1.02] tracking-[-0.03em] mb-3"
          style={{ fontSize: 'clamp(28px, 5.5vw, 58px)', maxWidth: '700px' }}
        >
          {name}
        </h1>

        {/* Description */}
        {cleanDesc && (
          <p
            className="text-white/50 text-[14px] leading-[1.65] mb-0"
            style={{ maxWidth: '460px' }}
          >
            {cleanDesc}
          </p>
        )}
      </div>

      {/* Border glow — bottom edge */}
      <div
        className="absolute inset-x-0 bottom-0 h-[1px] opacity-20"
        style={{ background: `linear-gradient(to right, transparent, ${theme.accent}, transparent)` }}
        aria-hidden="true"
      />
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
  if (subcategories.length === 0) return null;

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="bg-white">

      {/* Top rule */}
      <div className="w-full h-px bg-[var(--color-surface-border)]" />

      <div className="container-remo py-5">

        {/* Section label */}
        <p className={cn(
          'text-[10px] font-bold uppercase tracking-[0.14em] text-black/30 mb-4',
          isRTL ? 'text-right' : 'text-left',
        )}>
          {isRTL ? 'تصفح حسب النوع' : 'Explorer par type'}
        </p>

        {/* Pills — centered, wrap */}
        <div
          className={cn(
            'flex flex-wrap gap-3 justify-center',
            isRTL && 'flex-row-reverse',
          )}
        >
          {subcategories.map((sub) => {
            const name     = isRTL ? sub.name.ar : sub.name.fr;
            const isActive = sub.slug === currentSlug;
            const theme    = getTheme(sub.slug);
            const count    = sub.productCount ?? 0;

            return (
              <Link
                key={sub.id}
                href={`/${locale}/category/${sub.slug}`}
                className={cn(
                  'inline-flex items-center gap-2.5 pl-4 pr-2 py-2 rounded-full',
                  'text-[13px] font-semibold whitespace-nowrap',
                  'transition-all duration-200 border',
                  'hover:shadow-md hover:-translate-y-[1px]',
                  isActive
                    ? 'text-white border-transparent shadow-sm'
                    : 'bg-white border-[var(--color-surface-border)] hover:border-transparent',
                )}
                style={
                  isActive
                    ? { background: theme.accent }
                    : {
                        background: theme.accent + '0e',
                        borderColor: theme.accent + '35',
                        color: theme.accent,
                      }
                }
              >
                {name}

                {/* Count — bold filled circle */}
                {count > 0 && (
                  <span
                    className="inline-flex items-center justify-center min-w-[28px] h-[28px] px-1.5 rounded-full text-[11px] font-black leading-none flex-none shadow-sm"
                    style={
                      isActive
                        ? { background: 'rgba(255,255,255,0.22)', color: '#fff' }
                        : { background: theme.accent, color: '#fff' }
                    }
                  >
                    {count > 999
                      ? `${Math.floor(count / 1000)}k`
                      : count > 99
                      ? '99+'
                      : count}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Bottom rule */}
      <div className="w-full h-px bg-[var(--color-surface-border)]" />
    </div>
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
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const categoryName = isAr ? category.name.ar  : category.name.fr;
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

  const [subcategories, products] = await Promise.all([
    getSubcategoriesByParent(category.id),
    getProductsByCategory(category.id, wcQuery),
  ]);

  // Determine if there are more pages
  const hasNextPage = products.length === PER_PAGE;
  const hasPrevPage = currentPage > 1;

  // ── JSON-LD schemas ───────────────────────────────────────────────────────
  const categoryUrl = `${SITE_URL}/${locale}/category/${slug}`;

  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: isAr ? 'الرئيسية' : 'Accueil', url: `${SITE_URL}/${locale}` },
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

      {/* 1. CINEMATIC HERO — full-width, universe-themed */}
      <CategoryHero
        name={categoryName}
        description={categoryDesc}
        imageUrl={category.imageUrl || undefined}
        isRTL={isAr}
        productCount={category.productCount}
        slug={slug}
      />

      {/* 2. BREADCRUMB — inside container, below hero */}
      <div className="container-remo pt-4 pb-2">
        <Breadcrumb
          isRTL={isAr}
          items={[
            { label: isAr ? 'الرئيسية' : 'Accueil', href: `/${locale}` },
            { label: categoryName },
          ]}
        />
      </div>

      {/* 3. SUBCATEGORY PILLS — horizontal scroll rail */}
      {subcategories.length > 0 && (
        <SubcategoryPills
          subcategories={subcategories}
          locale={locale}
          isRTL={isAr}
          currentSlug={slug}
        />
      )}

      {/* 4. FACETED FILTER BAR + DRAWER + PRODUCT GRID */}
      <CategoryFiltersClient
        products={products}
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
          className="container-remo py-8 flex items-center justify-center gap-3"
          dir={isAr ? 'rtl' : 'ltr'}
        >
          {hasPrevPage && (
            <Link
              href={`/${locale}/category/${slug}${currentPage > 2 ? `?page=${currentPage - 1}` : ''}`}
              rel="prev"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[var(--radius-md)] border border-[var(--color-surface-border)] text-[13px] font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)] transition-colors"
            >
              {isAr ? 'الصفحة السابقة' : 'Page précédente'}
            </Link>
          )}
          <span className="text-[13px] text-[var(--color-text-muted)] tabular-nums px-3">
            {isAr ? `صفحة ${currentPage}` : `Page ${currentPage}`}
          </span>
          {hasNextPage && (
            <Link
              href={`/${locale}/category/${slug}?page=${currentPage + 1}`}
              rel="next"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[var(--radius-md)] bg-[var(--color-cta)] text-white text-[13px] font-semibold hover:opacity-90 transition-opacity"
            >
              {isAr ? 'الصفحة التالية' : 'Page suivante'}
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
