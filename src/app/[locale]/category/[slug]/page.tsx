import { notFound }   from 'next/navigation';
import { Suspense }    from 'react';
import type { Metadata } from 'next';
import Image           from 'next/image';
import Link            from 'next/link';
import { ArrowRight }  from 'lucide-react';
import { cn }          from '@/lib/utils';
import {
  getCategoryBySlug,
  getProductsByCategory,
  getSubcategoriesByParent,
} from '@/lib/woocommerce.server';
import type { WCProductsQuery } from '@/types/woocommerce';
import type { Category }        from '@/types';
import FilterBar    from '@/components/category/FilterBar';
import ProductGrid, { GridSkeleton } from '@/components/category/ProductGrid';
import Breadcrumb   from '@/components/ui/Breadcrumb';
import JsonLd from '@/components/seo/JsonLd';
import {
  buildBreadcrumbSchema,
  buildItemListSchema,
  buildCollectionPageSchema,
  SITE_URL,
} from '@/lib/seo/schemas';

// ─── Types ────────────────────────────────────────────────────────────────────

interface PageProps {
  params:       Promise<{ locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

type SortOption = 'default' | 'price_asc' | 'price_desc' | 'newest' | 'popularity' | 'rating';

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

// ─── Sort → WC query mapping ──────────────────────────────────────────────────

function sortToWCQuery(sort: SortOption): Partial<WCProductsQuery> {
  switch (sort) {
    case 'price_asc':  return { orderby: 'price',      order: 'asc'  };
    case 'price_desc': return { orderby: 'price',      order: 'desc' };
    case 'newest':     return { orderby: 'date',       order: 'desc' };
    case 'popularity': return { orderby: 'popularity', order: 'desc' };
    case 'rating':     return { orderby: 'rating',     order: 'desc' };
    default:           return { orderby: 'date',       order: 'desc' };
  }
}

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
      canonical: `/${locale}/category/${slug}`,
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
            src={imageUrl}
            alt={name}
            fill
            sizes="100vw"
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
    <div
      className={cn('border-b border-[var(--color-surface-border)] bg-white', isRTL && 'direction-rtl')}
      style={{ paddingTop: '16px', paddingBottom: '16px' }}
    >
      <div
        className="overflow-x-auto"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <div
          className={cn('flex gap-2 px-6 sm:px-8 lg:px-12', isRTL ? 'flex-row-reverse' : 'flex-row')}
          style={{ minWidth: 'max-content' }}
        >
          {subcategories.map((sub) => {
            const name = isRTL ? sub.name.ar : sub.name.fr;
            const isActive = sub.slug === currentSlug;
            const theme = getTheme(sub.slug);

            return (
              <Link
                key={sub.id}
                href={`/${locale}/category/${sub.slug}`}
                className={cn(
                  'inline-flex items-center gap-1.5 px-4 py-2 rounded-full',
                  'text-[12px] font-semibold whitespace-nowrap',
                  'transition-all duration-200',
                  isActive
                    ? 'text-white'
                    : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-primary)]',
                )}
                style={isActive ? { background: theme.accent } : undefined}
              >
                {name}
                {sub.productCount !== undefined && sub.productCount > 0 && (
                  <span className={cn('text-[10px] font-normal', isActive ? 'text-white/70' : 'text-[var(--color-text-muted)]')}>
                    {sub.productCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { locale, slug } = await params;
  const sp               = await searchParams;
  const isAr             = locale === 'ar';

  // Parse URL params
  const page     = Math.max(1, Number(sp.page) || 1);
  const sort     = (sp.sort as SortOption) || 'default';
  const minPrice = sp.min  ? String(sp.min)  : undefined;
  const maxPrice = sp.max  ? String(sp.max)  : undefined;
  const onSale   = sp.sale === '1';

  // Fetch category + subcategories in parallel
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const subcategories = await getSubcategoriesByParent(category.id);

  const categoryName = isAr ? category.name.ar  : category.name.fr;
  const categoryDesc = category.description
    ? (isAr ? category.description.ar : category.description.fr)
    : undefined;

  // Build WC query
  const wcQuery: WCProductsQuery = {
    per_page: PER_PAGE,
    page,
    status: 'publish',
    ...(minPrice && { min_price: minPrice }),
    ...(maxPrice && { max_price: maxPrice }),
    ...(onSale   && { on_sale: true }),
    ...sortToWCQuery(sort),
  };

  const products = await getProductsByCategory(category.id, wcQuery);

  const total = products.length < PER_PAGE
    ? (page - 1) * PER_PAGE + products.length
    : page * PER_PAGE + 1;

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

      {/* 4. STICKY FILTER BAR — full-width */}
      <Suspense fallback={null}>
        <FilterBar
          isRTL={isAr}
          locale={locale}
          total={total}
        />
      </Suspense>

      {/* 5. PRODUCT GRID */}
      <div className="container-remo pt-8 pb-24 md:pb-12">
        <Suspense fallback={<GridSkeleton />}>
          <ProductGrid
            products={products}
            isRTL={isAr}
            locale={locale}
            total={total}
            page={page}
            perPage={PER_PAGE}
          />
        </Suspense>
      </div>
    </>
  );
}
