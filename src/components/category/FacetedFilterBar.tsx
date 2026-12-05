'use client';

/**
 * FacetedFilterBar — Commerce-grade semantic faceted filtering.
 * ─────────────────────────────────────────────────────────────────────────────
 * Surfaces:
 *   Desktop  — sticky horizontal pill bar: sort, brand, price, feature tags,
 *              active chip strip
 *   Mobile   — sticky bar with "Filtres (N)" button + sort pill; full filter
 *              panel opens via FilterDrawer (bottom sheet)
 *
 * All filter state lives in the URL. No local useState for filter values.
 * startTransition wraps router.push so navigation is non-blocking.
 *
 * Facet UX:
 *   - Each tag pill shows product count: "Gaming (8)"
 *   - Tags with 0 compatible products are visually dimmed and non-interactive
 *   - Brand options show count; incompatible brands are disabled
 */

import {
  useCallback, useState, useRef, useEffect, startTransition,
  type KeyboardEvent,
} from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import {
  SlidersHorizontal, ChevronDown, X, Check, Filter,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  SORT_OPTIONS, TAG_FILTERS, BRAND_OPTIONS, PRICE_PRESETS,
  parseFilterParams, buildFilterParams, toggleTag,
  hasActiveFilters, countActiveFilters, formatCount,
  type SortOption,
} from '@/lib/filters';
import type { FacetData, FacetCompat } from '@/lib/filters';

// ── Shared primitives ─────────────────────────────────────────────────────────

function Pill({
  active, disabled, children, onClick, accent, className, 'aria-label': ariaLabel,
}: {
  active?:    boolean;
  disabled?:  boolean;
  children:   React.ReactNode;
  onClick?:   () => void;
  accent?:    string;
  className?: string;
  'aria-label'?: string;
}) {
  return (
    <button
      type="button"
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-pressed={active}
      className={cn(
        'inline-flex items-center gap-1.5 flex-none h-10 px-3.5 rounded-full',
        'text-[12.5px] font-semibold whitespace-nowrap',
        'border transition-all duration-150 select-none',
        active && !disabled
          ? 'text-white border-transparent'
          : 'bg-white text-[var(--color-text-primary)] border-[var(--color-surface-border)]',
        !active && !disabled && 'hover:border-[var(--color-text-muted)]',
        disabled && 'opacity-35 cursor-not-allowed',
        className,
      )}
      style={active && accent && !disabled ? { background: accent, borderColor: accent } : undefined}
    >
      {children}
    </button>
  );
}

function ActiveChip({ label, onRemove, isRTL }: {
  label: string; onRemove: () => void; isRTL: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className={cn(
        'inline-flex items-center gap-1.5 flex-none h-7 px-2.5 rounded-full',
        'bg-[var(--color-surface-muted)] border border-[var(--color-surface-border)]',
        'text-[11.5px] font-medium text-[var(--color-text-primary)]',
        'hover:bg-[var(--color-surface-border)] transition-colors duration-150',
        isRTL && 'flex-row-reverse',
      )}
    >
      {label}
      <X size={10} strokeWidth={3} />
    </button>
  );
}

// ── Floating dropdown ─────────────────────────────────────────────────────────

function Dropdown({
  trigger, children, open, onClose, align = 'left', wide,
}: {
  trigger:  React.ReactNode;
  children: React.ReactNode;
  open:     boolean;
  onClose:  () => void;
  align?:   'left' | 'right';
  wide?:    boolean;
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
            transition={{ duration: 0.13, ease: [0.21, 0.47, 0.32, 0.98] as [number,number,number,number] }}
            className={cn(
              'absolute top-[calc(100%+6px)] z-40 bg-white',
              'rounded-[var(--radius-card)]',
              'border border-[var(--color-surface-border)]',
              'shadow-[0_8px_32px_rgba(0,0,0,0.10)]',
              'overflow-hidden',
              align === 'right' ? 'right-0' : 'left-0',
              wide ? 'min-w-[280px]' : 'min-w-[200px]',
            )}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Sort dropdown ─────────────────────────────────────────────────────────────

function SortDropdown({ isRTL, sort, onSort }: {
  isRTL: boolean; sort: SortOption; onSort: (s: SortOption) => void;
}) {
  const [open, setOpen] = useState(false);
  const active = sort !== 'default';
  const label  = SORT_OPTIONS.find(o => o.value === sort);

  return (
    <Dropdown open={open} onClose={() => setOpen(false)} trigger={
      <Pill active={active} onClick={() => setOpen(o => !o)} accent="var(--color-text-primary)">
        <SlidersHorizontal size={13} strokeWidth={2.5} />
        {isRTL ? (label?.ar ?? 'الترتيب') : (label?.fr ?? 'Trier')}
        <ChevronDown size={12} strokeWidth={2.5} className={cn('transition-transform', open && 'rotate-180')} />
      </Pill>
    }>
      <div className="py-1.5 max-h-[320px] overflow-y-auto">
        {SORT_OPTIONS.map(opt => (
          <button key={opt.value} type="button"
            onClick={() => { onSort(opt.value); setOpen(false); }}
            className={cn(
              'w-full px-4 py-2.5 flex items-center justify-between gap-3',
              'text-[13px] transition-colors duration-100',
              isRTL && 'flex-row-reverse text-right',
              sort === opt.value
                ? 'font-semibold text-[var(--color-text-primary)] bg-[var(--color-surface-muted)]'
                : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)]',
            )}
          >
            <span className="flex items-center gap-2">
              {opt.icon && <span className="text-[13px]" aria-hidden="true">{opt.icon}</span>}
              {isRTL ? opt.ar : opt.fr}
            </span>
            {sort === opt.value && <Check size={13} strokeWidth={2.5} className="text-[var(--color-brand)] flex-none" />}
          </button>
        ))}
      </div>
    </Dropdown>
  );
}

