import { Suspense }    from 'react';
import type { Metadata } from 'next';
import { Search }      from 'lucide-react';
import { searchProducts } from '@/lib/woocommerce.server';
import ProductGrid, { GridSkeleton } from '@/components/category/ProductGrid';
import { toCardProducts } from '@/lib/product/card';
import Breadcrumb from '@/components/ui/Breadcrumb';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface PageProps {
  params:       Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

// ─── Metadata ──────────────────────────────────────────────────────────────────

// The words searched are in the query string: rendered on each request.
// Required: without it Next.js tries to store the page and answers 500.
export const revalidate = 0;

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q : '';
  const isAr = locale === 'ar';

  return {
    // The root layout template appends " | Remo.ma"
    title: q
      ? `${isAr ? 'نتائج البحث عن' : 'Résultats pour'} "${q}"`
      : (isAr ? 'البحث' : 'Recherche'),
    robots: { index: false, follow: true },
  };
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyResults({ query, isAr }: { query: string; isAr: boolean }) {
  // Searches that match the catalogue (phone cases): the old suggestions
  // (Électronique, Mode, Maison, Sport) led to empty results.
  const suggestions = ['iPhone', 'Samsung', 'Redmi', 'Xiaomi'];

  return (
    <div className="flex flex-col items-center text-center py-20 px-6">
      <div
        className="w-16 h-16 rounded-full flex items-center justify-center mb-6"
        style={{ background: 'var(--color-surface-muted)' }}
      >
        <Search size={24} strokeWidth={1.5} className="text-[var(--color-text-muted)]" />
      </div>

      <h2 className="text-[length:var(--text-section-sm)] font-bold text-[var(--color-text-primary)] mb-2">
        {isAr
          ? `لم نجد نتائج لـ "${query}"`
          : `Aucun résultat pour "${query}"`}
      </h2>
      <p className="text-[14px] text-[var(--color-text-muted)] max-w-[380px] leading-relaxed">
        {isAr
          ? 'تحقق من الإملاء أو جرب كلمات مختلفة. يمكنك أيضاً تصفح أقسامنا.'
          : 'Vérifiez l\'orthographe ou essayez d\'autres termes. Vous pouvez aussi parcourir nos catégories.'}
      </p>

      <div className="flex flex-wrap gap-2 justify-center mt-8">
        {suggestions.map((s) => (
          <a
            key={s}
            href={`?q=${encodeURIComponent(s)}`}
            className="inline-flex items-center px-4 py-2 rounded-full border border-[var(--color-surface-border)] text-[13px] text-[var(--color-text-secondary)] hover:border-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors duration-150"
          >
            {s}
          </a>
        ))}
      </div>
    </div>
  );
}

// ─── Search hero ─────────────────────────────────────────────────────────────

function SearchHero({ query, count, isAr }: { query: string; count: number; isAr: boolean }) {
  return (
    <div
      className="bg-[var(--color-surface-muted)] border-b border-[var(--color-surface-border)] py-8 sm:py-10"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <div className="container-remo">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-text-muted)] mb-2">
          {isAr ? 'نتائج البحث' : 'Résultats de recherche'}
        </p>
        <h1 className="text-[length:var(--text-section-lg)] sm:text-[length:var(--text-section-xl)] font-black tracking-[-0.03em] text-[var(--color-text-primary)] mb-1">
          &ldquo;{query}&rdquo;
        </h1>
        {count > 0 && (
          <p className="text-[13px] text-[var(--color-text-muted)]">
            {count}{isAr ? ' منتج' : ` ${count === 1 ? 'produit' : 'produits'}`}
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function SearchPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const sp = await searchParams;
  const isAr = locale === 'ar';

  const query = typeof sp.q === 'string' ? sp.q.trim() : '';

  // Empty query — show search prompt
  if (!query) {
    return (
      <div className="container-remo py-20 text-center">
        <Search size={40} strokeWidth={1.25} className="mx-auto text-[var(--color-text-muted)] mb-4" />
        <h1 className="text-[length:var(--text-section-lg)] font-bold text-[var(--color-text-primary)] mb-2">
          {isAr ? 'ابحث عن منتجاتك' : 'Recherchez vos produits'}
        </h1>
        <p className="text-[14px] text-[var(--color-text-muted)]">
          {isAr
            ? 'استخدم شريط البحث أعلاه للعثور على المنتجات.'
            : 'Utilisez la barre de recherche ci-dessus pour trouver des produits.'}
        </p>
      </div>
    );
  }

  const products = await searchProducts(query, { per_page: 48 });

  return (
    <>
      {/* 1. Search hero */}
      <SearchHero query={query} count={products.length} isAr={isAr} />

      {/* 2. Breadcrumb */}
      <div className="container-remo pt-4 pb-2">
        <Breadcrumb
          isRTL={isAr}
          items={[
            { label: isAr ? 'الرئيسية' : 'Accueil', href: `/${locale}` },
            { label: isAr ? `بحث: ${query}` : `Recherche: ${query}` },
          ]}
        />
      </div>

      {/* 3. Results or empty state */}
      <div className="container-remo pt-6 pb-24 md:pb-12">
        {products.length === 0 ? (
          <EmptyResults query={query} isAr={isAr} />
        ) : (
          <Suspense fallback={<GridSkeleton />}>
            <ProductGrid
              products={toCardProducts(products)}
              isRTL={isAr}
              locale={locale}
              total={products.length}
            />
          </Suspense>
        )}
      </div>
    </>
  );
}
