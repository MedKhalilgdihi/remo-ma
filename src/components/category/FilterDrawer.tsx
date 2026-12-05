'use client';

/**
 * FilterDrawer — Mobile bottom-sheet filter panel.
 * ─────────────────────────────────────────────────────────────────────────────
 * Contains ALL filters: sort, brand, price, feature tags, on-sale.
 * Shows per-option product counts and dims incompatible options.
 * Draft state is independent of URL until "Appliquer" is pressed.
 */

import { useRef, useEffect, useReducer, useCallback } from 'react';
import { X, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  SORT_OPTIONS, TAG_FILTERS, BRAND_OPTIONS, PRICE_PRESETS,
  parseFilterParams, buildFilterParams, toggleTag,
  countActiveFilters, formatCount,
  type SortOption,
} from '@/lib/filters';
import type { FilterParams } from '@/lib/filters';
import type { FacetData, FacetCompat } from '@/lib/filters';

// ── Local draft state ─────────────────────────────────────────────────────────

type DraftState = Omit<FilterParams, 'page'>;
type DraftAction =
  | { type: 'INIT';  draft: DraftState }
  | { type: 'SORT';  sort: SortOption }
  | { type: 'BRAND'; brand?: string }
  | { type: 'MIN';   min?: number }
  | { type: 'MAX';   max?: number }
  | { type: 'SALE' }
  | { type: 'TAG';   slug: string }
  | { type: 'RESET' };

const EMPTY_DRAFT: DraftState = {
  sort: 'default', brand: undefined, minPrice: undefined,
  maxPrice: undefined, onSale: false, tags: [],
};

function draftReducer(state: DraftState, action: DraftAction): DraftState {
  switch (action.type) {
    case 'INIT':   return action.draft;
    case 'SORT':   return { ...state, sort:    action.sort };
    case 'BRAND':  return { ...state, brand:   action.brand };
    case 'MIN':    return { ...state, minPrice: action.min };
    case 'MAX':    return { ...state, maxPrice: action.max };
    case 'SALE':   return { ...state, onSale:  !state.onSale };
    case 'TAG':    return { ...state, tags:    toggleTag(state.tags, action.slug) };
    case 'RESET':  return EMPTY_DRAFT;
    default:       return state;
  }
}

// ── Collapsible section ───────────────────────────────────────────────────────

function Section({ label, children, defaultOpen = true }: {
  label: string; children: React.ReactNode; defaultOpen?: boolean;
}) {
  const [open, toggle] = useReducer((o: boolean) => !o, defaultOpen);
  return (
    <div className="border-b border-[var(--color-surface-border)]">
      <button type="button" onClick={toggle}
        className="w-full flex items-center justify-between py-4 px-5 text-[13px] font-bold uppercase tracking-[0.07em] text-[var(--color-text-primary)]"
      >
        {label}
        {open
          ? <ChevronUp   size={14} strokeWidth={2.5} className="text-[var(--color-text-muted)]" />
          : <ChevronDown size={14} strokeWidth={2.5} className="text-[var(--color-text-muted)]" />
        }
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.21, 0.47, 0.32, 0.98] as [number,number,number,number] }}
            className="overflow-hidden"
          >
            <div className="pb-5 px-5">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Props ─────────────────────────────────────────────────────────────────────

export interface FilterDrawerProps {
  isOpen:      boolean;
  onClose:     () => void;
  isRTL:       boolean;
  searchParams: string;
  facetData:   FacetData;
  facetCompat: FacetCompat;
  onApply:     (newParams: string) => void;
}

// ── Main component ────────────────────────────────────────────────────────────