// ── Brand dropdown ────────────────────────────────────────────────────────────

function BrandDropdown({ isRTL, brand, onBrand, facetData, facetCompat }: {
  isRTL: boolean;
  brand?: string;
  onBrand: (b: string | undefined) => void;
  facetData:   FacetData;
  facetCompat: FacetCompat;
}) {
  const [open, setOpen] = useState(false);
  const active = !!brand;

  return (
    <Dropdown open={open} onClose={() => setOpen(false)} trigger={
      <Pill active={active} onClick={() => setOpen(o => !o)} accent="var(--color-text-primary)">
        {active ? brand : (isRTL ? 'الماركة' : 'Marque')}
        {active ? (
          <button type="button" aria-label={isRTL ? 'حذف' : 'Retirer'}
            onClick={e => { e.stopPropagation(); onBrand(undefined); }} className="ml-0.5">
            <X size={11} strokeWidth={3} />
          </button>
        ) : (
          <ChevronDown size={12} strokeWidth={2.5} className={cn('transition-transform', open && 'rotate-180')} />
        )}
      </Pill>
    }>
      <div className="py-1.5 max-h-[280px] overflow-y-auto">
        {brand && (
          <button type="button"
            onClick={() => { onBrand(undefined); setOpen(false); }}
            className="w-full px-4 py-2.5 text-[12px] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] transition-colors text-left"
          >
            {isRTL ? 'عرض الكل' : 'Toutes les marques'}
          </button>
        )}
        {BRAND_OPTIONS.map(opt => {
          const count      = facetData.brandCounts[opt.value.toLowerCase()] ?? 0;
          const compatible = facetCompat.brands.has(opt.value) || brand === opt.value;
          const isSelected = brand === opt.value;
          if (count === 0 && !isSelected) return null;
          return (
            <button key={opt.value} type="button"
              onClick={() => { onBrand(isSelected ? undefined : opt.value); setOpen(false); }}
              disabled={!compatible && !isSelected}
              className={cn(
                'w-full px-4 py-2.5 flex items-center justify-between gap-3',
                'text-[13px] transition-colors duration-100',
                isRTL && 'flex-row-reverse text-right',
                isSelected
                  ? 'font-semibold text-[var(--color-text-primary)] bg-[var(--color-surface-muted)]'
                  : compatible
                  ? 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)]'
                  : 'text-[var(--color-text-subtle)] opacity-40 cursor-not-allowed',
              )}
            >
              <span>{isRTL ? opt.labelAr : opt.label}</span>
              <span className="flex items-center gap-2 flex-none">
                {count > 0 && (
                  <span className="text-[11px] text-[var(--color-text-subtle)]">
                    {formatCount(count)}
                  </span>
                )}
                {isSelected && <Check size={13} strokeWidth={2.5} className="text-[var(--color-brand)]" />}
              </span>
            </button>
          );
        })}
      </div>
    </Dropdown>
  );
}

// ── Price dropdown ────────────────────────────────────────────────────────────

