'use client';

/**
 * SearchCombobox -- desktop inline search with instant suggestions.
 *
 * Sections when query is empty:
 *   1. Recent searches (if any)
 *   2. Trending searches
 *   3. Quick category links
 *
 * Sections when query >= 2 chars:
 *   1. Taxonomy: brands / series / devices (fast, local)
 *   2. Products (image + name + price)
 *   3. Categories (icon + name + count)
 *   4. "See all results" footer
 *
 * Keyboard:
 *   up/down  navigate suggestions
 *   Enter    go to active or submit search
 *   Esc      close
 */

import {
  useRef, useEffect, useCallback, useState, startTransition, type KeyboardEvent,
} from 'react';
import Image    from 'next/image';
import Link     from '@/components/ui/ShopLink';
import { useRouter }  from 'next/navigation';
import { Search, X, Clock, TrendingUp, Tag, ArrowRight, Loader2 } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import {
  useSearchState,
  type SearchProduct,
  type SearchCategory,
} from '@/lib/search/useSearchState';
import {
  TRENDING_SEARCHES, FALLBACK_QUICK_CATEGORIES, SEARCH_CONFIG, type QuickCategory,
} from '@/lib/search/config';
import type { TaxonomySuggestion } from '@/lib/search/types';

// Highlight matched text

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, i) =>
        regex.test(part)
          ? <mark key={i} className="bg-transparent font-bold text-[var(--color-cta)]">{part}</mark>
          : <span key={i}>{part}</span>
      )}
    </>
  );
}

// Product row

function ProductRow({
  product, query, isRTL, isActive, href, onClick,
}: {
  product:  SearchProduct;
  query:    string;
  isRTL:    boolean;
  isActive: boolean;
  href:     string;
  onClick:  () => void;
}) {
  const name = isRTL ? product.nameAr : product.nameFr;
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 px-4 py-2.5',
        'transition-colors duration-100',
        isActive ? 'bg-[var(--color-surface-warm)]' : 'hover:bg-[var(--color-surface-warm)]',
      )}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="w-10 h-10 flex-none rounded-[var(--radius-sm)] bg-[var(--color-surface-muted)] overflow-hidden border border-[var(--color-surface-border)]">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={name}
            width={40}
            height={40}
            quality={60}
            className="object-contain w-full h-full p-1"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[18px]">
            🛍️
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-medium text-[var(--color-text-secondary)] leading-snug line-clamp-1">
          <Highlight text={name} query={query} />
        </p>
        {product.categoryName && (
          <p className="text-[11px] text-[var(--color-text-subtle)] leading-snug mt-[1px]">
            {product.categoryName}
          </p>
        )}
      </div>
      <span className="flex-none text-[13px] font-bold text-[var(--color-cta)] tabular-nums ms-2">
        {formatPrice(product.price)}
      </span>
    </Link>
  );
}

// Category row

function CategoryRow({
  category, query, isRTL, isActive, href, onClick,
}: {
  category: SearchCategory;
  query:    string;
  isRTL:    boolean;
  isActive: boolean;
  href:     string;
  onClick:  () => void;
}) {
  const name = isRTL ? category.nameAr : category.nameFr;
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 px-4 py-2',
        'transition-colors duration-100',
        isActive ? 'bg-[var(--color-surface-warm)]' : 'hover:bg-[var(--color-surface-warm)]',
      )}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="w-7 h-7 flex-none rounded-[var(--radius-sm)] bg-[var(--color-surface-muted)] flex items-center justify-center">
        <Tag size={13} strokeWidth={1.8} className="text-[var(--color-text-muted)]" />
      </div>
      <p className="flex-1 text-[12.5px] text-[var(--color-text-secondary)] font-medium">
        <Highlight text={name} query={query} />
      </p>
      {category.count > 0 && (
        <span className="text-[11px] text-[var(--color-text-subtle)] tabular-nums">
          {category.count}
        </span>
      )}
      <ArrowRight size={12} className={cn('text-[var(--color-text-subtle)]', isRTL && 'rotate-180')} />
    </Link>
  );
}

// Section header

function SectionLabel({
  children, onClear, clearLabel = 'Effacer',
}: { children: React.ReactNode; onClear?: () => void; clearLabel?: string }) {
  return (
    <div className="flex items-center justify-between px-4 pt-3 pb-1">
      <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-subtle)]">
        {children}
      </span>
      {onClear && (
        <button
          onClick={onClear}
          className="text-[11px] text-[var(--color-text-subtle)] hover:text-[var(--color-cta)] transition-colors"
        >
          {clearLabel}
        </button>
      )}
    </div>
  );
}

// Taxonomy suggestion row

