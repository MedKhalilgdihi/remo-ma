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
 *  • "Voir plus" button at the end (client-side load-more via onLoadMore callback).
 *
 * If there aren't enough products, inserts are skipped gracefully.
 */

import { motion } from 'framer-motion';
import { SearchX, ArrowRight, X } from 'lucide-react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import ProductCard from '@/components/product/ProductCard';
import { CollectionStrip, EditorialPause } from './MerchandisingInsert';
import {
  buildFilterParams,
  countActiveFilters,
} from '@/lib/filters';
import type { FilterParams } from '@/lib/filters';
import type { Product } from '@/types';
import { DELIVERY_DAYS_TYPICAL, RETURN_WINDOW_DAYS, daysFr, withinDaysAr } from '@/lib/geo/facts';

// ─── Props ────────────────────────────────────────────────────────────────────

interface ProductGridProps {
  products:       Product[];   // visible (paginated) slice
  allProducts?:   Product[];   // full filtered set (currently unused, reserved)
  isLoading?:     boolean;
  isRTL:          boolean;
  locale:         string;
  total:          number;
  hasMore?:       boolean;
  onLoadMore?:    () => void;
  activeFilters?: FilterParams;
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
    // Facts only (lib/geo/facts.ts) — was "Qualité vérifiée · Satisfaction garantie"
    pauseLine:     'Vérifiez sur la fiche la compatibilité avec votre appareil avant de commander.',
    pauseSubline:  `Livraison en ${DELIVERY_DAYS_TYPICAL.min} à ${DELIVERY_DAYS_TYPICAL.max} jours · Paiement à la livraison · Retour gratuit sous ${daysFr(RETURN_WINDOW_DAYS)}`,
    viewMore:      'Voir plus de produits',
    empty:         'Aucun produit trouvé',
    emptySub:      'Votre combinaison de filtres ne correspond à aucun produit.',
    emptyReset:    'Effacer tous les filtres',
    emptyResetBrand: 'Retirer la marque',
    emptyResetTags:  'Retirer les tags',
    emptyResetPrice: 'Retirer le prix',
    emptyResetSale:  'Retirer les promotions',
    emptyActiveLabel: 'Filtres actifs :',
    emptyOr:          'ou',
  },
  ar: {
    stripLabel:    'اختيارات اللحظة',
    stripHeadline: 'اختياراتنا المفضلة',
    stripSubline:  'مجموعة مختارة بعناية من هذه الفئة.',
    stripCta:      'عرض الاختيار',
    pauseLine:     'تأكد في صفحة المنتج من توافقه مع جهازك قبل الطلب.',
    pauseSubline:  `توصيل خلال ${DELIVERY_DAYS_TYPICAL.min} إلى ${DELIVERY_DAYS_TYPICAL.max} أيام · الدفع عند الاستلام · إرجاع مجاني ${withinDaysAr(RETURN_WINDOW_DAYS)}`,
    viewMore:      'عرض المزيد من المنتجات',
    empty:         'لا توجد منتجات',
    emptySub:      'لا تتطابق أي منتجات مع مجموعة الفلاتر المختارة.',
    emptyReset:    'مسح جميع الفلاتر',
    emptyResetBrand: 'إزالة العلامة التجارية',
    emptyResetTags:  'إزالة التصنيفات',
    emptyResetPrice: 'إزالة السعر',
    emptyResetSale:  'إزالة العروض',
    emptyActiveLabel: 'الفلاتر النشطة:',
    emptyOr:          'أو',
  },
} as const;

// ─── Skeleton ─────────────────────────────────────────────────────────────────

export function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-5 sm:gap-y-12 md:gap-x-6">
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i}>
          <div className="aspect-[3/4] w-full rounded-[var(--radius-card)] skeleton" />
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

// ─── Active filter chip ───────────────────────────────────────────────────────

