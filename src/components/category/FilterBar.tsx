'use client';

/**
 * FilterBar — Remo.ma horizontal sticky filter bar.
 *
 * Replaces the left sidebar with a scannable, thumb-friendly pill bar that
 * stays attached just below the main nav. Filters apply immediately (URL param
 * navigation). Active filters surface as dismissible chips below the pills.
 *
 * Desktop + Mobile: same bar, horizontal scroll on narrow viewports.
 */

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, X, SlidersHorizontal } from 'lucide-react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';

// ─── Types ────────────────────────────────────────────────────────────────────

export type SortOption =
  | 'default'
  | 'price_asc'
  | 'price_desc'
  | 'newest'
  | 'popularity'
  | 'rating';

interface FilterBarProps {
  isRTL:  boolean;
  locale: string;
  total?: number;
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const SORT_OPTIONS: { value: SortOption; fr: string; ar: string }[] = [
  { value: 'default',    fr: 'Pertinence',         ar: 'الأكثر صلة'     },
  { value: 'newest',     fr: 'Nouveautés',          ar: 'الأحدث'         },
  { value: 'popularity', fr: 'Popularité',          ar: 'الأكثر شعبية'   },
  { value: 'price_asc',  fr: 'Prix: croissant',     ar: 'السعر: الأدنى'  },
  { value: 'price_desc', fr: 'Prix: décroissant',   ar: 'السعر: الأعلى'  },
  { value: 'rating',     fr: 'Mieux notés',         ar: 'الأعلى تقييماً' },
];

// ─── Pill ─────────────────────────────────────────────────────────────────────

function Pill({
  active,
  children,
  onClick,
  className,
}: {
  active?:    boolean;
  children:   React.ReactNode;
  onClick?:   () => void;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 flex-none',
        'h-10 px-3.5 rounded-full',
        'text-[12.5px] font-semibold whitespace-nowrap',
        'border transition-all duration-150 select-none',
        active
          ? 'bg-[var(--color-text-primary)] text-white border-[var(--color-text-primary)]'
          : 'bg-white text-[var(--color-text-primary)] border-[var(--color-surface-border)] hover:border-[var(--color-text-muted)]',
        className,
      )}
    >
      {children}
    </button>
  );
}

// ─── Dropdown ─────────────────────────────────────────────────────────────────

function Dropdown({
  trigger,
  children,
  open,
  onClose,
  align = 'left',
}: {
  trigger:   React.ReactNode;
  children:  React.ReactNode;
  open:      boolean;
  onClose:   () => void;
  align?:    'left' | 'right';
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open, onClose]);

  return (
    <div ref={ref} className="relative flex-none">
      {trigger}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.14, ease: [0.21, 0.47, 0.32, 0.98] as [number,number,number,number] }}
            className={cn(
              'absolute top-[calc(100%+6px)] z-40',
              'bg-white rounded-[14px]',
              'border border-[var(--color-surface-border)]',
              'shadow-[0_8px_32px_rgba(0,0,0,0.10)]',
              'min-w-[200px] overflow-hidden',
              align === 'right' ? 'right-0' : 'left-0',
            )}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Active chip ──────────────────────────────────────────────────────────────

function ActiveChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      onClick={onRemove}
      className={cn(
        'inline-flex items-center gap-1.5 flex-none',
        'h-7 px-2.5 rounded-full',
        'bg-[var(--color-surface-muted)] border border-[var(--color-surface-border)]',
        'text-[11.5px] font-medium text-[var(--color-text-primary)]',
        'hover:bg-[var(--color-surface-border)] transition-colors duration-150',
      )}
    >
      {label}
      <X size={10} strokeWidth={3} />
    </button>
  );
}

// ─── FilterBar ────────────────────────────────────────────────────────────────