function TaxonomyRow({
  suggestion, isRTL, isActive, onClick,
}: {
  suggestion: TaxonomySuggestion;
  isRTL:      boolean;
  isActive:   boolean;
  onClick:    () => void;
}) {
  const label = isRTL ? suggestion.labelAr : suggestion.label;
  const href  = isRTL ? suggestion.hrefAr  : suggestion.href;
  const icon  = suggestion.type === 'brand' ? '🏷️' : suggestion.type === 'series' ? '📂' : '📱';

  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 px-4 py-2.5',
        'transition-colors duration-100',
        isActive ? 'bg-[var(--color-surface-warm)]' : 'hover:bg-[var(--color-surface-warm)]',
      )}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="w-7 h-7 flex-none rounded-[var(--radius-sm)] bg-[var(--color-surface-muted)] flex items-center justify-center text-[15px]">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-medium text-[var(--color-text-secondary)] leading-snug">
          {label}
        </p>
        {suggestion.sub && (
          <p className="text-[11px] text-[var(--color-text-subtle)] leading-snug">
            {suggestion.sub}
          </p>
        )}
      </div>
      <ArrowRight size={12} className={cn('text-[var(--color-text-subtle)] flex-none', isRTL && 'rotate-180')} />
    </Link>
  );
}

// Taxonomy suggestions hook

