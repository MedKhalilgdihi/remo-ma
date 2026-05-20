'use client';

/**
 * ProductGrid — Remo.ma category page product grid.
 *
 * Merchandising architecture:
 *  • Products are split into 3 chunks (8 / 8 / rest).
 *  • After chunk A: CollectionStrip featuring 3 products editorially.
 *    Those 3 products are consumed — they don't repeat in the grid.
 *  • After chunk B: EditorialPause — typographic breathing moment.
 *  • Each chunk animates with stagger on mount.
 *  • "Voir plus" button at the end instead of numbered pagination.
 *
 * If there aren't enough products, inserts are skipped gracefully.
 */

import { motion } from 'framer-motion';
import { SearchX, ArrowRight } from 'lucide-react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import ProductCard from '@/components/product/ProductCard';
import { CollectionStrip, EditorialPause } from './MerchandisingInsert';
import type { Product } from '@/types';

// ─── Props ────────────────────────────────────────────────────────────────────

interface ProductGridProps {
  products:   Product[];
  isLoading?: boolean;
  isRTL:      boolean;
  locale:     string;
  total:      number;
  page:       number;
  perPage:    number;
}

// ─── Constants ────────────────────────────────────────────────────────────────

// Products before first merchandising insert
const CHUNK_A = 8;
// Products consumed by the collection strip (not shown in grid below)
const STRIP_N = 3;
// Products in second chunk, before editorial pause
const CHUNK_B = 8;
// Min products needed to show each insert
const STRIP_MIN    = CHUNK_A + STRIP_N;       // 11
const EDITORIAL_MIN = STRIP_MIN + 4;          // 15 — enough for a second chunk

// ─── i18n copy ───────────────────────────────────────────────────────────────

const COPY = {
  fr: {
    stripLabel:    'Sélection du moment',
    stripHeadline: 'Nos coups de cœur',
    stripSubline:  'Une sélection pensée pour vous dans cette catégorie.',
    stripCta:      'Voir la sélection',
    pauseLine:     'Chaque produit est choisi avec soin.',
    pauseSubline:  'Qualité vérifiée · Livraison rapide · Satisfaction garantie',
    viewMore:      'Voir plus de produits',
    empty:         'Aucun produit trouvé',
    emptySub:      'Essayez de modifier vos filtres ou de rechercher autre chose.',
    emptyReset:    'Effacer les filtres',
  },
  ar: {
    stripLabel:    'اختيارات اللحظة',
    stripHeadline: 'اختياراتنا المفضلة',
    stripSubline:  'مجموعة مختارة بعناية من هذه الفئة.',
    stripCta:      'عرض الاختيار',
    pauseLine:     'كل منتج مختار بعناية.',
    pauseSubline:  'جودة مضمونة · توصيل سريع · رضا مضمون',
    viewMore:      'عرض المزيد من المنتجات',
    empty:         'لا توجد منتجات',
    emptySub:      'جرب تغيير الفلاتر أو البحث عن شيء آخر',
    emptyReset:    'مسح الفلاتر',
  },
} as const;

// ─── Skeleton ─────────────────────────────────────────────────────────────────

export function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-5 sm:gap-y-12 md:gap-x-6">
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i}>
          <div className="aspect-[3/4] w-full rounded-[14px] skeleton" />
          <div className="pt-3 flex flex-col gap-2">
            <div className="h-[8px]  w-[35%] rounded-full skeleton" />
            <div className="h-[11px] w-[88%] rounded-full skeleton" />
            <div className="h-[11px] w-[60%] rounded-full skeleton" />
            <div className="h-[13px] w-[42%] rounded-full skeleton mt-0.5" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState({
  isRTL,
  copy,
  onReset,
}: {
  isRTL:   boolean;
  copy:    { empty: string; emptySub: string; emptyReset: string };
  onReset: () => void;
}) {
  return (
    <div className={cn('flex flex-col items-center py-28 gap-5 text-center', isRTL && 'items-end text-right')}>
      <div className="w-14 h-14 rounded-full bg-[var(--color-surface-muted)] flex items-center justify-center">
        <SearchX size={24} className="text-[var(--color-text-subtle)]" strokeWidth={1.5} />
      </div>
      <div className="flex flex-col gap-1.5 max-w-[280px]">
        <p className="text-[15px] font-semibold text-[var(--color-text-primary)] tracking-[-0.01em]">
          {copy.empty}
        </p>
        <p className="text-[13px] text-[var(--color-text-muted)] leading-[1.55]">
          {copy.emptySub}
        </p>
      </div>
      <button
        onClick={onReset}
        className={cn(
          'mt-1 h-10 px-5 rounded-[10px]',
          'border border-[var(--color-surface-border)]',
          'text-[12.5px] font-semibold text-[var(--color-text-primary)]',
          'hover:bg-[var(--color-surface-muted)] transition-colors duration-150',
        )}
      >
        {copy.emptyReset}
      </button>
    </div>
  );
}