function PriceDropdown({ isRTL, minPrice, maxPrice, onPrice }: {
  isRTL:    boolean;
  minPrice?: number;
  maxPrice?: number;
  onPrice:  (min?: number, max?: number) => void;
}) {
  const [open,     setOpen]     = useState(false);
  const [minDraft, setMinDraft] = useState(minPrice != null ? String(minPrice) : '');
  const [maxDraft, setMaxDraft] = useState(maxPrice != null ? String(maxPrice) : '');
  const active    = minPrice != null || maxPrice != null;
  const priceLabel = active
    ? `${minPrice ?? 0}–${maxPrice ?? '∞'} DH`
    : (isRTL ? 'السعر' : 'Prix');

  const apply = () => {
    const min = minDraft ? Math.max(0, Number(minDraft)) : undefined;
    const max = maxDraft ? Math.max(0, Number(maxDraft)) : undefined;
    onPrice(min, max);
    setOpen(false);
  };
  const clear = () => {
    setMinDraft(''); setMaxDraft('');
    onPrice(undefined, undefined);
    setOpen(false);
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => { if (e.key === 'Enter') apply(); };

  return (
    <Dropdown open={open} onClose={() => setOpen(false)} wide trigger={
      <Pill active={active} onClick={() => setOpen(o => !o)} accent="var(--color-text-primary)">
        {priceLabel}
        <ChevronDown size={12} strokeWidth={2.5} className={cn('transition-transform', open && 'rotate-180')} />
      </Pill>
    }>
      <div className="p-4 flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-1.5">
          {PRICE_PRESETS.map(preset => {
            const isActive = preset.min === minPrice && preset.max === maxPrice;
            return (
              <button key={preset.label} type="button"
                onClick={() => {
                  setMinDraft(preset.min != null ? String(preset.min) : '');
                  setMaxDraft(preset.max != null ? String(preset.max) : '');
                  onPrice(preset.min, preset.max);
                  setOpen(false);
                }}
                className={cn(
                  'px-2.5 py-2 rounded-[var(--radius-sm)] text-[11.5px] font-medium text-center',
                  'border transition-all duration-100',
                  isActive
                    ? 'bg-[var(--color-text-primary)] text-white border-[var(--color-text-primary)]'
                    : 'bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] border-transparent hover:border-[var(--color-surface-border)]',
                )}
              >
                {isRTL ? preset.labelAr : preset.label}
              </button>
            );
          })}
        </div>
        <div className="h-px bg-[var(--color-surface-border)]" />
        <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">
          {isRTL ? 'نطاق مخصص (DH)' : 'Fourchette libre (DH)'}
        </p>
        <div className={cn('flex items-center gap-2', isRTL && 'flex-row-reverse')}>
          <input type="number" min={0} placeholder={isRTL ? 'من' : 'Min'}
            value={minDraft} onChange={e => setMinDraft(e.target.value)} onKeyDown={onKey}
            className={cn(
              'w-full h-9 px-2.5 rounded-[var(--radius-sm)] border border-[var(--color-surface-border)]',
              'text-[13px] bg-white placeholder:text-[var(--color-text-subtle)]',
              'focus:outline-none focus:ring-1 focus:ring-[var(--color-text-primary)]',
              isRTL && 'text-right',
            )}
          />
          <span className="text-[12px] text-[var(--color-text-muted)] flex-none">—</span>
          <input type="number" min={0} placeholder={isRTL ? 'إلى' : 'Max'}
            value={maxDraft} onChange={e => setMaxDraft(e.target.value)} onKeyDown={onKey}
            className={cn(
              'w-full h-9 px-2.5 rounded-[var(--radius-sm)] border border-[var(--color-surface-border)]',
              'text-[13px] bg-white placeholder:text-[var(--color-text-subtle)]',
              'focus:outline-none focus:ring-1 focus:ring-[var(--color-text-primary)]',
              isRTL && 'text-right',
            )}
          />
        </div>
        <button type="button" onClick={apply}
          className="w-full h-9 rounded-[var(--radius-md)] bg-[var(--color-text-primary)] text-white text-[13px] font-bold hover:opacity-85 transition-opacity"
        >
          {isRTL ? 'تطبيق' : 'Appliquer'}
        </button>
        {active && (
          <button type="button" onClick={clear}
            className="text-[11.5px] text-center text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
          >
            {isRTL ? 'حذف نطاق السعر' : 'Effacer le prix'}
          </button>
        )}
      </div>
    </Dropdown>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

export interface FacetedFilterBarProps {
  isRTL:           boolean;
  locale:          string;
  total?:          number;
  facetData:       FacetData;
  facetCompat:     FacetCompat;
  onOpenDrawer?:   () => void;
  onFilterChange?: () => void;
}

export default function FacetedFilterBar({
  isRTL,
  total,
  facetData,
  facetCompat,
  onOpenDrawer,
  onFilterChange,
}: FacetedFilterBarProps) {
  const router       = useRouter();
  const pathname     = usePathname();
  const searchParams = useSearchParams();

  const filters = parseFilterParams(Object.fromEntries(searchParams.entries()));
  const { sort, minPrice, maxPrice, onSale, brand, tags } = filters;
  const activeCount = countActiveFilters(filters);
  const anyActive   = hasActiveFilters(filters);

  const pushFilters = useCallback(
    (updates: Parameters<typeof buildFilterParams>[0]) => {
      const next = buildFilterParams(updates, searchParams);
      onFilterChange?.();
      startTransition(() => { router.push(`${pathname}?${next.toString()}`); });
    },
    [router, pathname, searchParams, onFilterChange],
  );

  const setSort  = useCallback((s: SortOption) => pushFilters({ sort: s }), [pushFilters]);
  const setBrand = useCallback((b: string | undefined) => pushFilters({ brand: b ?? '' }), [pushFilters]);
  const setPrice = useCallback((min?: number, max?: number) => pushFilters({ minPrice: min ?? 0, maxPrice: max ?? 0 }), [pushFilters]);
  const setSale  = useCallback(() => pushFilters({ onSale: !onSale }), [pushFilters, onSale]);

  const toggleTagSlug = useCallback((slug: string) => {
    pushFilters({ tags: toggleTag(tags, slug) });
  }, [pushFilters, tags]);

  const resetAll = useCallback(() => {
    onFilterChange?.();
    startTransition(() => { router.push(pathname); });
  }, [router, pathname, onFilterChange]);

  const sortLabel  = SORT_OPTIONS.find(o => o.value === sort);
  const priceLabel = (minPrice != null || maxPrice != null)
    ? `${minPrice ?? 0}–${maxPrice ?? '∞'} DH`
    : null;
  const tagLabels  = tags.map(slug => {
    const found = TAG_FILTERS.find(t => t.tagSlug === slug);
    return found ?? { id: slug, tagSlug: slug, fr: slug, ar: slug, icon: '', accent: undefined };
  });

  return (
    <div
      className="sticky top-[60px] z-30 bg-white/95 backdrop-blur-sm border-b border-[var(--color-surface-border)]"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="container-remo">
        <div className="relative">
          {/* Scroll fade */}
          <div
            className={cn('absolute top-0 bottom-0 w-8 pointer-events-none z-10', isRTL ? 'left-0' : 'right-0')}
            style={{ background: isRTL
              ? 'linear-gradient(to right, rgba(255,255,255,0.95) 0%, transparent 100%)'
              : 'linear-gradient(to left, rgba(255,255,255,0.95) 0%, transparent 100%)'
            }}
            aria-hidden="true"
          />

          <div className={cn('flex items-center gap-2 py-3 overflow-x-auto scrollbar-none', isRTL && 'flex-row-reverse')}>
            {/* Mobile: all-filters button */}
            <button type="button" onClick={onOpenDrawer}
              aria-label={isRTL ? 'فتح الفلاتر' : 'Ouvrir les filtres'}
              className={cn(
                'lg:hidden inline-flex items-center gap-1.5 flex-none h-10 px-3.5 rounded-full',
                'text-[12.5px] font-bold whitespace-nowrap border transition-all duration-150',
                activeCount > 0
                  ? 'bg-[var(--color-text-primary)] text-white border-[var(--color-text-primary)]'
                  : 'bg-white text-[var(--color-text-primary)] border-[var(--color-surface-border)] hover:border-[var(--color-text-muted)]',
              )}
            >
              <Filter size={13} strokeWidth={2.5} />
              {isRTL ? 'الفلاتر' : 'Filtres'}
              {activeCount > 0 && (
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white/20 text-[11px] font-black">
                  {activeCount}
                </span>
              )}
            </button>
            <div className="lg:hidden w-px h-5 bg-[var(--color-surface-border)] flex-none mx-0.5" aria-hidden="true" />

            {/* Sort */}
            <div className="hidden sm:flex">
              <SortDropdown isRTL={isRTL} sort={sort} onSort={setSort} />
            </div>
            <div className="sm:hidden">
              <Pill active={sort !== 'default'} onClick={() => {
                const idx  = SORT_OPTIONS.findIndex(o => o.value === sort);
                const next = SORT_OPTIONS[(idx + 1) % SORT_OPTIONS.length];
                setSort(next.value);
              }} accent="var(--color-text-primary)">
                <SlidersHorizontal size={12} strokeWidth={2.5} />
                {isRTL ? (sortLabel?.ar ?? 'الترتيب') : (sortLabel?.fr ?? 'Trier')}
              </Pill>
            </div>

            <div className="w-px h-5 bg-[var(--color-surface-border)] flex-none mx-0.5" aria-hidden="true" />

            {/* Brand */}
            <BrandDropdown
              isRTL={isRTL}
              brand={brand}
              onBrand={setBrand}
              facetData={facetData}
              facetCompat={facetCompat}
            />

            {/* Price */}
            <PriceDropdown isRTL={isRTL} minPrice={minPrice} maxPrice={maxPrice} onPrice={setPrice} />

            {/* On-sale toggle */}
            <Pill
              active={onSale}
              disabled={!facetCompat.onSale && !onSale}
              onClick={setSale}
              accent="#16a34a"
            >
              {isRTL ? 'عروض' : 'En promo'}
              {onSale && <X size={11} strokeWidth={3} />}
              {!onSale && facetData.saleCount > 0 && (
                <span className="text-[10.5px] text-[var(--color-text-subtle)] font-normal">
                  ({formatCount(facetData.saleCount)})
                </span>
              )}
            </Pill>

            {/* Feature tag pills — hidden when count=0 and not active */}
            {TAG_FILTERS.map(tf => {
              const isActive   = tags.includes(tf.tagSlug);
              const count      = facetData.tagCounts[tf.tagSlug] ?? 0;
              const compatible = facetCompat.tags.has(tf.tagSlug) || isActive;
              // No products with this tag in current category — hide entirely
              if (count === 0 && !isActive) return null;
              return (
                <Pill
                  key={tf.id}
                  active={isActive}
                  disabled={!compatible}
                  onClick={() => toggleTagSlug(tf.tagSlug)}
                  accent={tf.accent}
                  aria-label={isRTL
                    ? `${isActive ? 'إلغاء' : 'تفعيل'} ${tf.ar}`
                    : `${isActive ? 'Désactiver' : 'Activer'} ${tf.fr}`}
                >
                  {isRTL ? tf.ar : tf.fr}
                  {count > 0 && (
                    <span className={cn(
                      'text-[10.5px] font-normal',
                      isActive ? 'text-white/70' : 'text-[var(--color-text-subtle)]',
                    )}>
                      ({formatCount(count)})
                    </span>
                  )}
                  {isActive && <X size={11} strokeWidth={3} />}
                </Pill>
              );
            })}

            <div className="flex-1 min-w-3" />
            {total != null && (
              <span className="flex-none text-[11.5px] text-[var(--color-text-subtle)] tabular-nums whitespace-nowrap px-1">
                {total}
                {isRTL ? ' منتج' : ` ${total === 1 ? 'produit' : 'produits'}`}
              </span>
            )}
          </div>
        </div>

        {/* Active chips strip */}
        <AnimatePresence>
          {anyActive && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.21, 0.47, 0.32, 0.98] as [number,number,number,number] }}
              className="overflow-hidden"
            >
              <div className={cn('flex items-center gap-2 pb-2.5 overflow-x-auto scrollbar-none', isRTL && 'flex-row-reverse')}>
                {sort !== 'default' && sortLabel && (
                  <ActiveChip isRTL={isRTL} label={isRTL ? sortLabel.ar : sortLabel.fr} onRemove={() => setSort('default')} />
                )}
                {priceLabel && (
                  <ActiveChip isRTL={isRTL} label={priceLabel} onRemove={() => setPrice(undefined, undefined)} />
                )}
                {onSale && (
                  <ActiveChip isRTL={isRTL} label={isRTL ? 'عروض' : 'En promo'} onRemove={setSale} />
                )}
                {brand && (
                  <ActiveChip isRTL={isRTL} label={brand} onRemove={() => setBrand(undefined)} />
                )}
                {tagLabels.map(tf => (
                  <ActiveChip key={tf.id} isRTL={isRTL} label={isRTL ? tf.ar : tf.fr} onRemove={() => toggleTagSlug(tf.tagSlug)} />
                ))}
                <button type="button" onClick={resetAll}
                  className={cn(
                    'flex-none text-[11.5px] font-semibold',
                    'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]',
                    'transition-colors underline underline-offset-2',
                    isRTL ? 'mr-1' : 'ml-1',
                  )}
                >
                  {isRTL ? 'مسح الكل' : 'Tout effacer'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
