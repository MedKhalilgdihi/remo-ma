'use client';

import { useState } from 'react';
import { X, ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';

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
  isRTL:   boolean;
  locale:  string;
  total?:  number;
}

const SORT_OPTIONS: { value: SortOption; fr: string; ar: string }[] = [
  { value: 'default',    fr: 'Pertinence',        ar: 'الأكثر صلة'    },
  { value: 'newest',     fr: 'Nouveautés',         ar: 'الأحدث'        },
  { value: 'popularity', fr: 'Popularité',         ar: 'الأكثر شعبية'  },
  { value: 'price_asc',  fr: 'Prix croissant',     ar: 'السعر: الأدنى'  },
  { value: 'price_desc', fr: 'Prix décroissant',   ar: 'السعر: الأعلى' },
  { value: 'rating',     fr: 'Mieux notés',        ar: 'الأعلى تقييمًا'},
];

// ── Collapsible section wrapper ───────────────────────────────────────────────

function FilterSection({ label, children, defaultOpen = true }: {
  label: string; children: React.ReactNode; defaultOpen?: boolean;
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
            exit={{ height: 0, opacity: 0 }}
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

// ── FilterPanel — stable component, defined outside any render scope ──────────
//
// Receives initial values from the URL-derived parent state.
// The parent passes key={searchParams.toString()} so React automatically
// unmounts + remounts (and re-initialises state) whenever the URL changes.
// This replaces the useEffect(() => { setDraft(...) }, [searchParams]) pattern.

interface FilterPanelProps {
  isRTL:            boolean;
  initialSort:      SortOption;
  initialMinPrice?: number;
  initialMaxPrice?: number;
  initialOnSale:    boolean;
  initialIsNew:     boolean;
  onApply:          (state: FilterState) => void;
  onReset:          () => void;
  hasActiveFilters: boolean;
}

function FilterPanel({
  isRTL,
  initialSort,
  initialMinPrice,
  initialMaxPrice,
  initialOnSale,
  initialIsNew,
  onApply,
  onReset,
  hasActiveFilters,
}: FilterPanelProps) {
  // Lazy initialisation from props — no sync-from-URL effect needed.
  // State is reset automatically via key-based remount when the URL changes.
  const [draft, setDraft] = useState<FilterState>(() => ({
    sortBy:   initialSort,
    minPrice: initialMinPrice,
    maxPrice: initialMaxPrice,
    onSale:   initialOnSale,
    isNew:    initialIsNew,
  }));

  const applyIfDesktop = (next: FilterState) => {
    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
      onApply(next);
    }
  };

  return (
    <div className="flex flex-col gap-0">

      <FilterSection label={isRTL ? 'الترتيب' : 'Trier par'}>
        <div className="flex flex-col gap-1 pb-1">
          {SORT_OPTIONS.map(opt => (
            <label
              key={opt.value}
              className={cn('flex items-center gap-3 py-1.5 cursor-pointer group', isRTL && 'flex-row-reverse')}
            >
              <input
                type="radio"
                name="sort"
                value={opt.value}
                checked={draft.sortBy === opt.value}
                onChange={() => {
                  const next = { ...draft, sortBy: opt.value };
                  setDraft(next);
                  applyIfDesktop(next);
                }}
                className="sr-only"
              />
              <span className={cn(
                'w-[16px] h-[16px] rounded-full border-2 flex-none',
                'transition-all duration-150 relative',
                draft.sortBy === opt.value
                  ? 'border-[var(--color-text-primary)] bg-[var(--color-text-primary)]'
                  : 'border-[var(--color-surface-border)] group-hover:border-[var(--color-text-muted)]',
              )}>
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
              'w-full h-9 px-2.5 rounded-[var(--radius-sm)]',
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
              'w-full h-9 px-2.5 rounded-[var(--radius-sm)]',
              'border border-[var(--color-surface-border)]',
              'text-[13px] text-[var(--color-text-primary)]',
              'bg-white placeholder:text-[var(--color-text-muted)]',
              'focus:outline-none focus:ring-1 focus:ring-[var(--color-text-primary)]',
            )}
          />
        </div>
        <button
          onClick={() => applyIfDesktop(draft)}
          className="hidden md:block mt-2 text-[12px] font-semibold text-[var(--color-text-primary)] underline underline-offset-2 hover:opacity-70 transition-opacity"
        >
          {isRTL ? 'تطبيق' : 'Appliquer'}
        </button>
      </FilterSection>

      <FilterSection label={isRTL ? 'عروض' : 'Offres'} defaultOpen={false}>
        <div className="flex flex-col gap-2 pb-1">
          {([
            { key: 'onSale', fr: 'En promotion', ar: 'عروض وتخفيضات' },
            { key: 'isNew',  fr: 'Nouveautés',   ar: 'منتجات جديدة'  },
          ] as const).map(({ key, fr, ar }) => {
            const checked = key === 'onSale' ? draft.onSale : draft.isNew;
            return (
              <label
                key={key}
                className={cn('flex items-center gap-3 cursor-pointer group', isRTL && 'flex-row-reverse')}
              >
                <input
                  type="checkbox"
                  checked={!!checked}
                  onChange={e => {
                    const next = { ...draft, [key]: e.target.checked };
                    setDraft(next);
                    applyIfDesktop(next);
                  }}
                  className="sr-only"
                />
                <span className={cn(
                  'w-[16px] h-[16px] rounded-[4px] border-2 flex-none',
                  'transition-all duration-150 flex items-center justify-center',
                  checked
                    ? 'border-[var(--color-text-primary)] bg-[var(--color-text-primary)]'
                    : 'border-[var(--color-surface-border)] group-hover:border-[var(--color-text-muted)]',
                )}>
                  {checked && (
                    <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
                      <path
                        d="M1 3.5L3.5 6L8 1"
                        stroke="white"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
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

      {hasActiveFilters && (
        <button
          onClick={onReset}
          className="mt-4 text-[12px] font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors underline underline-offset-2"
        >
          {isRTL ? 'إعادة ضبط الفلاتر' : 'Réinitialiser les filtres'}
        </button>
      )}

      {/* Mobile-only apply button is rendered by the parent drawer */}
      <input type="hidden" data-draft={JSON.stringify(draft)} id="filter-draft-signal" />
    </div>
  );
}

// ── FilterSidebar — orchestrates URL state and renders FilterPanel ─────────────

export default function FilterSidebar({ isRTL, locale, total }: FilterSidebarProps) {
  void locale;
  const router       = useRouter();
  const pathname     = usePathname();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Derive current filter values from URL (no useState needed — pure derivation)
  const currentSort     = (searchParams.get('sort') ?? 'default') as SortOption;
  const currentMinPrice = searchParams.get('min') ? Number(searchParams.get('min')) : undefined;
  const currentMaxPrice = searchParams.get('max') ? Number(searchParams.get('max')) : undefined;
  const currentOnSale   = searchParams.get('sale') === '1';
  const currentIsNew    = searchParams.get('new')  === '1';
  const paramsKey       = searchParams.toString();

  const hasActiveFilters =
    currentSort !== 'default' || currentMinPrice != null ||
    currentMaxPrice != null   || currentOnSale   || currentIsNew;

  const applyFilters = (state: FilterState) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('sort', state.sortBy);
    if (state.minPrice != null) params.set('min', String(state.minPrice));
    else params.delete('min');
    if (state.maxPrice != null) params.set('max', String(state.maxPrice));
    else params.delete('max');
    state.onSale ? params.set('sale', '1') : params.delete('sale');
    state.isNew  ? params.set('new',  '1') : params.delete('new');
    params.delete('page');
    router.push(`${pathname}?${params.toString()}`);
    setMobileOpen(false);
  };

  const resetFilters = () => { router.push(pathname); setMobileOpen(false); };

  // Shared props for both desktop and mobile panels.
  // The key prop on FilterPanel drives automatic state reset when the URL changes —
  // no useEffect + setDraft required.
  const panelProps: FilterPanelProps = {
    isRTL,
    initialSort:      currentSort,
    initialMinPrice:  currentMinPrice,
    initialMaxPrice:  currentMaxPrice,
    initialOnSale:    currentOnSale,
    initialIsNew:     currentIsNew,
    onApply:          applyFilters,
    onReset:          resetFilters,
    hasActiveFilters,
  };

  return (
    <>
      {/* ── Desktop sidebar ── */}
      <aside className="hidden md:block w-[200px] lg:w-[220px] flex-none">
        <div className="sticky top-[80px]">
          <div className={cn('flex items-center justify-between mb-1', isRTL && 'flex-row-reverse')}>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--color-text-muted)]">
              {isRTL ? 'الفلاتر' : 'Filtres'}
            </h2>
            {total != null && (
              <span className="text-[11px] text-[var(--color-text-muted)] tabular-nums">
                {total} {isRTL ? 'منتج' : total === 1 ? 'produit' : 'produits'}
              </span>
            )}
          </div>
          {/* key resets FilterPanel state whenever the URL changes */}
          <FilterPanel key={paramsKey} {...panelProps} />
        </div>
      </aside>

      {/* ── Mobile FAB ── */}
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

      {/* ── Mobile bottom drawer ── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden fixed inset-0 z-40 bg-black/40"
              onClick={() => setMobileOpen(false)}
            />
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
              <div className="flex justify-center pt-3 pb-1">
                <div className="w-10 h-[4px] rounded-full bg-[var(--color-surface-border)]" />
              </div>
              <div className={cn('flex items-center justify-between px-5 py-3', isRTL && 'flex-row-reverse')}>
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
              <div className="px-5 pb-2">
                {/* key ensures this panel also resets when the URL changes */}
                <FilterPanel key={paramsKey} {...panelProps} />
              </div>
              <div className="sticky bottom-0 px-5 pt-3 pb-5 bg-white border-t border-[var(--color-surface-border)] mt-4">
                <button
                  onClick={() => {
                    // Read draft from the hidden signal element
                    const el = document.getElementById('filter-draft-signal') as HTMLInputElement | null;
                    if (el?.dataset.draft) {
                      applyFilters(JSON.parse(el.dataset.draft) as FilterState);
                    }
                  }}
                  className={cn(
                    'w-full h-12 rounded-[var(--radius-md)]',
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