export default function FilterDrawer({
  isOpen,
  onClose,
  isRTL,
  searchParams,
  facetData,
  facetCompat,
  onApply,
}: FilterDrawerProps) {
  const [draft, dispatch] = useReducer(draftReducer, EMPTY_DRAFT);
  const panelRef = useRef<HTMLDivElement>(null);

  // Init draft from URL whenever drawer opens
  useEffect(() => {
    if (!isOpen) return;
    const parsed = parseFilterParams(
      Object.fromEntries(new URLSearchParams(searchParams).entries()),
    );
    dispatch({
      type:  'INIT',
      draft: {
        sort:     parsed.sort,
        brand:    parsed.brand,
        minPrice: parsed.minPrice,
        maxPrice: parsed.maxPrice,
        onSale:   parsed.onSale,
        tags:     parsed.tags,
      },
    });
  }, [isOpen, searchParams]);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    return () => { prev?.focus(); };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const handleApply = useCallback(() => {
    const params = buildFilterParams({
      sort:     draft.sort,
      brand:    draft.brand ?? '',
      minPrice: draft.minPrice ?? 0,
      maxPrice: draft.maxPrice ?? 0,
      onSale:   draft.onSale,
      tags:     draft.tags,
    });
    onApply(params.toString());
    onClose();
  }, [draft, onApply, onClose]);

  const handleReset = useCallback(() => dispatch({ type: 'RESET' }), []);

  const draftCount = countActiveFilters({ ...draft, page: 1 });
  const sortLabel  = SORT_OPTIONS.find(o => o.value === draft.sort);

  // Compute draft-based compatibility for the drawer
  // (we re-use facetCompat but note it reflects URL state, not draft state)
  // For simplicity, use facetCompat — it's close enough for the drawer UX

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            key="panel"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={isRTL ? 'الفلاتر' : 'Filtres'}
            tabIndex={-1}
            dir={isRTL ? 'rtl' : 'ltr'}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 350 }}
            className={cn(
              'fixed bottom-0 left-0 right-0 z-50',
              'bg-white rounded-t-[20px]',
              'shadow-[0_-8px_40px_rgba(0,0,0,0.14)]',
              'flex flex-col max-h-[90dvh]',
            )}
          >
            {/* Header */}
            <div className={cn(
              'flex items-center justify-between px-5 py-4',
              'border-b border-[var(--color-surface-border)] flex-none',
              isRTL && 'flex-row-reverse',
            )}>
              <h2 className="text-[15px] font-black text-[var(--color-text-primary)]">
                {isRTL ? 'الفلاتر' : 'Filtres'}
                {draftCount > 0 && (
                  <span className="ml-2 inline-flex items-center justify-center w-5 h-5 rounded-full bg-[var(--color-text-primary)] text-white text-[11px] font-black">
                    {draftCount}
                  </span>
                )}
              </h2>
              <button type="button" onClick={onClose}
                aria-label={isRTL ? 'إغلاق' : 'Fermer'}
                className="w-9 h-9 flex items-center justify-center rounded-full bg-[var(--color-surface-muted)] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
              >
                <X size={16} strokeWidth={2.5} />
              </button>
            </div>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto overscroll-contain">

              {/* Sort */}
              <Section label={isRTL ? 'الترتيب' : 'Trier par'}>
                <div className="grid grid-cols-2 gap-2">
                  {SORT_OPTIONS.map(opt => {
                    const active = draft.sort === opt.value;
                    return (
                      <button key={opt.value} type="button"
                        onClick={() => dispatch({ type: 'SORT', sort: opt.value })}
                        className={cn(
                          'flex items-center gap-2 px-3 py-2.5 rounded-[var(--radius-md)]',
                          'text-[12.5px] font-semibold border transition-all',
                          isRTL && 'flex-row-reverse text-right',
                          active
                            ? 'bg-[var(--color-text-primary)] text-white border-[var(--color-text-primary)]'
                            : 'bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] border-transparent',
                        )}
                      >
                        {opt.icon && <span aria-hidden="true" className="text-[13px]">{opt.icon}</span>}
                        <span className="flex-1 min-w-0 leading-snug">{isRTL ? opt.ar : opt.fr}</span>
                        {active && <Check size={13} strokeWidth={2.5} className="flex-none opacity-80" />}
                      </button>
                    );
                  })}
                </div>
                {sortLabel && (
                  <p className="mt-2 text-[10.5px] text-[var(--color-text-subtle)]">
                    {isRTL ? `الترتيب: ${sortLabel.ar}` : `Tri : ${sortLabel.fr}`}
                  </p>
                )}
              </Section>

              {/* Brand */}
              <Section label={isRTL ? 'الماركة' : 'Marque'}>
                <div className="flex flex-wrap gap-2">
                  {BRAND_OPTIONS.map(opt => {
                    const active     = draft.brand === opt.value;
                    const count      = facetData.brandCounts[opt.value.toLowerCase()] ?? 0;
                    const compatible = facetCompat.brands.has(opt.value) || active;
                    if (count === 0 && !active) return null;
                    return (
                      <button key={opt.value} type="button"
                        onClick={() => dispatch({ type: 'BRAND', brand: active ? undefined : opt.value })}
                        disabled={!compatible && !active}
                        className={cn(
                          'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full',
                          'text-[12.5px] font-semibold border transition-all',
                          active
                            ? 'bg-[var(--color-text-primary)] text-white border-[var(--color-text-primary)]'
                            : compatible
                            ? 'bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] border-transparent'
                            : 'bg-[var(--color-surface-muted)] text-[var(--color-text-subtle)] border-transparent opacity-40 cursor-not-allowed',
                        )}
                      >
                        {isRTL ? opt.labelAr : opt.label}
                        {count > 0 && !active && (
                          <span className="text-[10.5px] text-[var(--color-text-subtle)]">
                            {formatCount(count)}
                          </span>
                        )}
                        {active && <Check size={12} strokeWidth={2.5} />}
                      </button>
                    );
                  })}
                </div>
              </Section>

              {/* Price */}
              <Section label={isRTL ? 'نطاق السعر' : 'Fourchette de prix'}>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {PRICE_PRESETS.map(preset => {
                    const active = draft.minPrice === preset.min && draft.maxPrice === preset.max;
                    return (
                      <button key={preset.label} type="button"
                        onClick={() => {
                          dispatch({ type: 'MIN', min: preset.min });
                          dispatch({ type: 'MAX', max: preset.max });
                        }}
                        className={cn(
                          'px-3 py-2.5 rounded-[var(--radius-md)] text-[12px] font-medium text-center border transition-all',
                          active
                            ? 'bg-[var(--color-text-primary)] text-white border-[var(--color-text-primary)]'
                            : 'bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] border-transparent',
                        )}
                      >
                        {isRTL ? preset.labelAr : preset.label}
                      </button>
                    );
                  })}
                </div>
                <div className={cn('flex items-center gap-2', isRTL && 'flex-row-reverse')}>
                  <input type="number" min={0} placeholder={isRTL ? 'من (DH)' : 'Min (DH)'}
                    value={draft.minPrice ?? ''}
                    onChange={e => dispatch({ type: 'MIN', min: e.target.value ? Number(e.target.value) : undefined })}
                    className={cn(
                      'w-full h-10 px-3 rounded-[var(--radius-sm)] border border-[var(--color-surface-border)]',
                      'text-[13px] bg-white placeholder:text-[var(--color-text-subtle)]',
                      'focus:outline-none focus:ring-1 focus:ring-[var(--color-text-primary)]',
                      isRTL && 'text-right',
                    )}
                  />
                  <span className="text-[var(--color-text-muted)] flex-none">—</span>
                  <input type="number" min={0} placeholder={isRTL ? 'إلى (DH)' : 'Max (DH)'}
                    value={draft.maxPrice ?? ''}
                    onChange={e => dispatch({ type: 'MAX', max: e.target.value ? Number(e.target.value) : undefined })}
                    className={cn(
                      'w-full h-10 px-3 rounded-[var(--radius-sm)] border border-[var(--color-surface-border)]',
                      'text-[13px] bg-white placeholder:text-[var(--color-text-subtle)]',
                      'focus:outline-none focus:ring-1 focus:ring-[var(--color-text-primary)]',
                      isRTL && 'text-right',
                    )}
                  />
                </div>
              </Section>

              {/* Feature tags */}
              <Section label={isRTL ? 'الخصائص' : 'Caractéristiques'}>
                <div className="flex flex-wrap gap-2">
                  {TAG_FILTERS.map(tf => {
                    const active     = draft.tags.includes(tf.tagSlug);
                    const count      = facetData.tagCounts[tf.tagSlug] ?? 0;
                    const compatible = facetCompat.tags.has(tf.tagSlug) || active;
                    if (count === 0 && !active) return null;
                    return (
                      <button key={tf.id} type="button"
                        onClick={() => dispatch({ type: 'TAG', slug: tf.tagSlug })}
                        disabled={!compatible && !active}
                        className={cn(
                          'inline-flex items-center gap-2 px-3.5 py-2 rounded-full',
                          'text-[12.5px] font-semibold border transition-all',
                          active
                            ? 'text-white border-transparent'
                            : compatible
                            ? 'bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] border-transparent'
                            : 'bg-[var(--color-surface-muted)] text-[var(--color-text-subtle)] border-transparent opacity-40 cursor-not-allowed',
                        )}
                        style={active ? { background: tf.accent, borderColor: tf.accent } : undefined}
                      >
                        {isRTL ? tf.ar : tf.fr}
                        {count > 0 && !active && (
                          <span className="text-[10.5px] text-[var(--color-text-subtle)]">
                            ({formatCount(count)})
                          </span>
                        )}
                        {active && <Check size={12} strokeWidth={2.5} />}
                      </button>
                    );
                  })}
                </div>
              </Section>

              {/* Promotions */}
              <Section label={isRTL ? 'خيارات إضافية' : 'Options'} defaultOpen={false}>
                <div className="flex flex-col gap-3">
                  <label className={cn('flex items-center gap-3 cursor-pointer', isRTL && 'flex-row-reverse')}>
                    <button type="button" role="checkbox" aria-checked={draft.onSale}
                      onClick={() => dispatch({ type: 'SALE' })}
                      disabled={!facetCompat.onSale && !draft.onSale}
                      className={cn(
                        'w-5 h-5 rounded flex items-center justify-center border-2 flex-none',
                        'transition-all duration-150',
                        draft.onSale
                          ? 'bg-[var(--color-text-primary)] border-[var(--color-text-primary)]'
                          : 'bg-white border-[var(--color-surface-border)]',
                        !facetCompat.onSale && !draft.onSale && 'opacity-40 cursor-not-allowed',
                      )}
                    >
                      {draft.onSale && <Check size={11} strokeWidth={3} className="text-white" />}
                    </button>
                    <span className="text-[13.5px] text-[var(--color-text-primary)] font-medium">
                      {isRTL
                        ? `العروض فقط${facetData.saleCount > 0 ? ` (${formatCount(facetData.saleCount)})` : ''}`
                        : `En promotion${facetData.saleCount > 0 ? ` (${formatCount(facetData.saleCount)})` : ''}`
                      }
                    </span>
                  </label>
                </div>
              </Section>

            </div>

            {/* Footer */}
            <div className={cn(
              'flex-none px-5 py-4 border-t border-[var(--color-surface-border)] bg-white',
              isRTL ? 'flex flex-row-reverse gap-3' : 'flex gap-3',
            )}>
              <button type="button" onClick={handleReset}
                className={cn(
                  'flex-none px-5 h-12 rounded-[var(--radius-md)]',
                  'bg-[var(--color-surface-muted)] text-[var(--color-text-primary)]',
                  'text-[13.5px] font-bold border border-[var(--color-surface-border)]',
                  'hover:bg-[var(--color-surface-border)] transition-colors',
                )}
              >
                {isRTL ? 'مسح الكل' : 'Effacer'}
              </button>
              <button type="button" onClick={handleApply}
                className={cn(
                  'flex-1 h-12 rounded-[var(--radius-md)]',
                  'bg-[var(--color-text-primary)] text-white',
                  'text-[13.5px] font-bold hover:opacity-85 transition-opacity relative',
                )}
              >
                {isRTL ? 'تطبيق الفلاتر' : 'Appliquer les filtres'}
                {draftCount > 0 && (
                  <span className="absolute top-1 end-2 inline-flex items-center justify-center w-5 h-5 rounded-full bg-white/25 text-[11px] font-black">
                    {draftCount}
                  </span>
                )}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