function useTaxonomySuggestions(query: string, locale: string) {
  const [suggestions, setSuggestions] = useState<TaxonomySuggestion[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (query.length < 2) {
      // startTransition: suggestion clear is non-urgent, must not block user input
      startTransition(() => { setSuggestions([]); });
      return;
    }

    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      abortRef.current = new AbortController();
      try {
        const res = await fetch(
          `/api/taxonomy-suggest?q=${encodeURIComponent(query)}&locale=${locale}&limit=4`,
          { signal: abortRef.current.signal },
        );
        if (!res.ok) return;
        const data: { suggestions: TaxonomySuggestion[] } = await res.json();
        // startTransition: suggestion paint is non-urgent, deferred to avoid
        // blocking concurrent input events (React 19 set-state-in-effect fix)
        startTransition(() => { setSuggestions(data.suggestions); });
      } catch {
        // AbortError or network error - silently ignore
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [query, locale]);

  return suggestions;
}

// Main combobox

interface SearchComboboxProps {
  locale:    string;
  /** Category chips — live WooCommerce categories, resolved in layout.tsx */
  categories?: readonly QuickCategory[];
  className?: string;
  autoFocus?: boolean;
  onClose?:  () => void;
}

export default function SearchCombobox({
  locale,
  categories = FALLBACK_QUICK_CATEGORIES,
  className,
  autoFocus,
  onClose,
}: SearchComboboxProps) {
  const isRTL    = locale === 'ar';
  const router   = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const dropRef  = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const {
    query, setQuery,
    open,  setOpen,
    results, loading,
    activeIndex, setActiveIndex,
    recentSearches, addRecent, removeRecent, clearRecent,
    allItems, reset,
  } = useSearchState(locale);

  const taxonomySuggestions = useTaxonomySuggestions(query, locale);

  // Click outside to close
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [setOpen]);

  const submit = useCallback((term: string) => {
    if (!term.trim()) return;
    addRecent(term.trim());
    reset();
    onClose?.();
    router.push(`/${locale}/search?q=${encodeURIComponent(term.trim())}`);
  }, [addRecent, locale, onClose, reset, router]);

  const handleKeyDown = useCallback((e: KeyboardEvent<HTMLInputElement>) => {
    if (!open) return;

    const total = allItems.length + (query.trim().length > 0 ? 1 : 0);

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(Math.min(activeIndex + 1, total - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(Math.max(activeIndex - 1, -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && activeIndex < allItems.length) {
        addRecent(query);
        reset();
        onClose?.();
        router.push(allItems[activeIndex]);
      } else {
        submit(query);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
      onClose?.();
    }
  }, [open, allItems, activeIndex, query, setActiveIndex, setOpen, addRecent, reset, onClose, router, submit]);

  const hasQuery     = query.length >= SEARCH_CONFIG.minChars;
  const hasWcResults = results.products.length > 0 || results.categories.length > 0;
  const hasResults   = hasWcResults || taxonomySuggestions.length > 0;
  const showDrop     = open && (hasQuery || recentSearches.length > 0);

  return (
    <div ref={containerRef} className={cn('relative w-full', className)}>
      {/* Input */}
      <div
        className={cn(
          'relative flex items-center h-[38px] rounded-[var(--radius-md)]',
          'bg-[var(--color-surface-warm)] border border-transparent',
          'transition-all duration-200',
          open && 'bg-white border-[var(--color-surface-border)] shadow-[0_2px_12px_rgba(0,0,0,0.06)]',
        )}
      >
        <div
          className={cn(
            'absolute inset-y-0 flex items-center justify-center pointer-events-none',
            'text-[var(--color-text-muted)] w-10',
            isRTL ? 'right-0' : 'left-0',
          )}
        >
          {loading
            ? <Loader2 size={14} className="animate-spin" />
            : <Search size={14} strokeWidth={2} />
          }
        </div>

        <input
          ref={inputRef}
          type="text"
          inputMode="search"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          value={query}
          placeholder={isRTL ? 'ابحث عن منتج...' : 'Rechercher un produit...'}
          autoFocus={autoFocus}
          dir={isRTL ? 'rtl' : 'ltr'}
          className={cn(
            'w-full h-full bg-transparent outline-none border-none',
            'text-[13.5px] text-[var(--color-cta)]',
            'placeholder:text-[var(--color-text-muted)]',
            isRTL ? 'pr-10 pl-9 text-right' : 'pl-10 pr-9',
          )}
          onFocus={() => setOpen(true)}
          onChange={e => { setQuery(e.target.value); setOpen(true); }}
          onKeyDown={handleKeyDown}
          aria-label={isRTL ? 'بحث' : 'Rechercher'}
          aria-expanded={showDrop}
          aria-autocomplete="list"
          role="combobox"
          aria-haspopup="listbox"
          aria-controls="search-combobox-listbox"
        />

        {query && (
          <button
            onClick={() => { setQuery(''); inputRef.current?.focus(); }}
            className={cn(
              'absolute flex items-center justify-center',
              'w-6 h-6 rounded-full',
              'text-[var(--color-text-muted)] hover:text-[var(--color-cta)] hover:bg-[var(--color-surface-border)]',
              'transition-all duration-150',
              isRTL ? 'left-2' : 'right-2',
            )}
            aria-label={isRTL ? 'مسح' : 'Effacer'}
          >
            <X size={12} strokeWidth={2.5} />
          </button>
        )}
      </div>

      {/* Dropdown */}
      {showDrop && (
        <div
          id="search-combobox-listbox"
          ref={dropRef}
          role="listbox"
          className={cn(
            'absolute top-[calc(100%+8px)] inset-x-0 z-50',
            'bg-white rounded-[var(--radius-lg)]',
            'border border-[var(--color-surface-border)]',
            'shadow-[0_8px_32px_rgba(0,0,0,0.10),0_2px_8px_rgba(0,0,0,0.06)]',
            'overflow-hidden',
            'max-h-[min(520px,80vh)] overflow-y-auto',
          )}
          style={{ scrollbarWidth: 'none' }}
        >
          {/* Empty state: recent + trending */}
          {!hasQuery && (
            <>
              {recentSearches.length > 0 && (
                <div>
                  <SectionLabel onClear={clearRecent} clearLabel={isRTL ? 'مسح' : 'Effacer'}>
                    {isRTL ? 'عمليات البحث الأخيرة' : 'Recherches récentes'}
                  </SectionLabel>
                  {recentSearches.map((term, i) => (
                    <button
                      key={term}
                      onMouseEnter={() => setActiveIndex(i)}
                      onClick={() => submit(term)}
                      className={cn(
                        'flex items-center gap-3 w-full px-4 py-2.5 text-start',
                        'transition-colors duration-100',
                        activeIndex === i ? 'bg-[var(--color-surface-warm)]' : 'hover:bg-[var(--color-surface-warm)]',
                      )}
                      dir={isRTL ? 'rtl' : 'ltr'}
                    >
                      <Clock size={13} strokeWidth={1.8} className="flex-none text-[var(--color-text-subtle)]" />
                      <span className="flex-1 text-[13px] text-[var(--color-text-secondary)]">{term}</span>
                      <button
                        onClick={(e) => { e.stopPropagation(); removeRecent(term); }}
                        className="p-1 text-[var(--color-text-subtle)] hover:text-[var(--color-cta)] transition-colors"
                        aria-label={isRTL ? 'حذف' : 'Supprimer'}
                      >
                        <X size={10} strokeWidth={2.5} />
                      </button>
                    </button>
                  ))}
                </div>
              )}

              <div className={recentSearches.length > 0 ? 'border-t border-[var(--color-surface-muted)]' : ''}>
                <SectionLabel>
                  {isRTL ? 'رائج الآن' : 'Tendances'}
                </SectionLabel>
                <div className="flex flex-wrap gap-2 px-4 pb-3 pt-1">
                  {TRENDING_SEARCHES[isRTL ? 'ar' : 'fr'].map(term => {
                    return (
                      <button
                        key={term}
                        onClick={() => submit(term)}
                        className={cn(
                          'inline-flex items-center gap-1.5 px-3 py-1.5',
                          'rounded-full border border-[var(--color-surface-border)]',
                          'text-[12px] text-[var(--color-text-secondary)] font-medium',
                          'hover:border-[var(--color-text-subtle)] hover:text-[var(--color-cta)]',
                          'transition-all duration-150',
                        )}
                      >
                        <TrendingUp size={11} strokeWidth={2} className="text-[var(--color-text-subtle)]" />
                        <bdi>{term}</bdi>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-[var(--color-surface-muted)]">
                <SectionLabel>{isRTL ? 'الأقسام' : 'Catégories'}</SectionLabel>
                <div className="flex flex-wrap gap-2 px-4 pb-4 pt-1">
                  {categories.map(cat => (
                    <Link
                      key={cat.slug}
                      href={`/${locale}/category/${cat.slug}`}
                      onClick={() => { setOpen(false); onClose?.(); }}
                      className={cn(
                        'inline-flex items-center gap-1 px-3 py-1.5',
                        'rounded-full bg-[var(--color-surface-warm)]',
                        'text-[12px] text-[var(--color-text-secondary)] font-medium',
                        'hover:bg-[var(--color-surface-border)] transition-colors duration-150',
                      )}
                    >
                      {isRTL ? cat.ar : cat.fr}
                    </Link>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Query results */}
          {hasQuery && (
            <>
              {loading && !hasResults && (
                <div className="flex items-center justify-center py-8 gap-2 text-[var(--color-text-muted)]">
                  <Loader2 size={16} className="animate-spin" />
                  <span className="text-[13px]">{isRTL ? 'جاري البحث...' : 'Recherche...'}</span>
                </div>
              )}

              {!loading && !hasResults && (
                <div className="px-4 py-8 text-center">
                  <p className="text-[13px] text-[var(--color-text-muted)]">
                    {isRTL ? 'لا توجد نتائج' : `Aucun résultat pour ce terme`}
                  </p>
                </div>
              )}

              {/* Taxonomy: brands / series / devices */}
              {taxonomySuggestions.length > 0 && (
                <div>
                  <SectionLabel>
                    {isRTL ? 'الماركات والأجهزة' : 'Marques & Appareils'}
                  </SectionLabel>
                  {taxonomySuggestions.map((suggestion, i) => (
                    <TaxonomyRow
                      key={suggestion.id}
                      suggestion={suggestion}
                      isRTL={isRTL}
                      isActive={activeIndex === i}
                      onClick={() => { addRecent(query); reset(); onClose?.(); }}
                    />
                  ))}
                </div>
              )}

              {/* Products */}
              {results.products.length > 0 && (
                <div className={taxonomySuggestions.length > 0 ? 'border-t border-[var(--color-surface-muted)]' : ''}>
                  <SectionLabel>{isRTL ? 'المنتجات' : 'Produits'}</SectionLabel>
                  {results.products.map((p, i) => {
                    const href = `/${locale}/product/${p.slug}`;
                    return (
                      <ProductRow
                        key={p.id}
                        product={p}
                        query={query}
                        isRTL={isRTL}
                        isActive={activeIndex === i}
                        href={href}
                        onClick={() => { addRecent(query); reset(); onClose?.(); }}
                      />
                    );
                  })}
                </div>
              )}

              {/* Categories */}
              {results.categories.length > 0 && (
                <div className={results.products.length > 0 ? 'border-t border-[var(--color-surface-muted)]' : ''}>
                  <SectionLabel>{isRTL ? 'الأقسام' : 'Catégories'}</SectionLabel>
                  {results.categories.map((c, i) => {
                    const href = `/${locale}/category/${c.slug}`;
                    const idx  = results.products.length + i;
                    return (
                      <CategoryRow
                        key={c.id}
                        category={c}
                        query={query}
                        isRTL={isRTL}
                        isActive={activeIndex === idx}
                        href={href}
                        onClick={() => { addRecent(query); reset(); onClose?.(); }}
                      />
                    );
                  })}
                </div>
              )}

              {/* See all footer */}
              {hasResults && (
                <div className="border-t border-[var(--color-surface-muted)]">
                  <button
                    onClick={() => submit(query)}
                    className={cn(
                      'flex items-center justify-between w-full',
                      'px-4 py-3',
                      'text-[13px] font-semibold text-[var(--color-cta)]',
                      'hover:bg-[var(--color-surface-warm)] transition-colors duration-150',
                    )}
                    dir={isRTL ? 'rtl' : 'ltr'}
                  >
                    <span>
                      {isRTL ? 'عرض كل النتائج' : 'Voir tous les résultats'}
                    </span>
                    <ArrowRight size={14} className={cn('text-[var(--color-text-subtle)]', isRTL && 'rotate-180')} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