export default function FilterBar({ isRTL, total }: FilterBarProps) {
  const router       = useRouter();
  const pathname     = usePathname();
  const searchParams = useSearchParams();

  const currentSort   = (searchParams.get('sort') ?? 'default') as SortOption;
  const currentOnSale = searchParams.get('sale') === '1';
  const currentIsNew  = searchParams.get('new')  === '1';
  const currentMin    = searchParams.get('min');
  const currentMax    = searchParams.get('max');

  const [sortOpen,  setSortOpen]  = useState(false);
  const [priceOpen, setPriceOpen] = useState(false);
  const [minDraft,  setMinDraft]  = useState(currentMin ?? '');
  const [maxDraft,  setMaxDraft]  = useState(currentMax ?? '');

  // Sync draft when URL changes (browser back/forward)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMinDraft(searchParams.get('min') ?? '');
    setMaxDraft(searchParams.get('max') ?? '');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString()]);

  // ── Helpers ──────────────────────────────────────────────────────────────

  const pushParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) =>
      v === null ? params.delete(k) : params.set(k, v)
    );
    params.delete('page');
    router.push(`${pathname}?${params.toString()}`);
  };

  const setSort = (s: SortOption) => {
    pushParams({ sort: s === 'default' ? null : s });
    setSortOpen(false);
  };

  const toggleOnSale = () => pushParams({ sale: currentOnSale ? null : '1' });
  const toggleIsNew  = () => pushParams({ new:  currentIsNew  ? null : '1' });

  const applyPrice = () => {
    pushParams({ min: minDraft || null, max: maxDraft || null });
    setPriceOpen(false);
  };

  const clearPrice = () => {
    setMinDraft('');
    setMaxDraft('');
    pushParams({ min: null, max: null });
    setPriceOpen(false);
  };

  const resetAll = () => router.push(pathname);

  // ── Derived ──────────────────────────────────────────────────────────────

  const hasPriceFilter   = !!currentMin || !!currentMax;
  const hasActiveFilters = currentSort !== 'default' || currentOnSale || currentIsNew || hasPriceFilter;
  const sortLabel        = SORT_OPTIONS.find(o => o.value === currentSort);
  const priceLabel       = hasPriceFilter
    ? `${currentMin ?? '0'}–${currentMax ?? '∞'} DH`
    : (isRTL ? 'السعر' : 'Prix');

  return (
    <div className="sticky top-[60px] z-30 bg-white/95 backdrop-blur-sm border-b border-[var(--color-surface-border)]">
      <div className="container-remo">

        {/* ── Pill row ── */}
        <div className="relative">
          {/* Scroll hint — right fade (hidden once count label is visible) */}
          <div
            className="absolute right-0 top-0 bottom-0 w-8 pointer-events-none z-10"
            style={{ background: 'linear-gradient(to left, var(--color-bg) 0%, transparent 100%)' }}
            aria-hidden="true"
          />
        <div className={cn(
          'flex items-center gap-2 py-3',
          'overflow-x-auto scrollbar-none',
          isRTL && 'flex-row-reverse',
        )}>

          {/* ── Sort dropdown ── */}
          <Dropdown
            open={sortOpen}
            onClose={() => setSortOpen(false)}
            trigger={
              <Pill
                active={currentSort !== 'default'}
                onClick={() => { setSortOpen(o => !o); setPriceOpen(false); }}
              >
                <SlidersHorizontal size={13} strokeWidth={2.5} />
                {isRTL ? (sortLabel?.ar ?? 'الترتيب') : (sortLabel?.fr ?? 'Trier')}
                <ChevronDown
                  size={12}
                  strokeWidth={2.5}
                  className={cn('transition-transform duration-150', sortOpen && 'rotate-180')}
                />
              </Pill>
            }
          >
            <div className="py-1.5">
              {SORT_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setSort(opt.value)}
                  className={cn(
                    'w-full px-4 py-2.5 flex items-center justify-between gap-4',
                    'text-[13px] transition-colors duration-100',
                    currentSort === opt.value
                      ? 'font-semibold text-[var(--color-text-primary)] bg-[var(--color-surface-muted)]'
                      : 'text-[var(--color-text-primary)] hover:bg-[var(--color-surface-muted)]',
                    isRTL && 'flex-row-reverse text-right',
                  )}
                >
                  <span>{isRTL ? opt.ar : opt.fr}</span>
                  {currentSort === opt.value && (
                    <svg width="12" height="9" viewBox="0 0 12 9" fill="none">
                      <path d="M1 4L4.5 7.5L11 1" stroke="currentColor" strokeWidth="1.8"
                        strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
          </Dropdown>

          {/* Separator */}
          <div className="w-px h-5 bg-[var(--color-surface-border)] flex-none mx-0.5" aria-hidden="true" />

          {/* ── Price dropdown ── */}
          <Dropdown
            open={priceOpen}
            onClose={() => setPriceOpen(false)}
            trigger={
              <Pill
                active={hasPriceFilter}
                onClick={() => { setPriceOpen(o => !o); setSortOpen(false); }}
              >
                {priceLabel}
                <ChevronDown
                  size={12}
                  strokeWidth={2.5}
                  className={cn('transition-transform duration-150', priceOpen && 'rotate-180')}
                />
              </Pill>
            }
          >
            <div className="p-4 flex flex-col gap-3 min-w-[240px]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">
                {isRTL ? 'نطاق السعر (DH)' : 'Fourchette de prix (DH)'}
              </p>
              <div className={cn('flex items-center gap-2', isRTL && 'flex-row-reverse')}>
                <input
                  type="number"
                  placeholder={isRTL ? 'من' : 'Min'}
                  value={minDraft}
                  min={0}
                  onChange={e => setMinDraft(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && applyPrice()}
                  className={cn(
                    'w-full h-9 px-2.5 rounded-[8px]',
                    'border border-[var(--color-surface-border)]',
                    'text-[13px] text-[var(--color-text-primary)]',
                    'bg-white placeholder:text-[var(--color-text-subtle)]',
                    'focus:outline-none focus:ring-1 focus:ring-[var(--color-text-primary)]',
                    isRTL && 'text-right',
                  )}
                />
                <span className="text-[12px] text-[var(--color-text-muted)] flex-none">—</span>
                <input
                  type="number"
                  placeholder={isRTL ? 'إلى' : 'Max'}
                  value={maxDraft}
                  min={0}
                  onChange={e => setMaxDraft(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && applyPrice()}
                  className={cn(
                    'w-full h-9 px-2.5 rounded-[8px]',
                    'border border-[var(--color-surface-border)]',
                    'text-[13px] text-[var(--color-text-primary)]',
                    'bg-white placeholder:text-[var(--color-text-subtle)]',
                    'focus:outline-none focus:ring-1 focus:ring-[var(--color-text-primary)]',
                    isRTL && 'text-right',
                  )}
                />
              </div>
              <button
                onClick={applyPrice}
                className="w-full h-10 rounded-[10px] bg-[var(--color-text-primary)] text-white text-[13px] font-bold hover:opacity-85 transition-opacity duration-150"
              >
                {isRTL ? 'تطبيق' : 'Appliquer'}
              </button>
              {hasPriceFilter && (
                <button
                  onClick={clearPrice}
                  className="text-[11.5px] text-center text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
                >
                  {isRTL ? 'حذف نطاق السعر' : 'Effacer le prix'}
                </button>
              )}
            </div>
          </Dropdown>

          {/* ── En promo ── */}
          <Pill active={currentOnSale} onClick={toggleOnSale}>
            {isRTL ? 'عروض' : 'En promo'}
            {currentOnSale && <X size={11} strokeWidth={3} />}
          </Pill>

          {/* ── Nouveau ── */}
          <Pill active={currentIsNew} onClick={toggleIsNew}>
            {isRTL ? 'جديد' : 'Nouveau'}
            {currentIsNew && <X size={11} strokeWidth={3} />}
          </Pill>

          {/* Spacer */}
          <div className="flex-1 min-w-4" />

          {/* Product count */}
          {total != null && (
            <span className="flex-none text-[11.5px] text-[var(--color-text-subtle)] tabular-nums whitespace-nowrap">
              {total}{isRTL ? ' منتج' : ` ${total === 1 ? 'produit' : 'produits'}`}
            </span>
          )}
        </div>

        </div>{/* end scroll wrapper */}

        {/* ── Active filter chips ── */}
        {hasActiveFilters && (
          <div className={cn(
            'flex items-center gap-2 pb-2.5 overflow-x-auto scrollbar-none',
            isRTL && 'flex-row-reverse',
          )}>
            {currentSort !== 'default' && (
              <ActiveChip
                label={isRTL ? (sortLabel?.ar ?? '') : (sortLabel?.fr ?? '')}
                onRemove={() => setSort('default')}
              />
            )}
            {hasPriceFilter && (
              <ActiveChip label={priceLabel} onRemove={clearPrice} />
            )}
            {currentOnSale && (
              <ActiveChip
                label={isRTL ? 'عروض' : 'En promo'}
                onRemove={toggleOnSale}
              />
            )}
            {currentIsNew && (
              <ActiveChip
                label={isRTL ? 'جديد' : 'Nouveau'}
                onRemove={toggleIsNew}
              />
            )}
            <button
              onClick={resetAll}
              className="flex-none text-[11.5px] font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors duration-150 underline underline-offset-2 ml-1"
            >
              {isRTL ? 'مسح الكل' : 'Tout effacer'}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
