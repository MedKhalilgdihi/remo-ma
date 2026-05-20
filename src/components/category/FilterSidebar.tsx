/* eslint-disable */
'use client';

/**
 * FilterSidebar — Remo.ma category filter panel.
 *
 * Desktop: sticky left column, always visible.
 * Mobile:  hidden by default, slides in as a bottom drawer on tap.
 *
 * Design principles:
 *  • Filters are secondary UI — they assist discovery, not dominate it.
 *  • No big colored filter headers. Clean, minimal, scannable.
 *  • Active filters shown as dismissible chips below the grid (not in sidebar).
 *  • Price range: two number inputs — more precise than a slider on mobile.
 *  • On mobile: bottom sheet pattern (not full-screen modal) — thumb-friendly.
 *  • "Appliquer" button only on mobile; desktop applies on change (URL params).
 */

import { useState, useEffect } from 'react';
import { X, ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';

// ─── Filter config ────────────────────────────────────────────────────────────

export interface FilterState {
  minPrice?:  number;
  maxPrice?:  number;
  onSale?:    boolean;
  isNew?:     boolean;
  sortBy:     SortOption;
}

export type SortOption =
  | 'default'
  | 'price_asc'
  | 'price_desc'
  | 'newest'
  | 'popularity'
  | 'rating';

interface FilterSidebarProps {
  isRTL:    boolean;
  locale:   string;
  /** Total number of matching products (for "X résultats" display). */
  total?:   number;
}

// ─── Sort options ─────────────────────────────────────────────────────────────

const SORT_OPTIONS: { value: SortOption; fr: string; ar: string }[] = [
  { value: 'default',    fr: 'Pertinence',        ar: 'الأكثر صلة'    },
  { value: 'newest',     fr: 'Nouveautés',        ar: 'الأحدث'        },
  { value: 'popularity', fr: 'Popularité',        ar: 'الأكثر شعبية'  },
  { value: 'price_asc',  fr: 'Prix croissant',   ar: 'السعر: الأدنى'  },
  { value: 'price_desc', fr: 'Prix décroissant',  ar: 'السعر: الأعلى' },
  { value: 'rating',     fr: 'Mieux notés',       ar: 'الأعلى تقييماً'},
];

// ─── Collapsible section ──────────────────────────────────────────────────────

function FilterSection({
  label,
  children,
  defaultOpen = true,
}: {
  label: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-[var(--color-surface-border)] pb-5">
      <button
        onClick={() => setOpen(o => !o)}
        className={cn(
          'w-full flex items-center justify-between',
          'py-4 text-[13px] font-bold uppercase tracking-[0.07em]',
          'text-[var(--color-text-primary)]',
        )}
      >
        {label}
        {open
          ? <ChevronUp  size={14} strokeWidth={2.5} className="text-[var(--color-text-muted)]" />
          : <ChevronDown size={14} strokeWidth={2.5} className="text-[var(--color-text-muted)]" />
        }
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{  height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.21, 0.47, 0.32, 0.98] }}
            className="overflow-hidden"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function FilterSidebar({ isRTL, locale, total }: FilterSidebarProps) {
  const router       = useRouter();
  const pathname     = usePathname();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Read current filter state from URL
  const currentSort    = (searchParams.get('sort') ?? 'default') as SortOption;
  const currentMinPrice = searchParams.get('min') ? Number(searchParams.get('min')) : undefined;
  const currentMaxPrice = searchParams.get('max') ? Number(searchParams.get('max')) : undefined;
  const currentOnSale  = searchParams.get('sale') === '1';
  const currentIsNew   = searchParams.get('new')  === '1';

  // Local draft state (mobile applies on button press; desktop applies on change)
  const [draft, setDraft] = useState<FilterState>({
    sortBy:   currentSort,
    minPrice: currentMinPrice,
    maxPrice: currentMaxPrice,
    onSale:   currentOnSale,
    isNew:    currentIsNew,
  });

  // Sync draft when URL changes (e.g. browser back)
  useEffect(() => {
    setDraft({
      sortBy:   currentSort,
      minPrice: currentMinPrice,
      maxPrice: currentMaxPrice,
      onSale:   currentOnSale,
      isNew:    currentIsNew,
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString()]);

  const applyFilters = (state: FilterState) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('sort', state.sortBy);
    if (state.minPrice != null) params.set('min',  String(state.minPrice));
    else params.delete('min');
    if (state.maxPrice != null) params.set('max',  String(state.maxPrice));
    else params.delete('max');
    state.onSale ? params.set('sale', '1') : params.delete('sale');
    state.isNew  ? params.set('new',  '1') : params.delete('new');
    params.delete('page'); // reset to page 1 on filter change
    router.push(`${pathname}?${params.toString()}`);
    setMobileOpen(false);
  };

  const resetFilters = () => {
    router.push(pathname);
    setMobileOpen(false);
  };

  const hasActiveFilters =
    currentSort !== 'default' || currentMinPrice != null ||
    currentMaxPrice != null   || currentOnSale   || currentIsNew;

  // The actual filter panel content (shared between desktop + mobile drawer)
  const FilterPanelContent = () => (
    <div className="flex flex-col gap-0">

      {/* Sort */}
      <FilterSection label={isRTL ? 'الترتيب' : 'Trier par'}>
        <div className="flex flex-col gap-1 pb-1">
          {SORT_OPTIONS.map(opt => (
            <label
              key={opt.value}
              className={cn(
                'flex items-center gap-3 py-1.5 cursor-pointer group',
                isRTL && 'flex-row-reverse',
              )}
            >
              <input
                type="radio"
                name="sort"
                value={opt.value}
                checked={draft.sortBy === opt.value}
                onChange={() => {
                  const next = { ...draft, sortBy: opt.value };
                  setDraft(next);
                  // Desktop: apply immediately
                  if (window.innerWidth >= 768) applyFilters(next);
                }}
                className="sr-only"
              />
              <span
                className={cn(
                  'w-[16px] h-[16px] rounded-full border-2 flex-none',
                  'transition-all duration-150',
                  draft.sortBy === opt.value
                    ? 'border-[var(--color-text-primary)] bg-[var(--color-text-primary)]'
                    : 'border-[var(--color-surface-border)] group-hover:border-[var(--color-text-muted)]',
                  // Inner dot
                  'relative',
                )}
              >
                {draft.sortBy === opt.value && (
                  <span className="absolute inset-[3px] rounded-full bg-white" />
                )}
              </span>
              <span className="text-[13px] text-[var(--color-text-primary)]">
                {isRTL ? opt.ar : opt.fr}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Price range */}
      <FilterSection label={isRTL ? 'نطاق السعر' : 'Prix (DH)'} defaultOpen={false}>
        <div className={cn('flex items-center gap-2 pb-1', isRTL && 'flex-row-reverse')}>
          <input
            type="number"
            placeholder={isRTL ? 'من' : 'Min'}
            value={draft.minPrice ?? ''}
            min={0}
            onChange={e => setDraft(d => ({
              ...d,
              minPrice: e.target.value ? Number(e.target.value) : undefined,
            }))}
            className={cn(
              'w-full h-9 px-2.5 rounded-[8px]',
              'border border-[var(--color-surface-border)]',
              'text-[13px] text-[var(--color-text-primary)]',
              'bg-white placeholder:text-[var(--color-text-muted)]',
              'focus:outline-none focus:ring-1 focus:ring-[var(--color-text-primary)]',
            )}
          />
          <span className="text-[12px] text-[var(--color-text-muted)] flex-none">—</span>
          <input
            type="number"
            placeholder={isRTL ? 'إلى' : 'Max'}
            value={draft.maxPrice ?? ''}
            min={0}
            onChange={e => setDraft(d => ({
              ...d,
              maxPrice: e.target.value ? Number(e.target.value) : undefined,
            }))}
            className={cn(
              'w-full h-9 px-2.5 rounded-[8px]',
              'border border-[var(--color-surface-border)]',
              'text-[13px] text-[var(--color-text-primary)]',
              'bg-white placeholder:text-[var(--color-text-muted)]',
              'focus:outline-none focus:ring-1 focus:ring-[var(--color-text-primary)]',
            )}
          />
        </div>
        {/* Desktop: apply price on blur */}
        <button
          onClick={() => {
            if (typeof window !== 'undefined' && window.innerWidth >= 768) {
              applyFilters(draft);
            }
          }}
          className="hidden md:block mt-2 text-[12px] font-semibold text-[var(--color-text-primary)] underline underline-offset-2 hover:opacity-70 transition-opacity"
        >
          {isRTL ? 'تطبيق' : 'Appliquer'}
        </button>
      </FilterSection>

      {/* Badges */}
      <FilterSection label={isRTL ? 'عروض' : 'Offres'} defaultOpen={false}>
        <div className="flex flex-col gap-2 pb-1">
          {[
            { key: 'onSale', fr: 'En promotion',  ar: 'عروض وتخفيضات' },
            { key: 'isNew',  fr: 'Nouveautés',    ar: 'منتجات جديدة'  },
          ].map(({ key, fr, ar }) => {
            const checked = key === 'onSale' ? draft.onSale : draft.isNew;
            return (
              <label
                key={key}
                className={cn(
                  'flex items-center gap-3 cursor-pointer group',
                  isRTL && 'flex-row-reverse',
                )}
              >
                <input
                  type="checkbox"
                  checked={!!checked}
                  onChange={e => {
                    const next = { ...draft, [key]: e.target.checked };
                    setDraft(next);
                    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
                      applyFilters(next);
                    }
                  }}
                  className="sr-only"
                />
                <span
                  className={cn(
                    'w-[16px] h-[16px] rounded-[4px] border-2 flex-none',
                    'transition-all duration-150 flex items-center justify-center',
                    checked
                      ? 'border-[var(--color-text-primary)] bg-[var(--color-text-primary)]'
                      : 'border-[var(--color-surface-border)] group-hover:border-[var(--color-text-muted)]',
                  )}
                >
                  {checked && (
                    <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
                      <path d="M1 3.5L3.5 6L8 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </span>
                <span className="text-[13px] text-[var(--color-text-primary)]">
                  {isRTL ? ar : fr}
                </span>
              </label>
            );
          })}
        </div>
      </FilterSection>

      {/* Reset */}
      {hasActiveFilters && (
        <button
          onClick={resetFilters}
          className="mt-4 text-[12px] font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors underline underline-offset-2"
        >
          {isRTL ? 'إعادة ضبط الفلاتر' : 'Réinitialiser les filtres'}
        </button>
      )}
    </div>
  );

  return (
    <>
      {/* ── Desktop sidebar ── */}
      <aside className="hidden md:block w-[200px] lg:w-[220px] flex-none">
        <div className="sticky top-[80px]">
          <div className={cn(
            'flex items-center justify-between mb-1',
            isRTL && 'flex-row-reverse',
          )}>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--color-text-muted)]">
              {isRTL ? 'الفلاتر' : 'Filtres'}
            </h2>
            {total != null && (
              <span className="text-[11px] text-[var(--color-text-muted)] tabular-nums">
                {total} {isRTL ? 'منتج' : total === 1 ? 'produit' : 'produits'}
              </span>
            )}
          </div>
          <FilterPanelContent />
        </div>
      </aside>

      {/* ── Mobile: floating filter button ── */}
      <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
        <button
          onClick={() => setMobileOpen(true)}
          className={cn(
            'pointer-events-auto',
            'inline-flex items-center gap-2',
            'h-11 px-5 rounded-full',
            'bg-[var(--color-text-primary)] text-white',
            'text-[13px] font-bold',
            'shadow-[0_4px_20px_rgba(0,0,0,0.22)]',
            'active:scale-95 transition-transform duration-150',
          )}
        >
          <SlidersHorizontal size={15} strokeWidth={2.5} />
          {isRTL ? 'الفلاتر' : 'Filtres'}
          {hasActiveFilters && (
            <span className="w-[18px] h-[18px] rounded-full bg-white text-[var(--color-text-primary)] text-[10px] font-black flex items-center justify-center -mr-1">
              !
            </span>
          )}
        </button>
      </div>

      {/* ── Mobile: bottom drawer ── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden fixed inset-0 z-40 bg-black/40"
              onClick={() => setMobileOpen(false)}
            />

            {/* Drawer */}
            <motion.div
              key="drawer"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.32, ease: [0.21, 0.47, 0.32, 0.98] }}
              className={cn(
                'md:hidden fixed bottom-0 left-0 right-0 z-50',
                'bg-white rounded-t-[22px]',
                'max-h-[82svh] overflow-y-auto',
                'pb-[env(safe-area-inset-bottom)]',
              )}
            >
              {/* Handle */}
              <div className="flex justify-center pt-3 pb-1">
                <div className="w-10 h-[4px] rounded-full bg-[var(--color-surface-border)]" />
              </div>

              {/* Header */}
              <div className={cn(
                'flex items-center justify-between px-5 py-3',
                isRTL && 'flex-row-reverse',
              )}>
                <h2 className="text-[16px] font-black text-[var(--color-text-primary)]">
                  {isRTL ? 'الفلاتر والترتيب' : 'Filtres & Tri'}
                </h2>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]"
                  aria-label="Fermer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Filter content */}
              <div className="px-5 pb-2">
                <FilterPanelContent />
              </div>

              {/* Apply button — mobile only */}
              <div className="sticky bottom-0 px-5 pt-3 pb-5 bg-white border-t border-[var(--color-surface-border)] mt-4">
                <button
                  onClick={() => applyFilters(draft)}
                  className={cn(
                    'w-full h-12 rounded-[12px]',
                    'bg-[var(--color-text-primary)] text-white',
                    'text-[14px] font-bold',
                    'active:scale-[0.98] transition-transform duration-150',
                  )}
                >
                  {isRTL ? 'تطبيق الفلاتر' : 'Appliquer les filtres'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