// ─── Stagger variants ─────────────────────────────────────────────────────────

const STAGGER = {
  hidden: {},
  show:   { transition: { staggerChildren: 0.04 } },
};
const ITEM = {
  hidden: { opacity: 0, y: 16 },
  show:   {
    opacity: 1, y: 0,
    transition: { duration: 0.42, ease: [0.21, 0.47, 0.32, 0.98] as [number,number,number,number] },
  },
};

// ─── Grid chunk ───────────────────────────────────────────────────────────────

function GridChunk({ products, animKey, priority = false }: {
  products: Product[];
  animKey:  string;
  priority?: boolean;
}) {
  if (!products.length) return null;
  return (
    <motion.div
      key={animKey}
      variants={STAGGER}
      initial="hidden"
      animate="show"
      className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-5 sm:gap-y-12 md:gap-x-6"
    >
      {products.map((product, i) => (
        <motion.div key={product.id} variants={ITEM}>
          <ProductCard
            product={product}
            priority={priority && i < 6}
            className="w-full"
          />
        </motion.div>
      ))}
    </motion.div>
  );
}

// ─── ProductGrid ──────────────────────────────────────────────────────────────

export default function ProductGrid({
  products,
  isLoading = false,
  isRTL,
  locale,
  total,
  page,
  perPage,
}: ProductGridProps) {
  const router       = useRouter();
  const pathname     = usePathname();
  const searchParams = useSearchParams();
  const copy         = isRTL ? COPY.ar : COPY.fr;
  const cacheKey     = `${page}-${searchParams.toString()}`;
  const hasMore      = total > page * perPage;

  const goNextPage = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(page + 1));
    router.push(`${pathname}?${params.toString()}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isLoading) return <GridSkeleton />;
  if (products.length === 0) {
    return (
      <EmptyState isRTL={isRTL} copy={copy} onReset={() => router.push(pathname)} />
    );
  }

  // ── Slice products into merchandised segments ────────────────────────────
  // Chunk A: first 8 — plain grid
  const chunkA = products.slice(0, CHUNK_A);

  // Strip products: next 3 — shown in CollectionStrip, NOT in grid
  const showStrip   = products.length >= STRIP_MIN;
  const stripProds  = showStrip ? products.slice(CHUNK_A, CHUNK_A + STRIP_N) : [];

  // Chunk B: next 8 after the strip
  const chunkBStart = CHUNK_A + (showStrip ? STRIP_N : 0);
  const chunkB      = products.slice(chunkBStart, chunkBStart + CHUNK_B);

  // Editorial pause: shown only if there's a meaningful chunk C
  const showPause = products.length >= EDITORIAL_MIN;

  // Chunk C: everything remaining
  const chunkC = products.slice(chunkBStart + CHUNK_B);

  return (
    <div className="flex flex-col gap-10">

      {/* ── Chunk A ── */}
      <GridChunk products={chunkA} animKey={`a-${cacheKey}`} priority />

      {/* ── Collection strip (after 8 products) ── */}
      {showStrip && (
        <CollectionStrip
          products={stripProds}
          label={copy.stripLabel}
          headline={copy.stripHeadline}
          subline={copy.stripSubline}
          cta={copy.stripCta}
          locale={locale}
          isRTL={isRTL}
        />
      )}

      {/* ── Chunk B ── */}
      {chunkB.length > 0 && (
        <GridChunk products={chunkB} animKey={`b-${cacheKey}`} />
      )}

      {/* ── Editorial pause ── */}
      {showPause && (
        <EditorialPause
          line={copy.pauseLine}
          subline={copy.pauseSubline}
          isRTL={isRTL}
        />
      )}

      {/* ── Chunk C ── */}
      {chunkC.length > 0 && (
        <GridChunk products={chunkC} animKey={`c-${cacheKey}`} />
      )}

      {/* ── Voir plus ── */}
      {hasMore && (
        <div className="flex justify-center pt-2 pb-6">
          <button
            onClick={goNextPage}
            className={cn(
              'inline-flex items-center gap-2.5',
              'h-12 px-8 rounded-full',
              'border border-[var(--color-surface-border)]',
              'bg-white text-[var(--color-text-primary)]',
              'text-[13.5px] font-semibold',
              'hover:bg-[var(--color-surface-muted)] hover:border-[var(--color-text-muted)]',
              'active:scale-[0.97] transition-all duration-150',
              isRTL && 'flex-row-reverse',
            )}
          >
            {copy.viewMore}
            <ArrowRight
              size={15}
              strokeWidth={2}
              className={cn('opacity-50', isRTL && 'rotate-180')}
            />
          </button>
        </div>
      )}

    </div>
  );
}