function FilterChip({
  label,
  onRemove,
  className,
}: {
  label:    string;
  onRemove: () => void;
  className?: string;
}) {
  return (
    <button
      onClick={onRemove}
      className={cn(
        'inline-flex items-center gap-1.5',
        'h-8 px-3 rounded-full',
        'border border-[var(--color-surface-border)]',
        'bg-[var(--color-surface-muted)]',
        'text-[11.5px] font-semibold text-[var(--color-text-secondary)]',
        'hover:border-[var(--color-text-muted)] hover:bg-[var(--color-surface-elevated)]',
        'transition-colors duration-150',
        className,
      )}
    >
      {label}
      <X size={10} strokeWidth={2.5} className="opacity-50" />
    </button>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState({
  isRTL,
  copy,
  filters,
  onReset,
  onResetBrand,
  onResetTags,
  onResetPrice,
  onResetSale,
}: {
  isRTL:        boolean;
  copy:         (typeof COPY)[keyof typeof COPY];
  filters:      FilterParams;
  onReset:      () => void;
  onResetBrand: () => void;
  onResetTags:  () => void;
  onResetPrice: () => void;
  onResetSale:  () => void;
}) {
  const activeCount = countActiveFilters(filters);
  const hasBrand    = Boolean(filters.brand);
  const hasTags     = filters.tags.length > 0;
  const hasPrice    = filters.minPrice != null || filters.maxPrice != null;
  const hasSale     = filters.onSale;

  // Only show targeted resets if there are 2+ active filter types
  // (otherwise the "remove X" chip is redundant with reset-all)
  const activeTypes = [hasBrand, hasTags, hasPrice, hasSale].filter(Boolean).length;
  const showTargeted = activeTypes >= 2;

  return (
    <div
      className={cn(
        'flex flex-col items-center py-20 gap-5 text-center',
        isRTL && 'items-end text-right',
      )}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Icon */}
      <div className="w-14 h-14 rounded-full bg-[var(--color-surface-muted)] flex items-center justify-center">
        <SearchX size={24} className="text-[var(--color-text-subtle)]" strokeWidth={1.5} />
      </div>

      {/* Headline + sub */}
      <div className="flex flex-col gap-1.5 max-w-[300px]">
        <p className="text-[15px] font-semibold text-[var(--color-text-primary)] tracking-[-0.01em]">
          {copy.empty}
        </p>
        <p className="text-[13px] text-[var(--color-text-muted)] leading-[1.55]">
          {copy.emptySub}
        </p>
      </div>

      {/* Targeted reset chips — only when multiple filter types active */}
      {showTargeted && (
        <div className={cn('flex flex-wrap gap-2 justify-center', isRTL && 'justify-end')}>
          {hasBrand && (
            <FilterChip label={`${copy.emptyResetBrand}: ${filters.brand}`} onRemove={onResetBrand} />
          )}
          {hasTags && (
            <FilterChip label={copy.emptyResetTags} onRemove={onResetTags} />
          )}
          {hasPrice && (
            <FilterChip
              label={`${copy.emptyResetPrice}: ${filters.minPrice ?? 0}–${filters.maxPrice ?? '∞'} DH`}
              onRemove={onResetPrice}
            />
          )}
          {hasSale && (
            <FilterChip label={copy.emptyResetSale} onRemove={onResetSale} />
          )}
        </div>
      )}

      {/* Primary CTA — reset all */}
      {activeCount > 0 && (
        <button
          onClick={onReset}
          className={cn(
            'mt-1 h-10 px-6 rounded-[var(--radius-md)]',
            'bg-[var(--color-primary)] text-white',
            'text-[12.5px] font-semibold',
            'hover:opacity-90 active:scale-[0.97]',
            'transition-all duration-150',
          )}
        >
          {copy.emptyReset}
        </button>
      )}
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
  hasMore = false,
  onLoadMore = () => {},
  activeFilters = { sort: 'default' as const, onSale: false, tags: [], page: 1 },
}: ProductGridProps) {
  const router       = useRouter();
  const pathname     = usePathname();
  const searchParams = useSearchParams();
  const copy         = isRTL ? COPY.ar : COPY.fr;
  const cacheKey     = `${total}-${searchParams.toString()}`;

  // ── Targeted filter reset helpers ────────────────────────────────────────
  const pushParams = (partial: Partial<FilterParams>) => {
    const p = buildFilterParams(partial, new URLSearchParams(searchParams.toString()));
    router.push(`${pathname}?${p.toString()}`);
  };

  if (isLoading) return <GridSkeleton />;

  if (products.length === 0) {
    return (
      <EmptyState
        isRTL={isRTL}
        copy={copy}
        filters={activeFilters}
        onReset={() => router.push(pathname)}
        onResetBrand={() => pushParams({ brand: '' })}
        onResetTags={()  => pushParams({ tags: [] })}
        onResetPrice={() => pushParams({ minPrice: 0, maxPrice: 0 })}
        onResetSale={()  => pushParams({ onSale: false })}
      />
    );
  }

  // ── Slice products into merchandised segments ────────────────────────────
  const chunkA = products.slice(0, CHUNK_A);

  const showStrip  = products.length >= STRIP_MIN;
  const stripProds = showStrip ? products.slice(CHUNK_A, CHUNK_A + STRIP_N) : [];

  const chunkBStart = CHUNK_A + (showStrip ? STRIP_N : 0);
  const chunkB      = products.slice(chunkBStart, chunkBStart + CHUNK_B);

  const showPause = products.length >= EDITORIAL_MIN;
  const chunkC    = products.slice(chunkBStart + CHUNK_B);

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

      {/* ── Voir plus (client-side load more) ── */}
      {hasMore && (
        <div className="flex justify-center pt-2 pb-6">
          <button
            onClick={onLoadMore}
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
