'use client';

/**
 * SearchOverlay — full-screen mobile search.
 * Triggered when user taps the search icon in the header on mobile.
 * CSS-only transition (slide + fade). No Framer Motion.
 */

import {
  useEffect, useRef, useCallback, type KeyboardEvent,
} from 'react';
import Image  from 'next/image';
import Link   from '@/components/ui/ShopLink';
import { useRouter } from 'next/navigation';
import {
  X, Search, Clock, TrendingUp, Tag, ArrowRight, Loader2,
} from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { useSearchState } from '@/lib/search/useSearchState';
import {
  TRENDING_SEARCHES, FALLBACK_QUICK_CATEGORIES, SEARCH_CONFIG, type QuickCategory,
} from '@/lib/search/config';

interface SearchOverlayProps {
  locale:  string;
  /** Category chips — live WooCommerce categories, resolved in layout.tsx */
  categories?: readonly QuickCategory[];
  onClose: () => void;
}

export default function SearchOverlay({
  locale,
  categories = FALLBACK_QUICK_CATEGORIES,
  onClose,
}: SearchOverlayProps) {
  const isRTL    = locale === 'ar';
  const router   = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    query, setQuery,
    results, loading,

    recentSearches, addRecent, removeRecent, clearRecent,
    reset,
  } = useSearchState(locale);

  // Lock body scroll + autofocus
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    setTimeout(() => inputRef.current?.focus(), 50);
    return () => { document.body.style.overflow = ''; };
  }, []);

  const submit = useCallback((term: string) => {
    if (!term.trim()) return;
    addRecent(term.trim());
    reset();
    onClose();
    router.push(`/${locale}/search?q=${encodeURIComponent(term.trim())}`);
  }, [addRecent, locale, onClose, reset, router]);

  const handleKeyDown = useCallback((e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') { onClose(); return; }
    if (e.key === 'Enter') { submit(query); }
  }, [onClose, query, submit]);

  const hasQuery   = query.length >= SEARCH_CONFIG.minChars;
  const hasResults = results.products.length > 0 || results.categories.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-white"
      role="dialog"
      aria-modal="true"
      aria-label={isRTL ? 'البحث' : 'Recherche'}
    >
      {/* ── Header bar ── */}
      <div
        className={cn(
          'flex items-center gap-3 px-4 h-[60px] flex-none',
          'border-b border-[var(--color-surface-border)]',
          isRTL && 'flex-row-reverse',
        )}
      >
        {/* Input */}
        <div className="flex-1 relative flex items-center h-[40px] rounded-[var(--radius-md)] bg-[var(--color-surface-warm)]">
          <div className={cn(
            'absolute flex items-center justify-center pointer-events-none text-[var(--color-text-muted)]',
            isRTL ? 'right-3' : 'left-3',
          )}>
            {loading
              ? <Loader2 size={15} className="animate-spin" />
              : <Search size={15} strokeWidth={2} />}
          </div>
          <input
            ref={inputRef}
            type="search"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value={query}
            placeholder={isRTL ? 'ابحث عن منتج…' : 'Rechercher un produit…'}
            dir={isRTL ? 'rtl' : 'ltr'}
            className={cn(
              'w-full h-full bg-transparent outline-none border-none',
              'text-[15px] text-[var(--color-cta)] placeholder:text-[var(--color-text-muted)]',
              isRTL ? 'pr-10 pl-9 text-right' : 'pl-10 pr-9',
            )}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          {query && (
            <button
              onClick={() => { setQuery(''); inputRef.current?.focus(); }}
              className={cn(
                'absolute flex items-center justify-center w-7 h-7 rounded-full',
                'text-[var(--color-text-muted)] hover:text-[var(--color-cta)] hover:bg-[var(--color-surface-border)] transition-all',
                isRTL ? 'left-2' : 'right-2',
              )}
            >
              <X size={13} strokeWidth={2.5} />
            </button>
          )}
        </div>

        {/* Cancel */}
        <button
          onClick={onClose}
          className="flex-none text-[14px] font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-cta)] transition-colors whitespace-nowrap py-2"
        >
          {isRTL ? 'إلغاء' : 'Annuler'}
        </button>
      </div>

      {/* ── Scrollable content ── */}
      <div className="flex-1 overflow-y-auto" dir={isRTL ? 'rtl' : 'ltr'}>

        {/* ── Empty state ── */}
        {!hasQuery && (
          <>
            {recentSearches.length > 0 && (
              <section>
                <div className="flex items-center justify-between px-4 pt-5 pb-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-subtle)]">
                    {isRTL ? 'عمليات البحث الأخيرة' : 'Récentes'}
                  </span>
                  <button onClick={clearRecent} className="text-[12px] text-[var(--color-text-subtle)] hover:text-[var(--color-cta)] transition-colors">
                    {isRTL ? 'مسح' : 'Effacer'}
                  </button>
                </div>
                {recentSearches.map(term => (
                  <div
                    key={term}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-[var(--color-surface-warm)] active:bg-[var(--color-surface-warm)] transition-colors"
                  >
                    <Clock size={15} strokeWidth={1.8} className="flex-none text-[var(--color-text-subtle)]" />
                    <button
                      className="flex-1 text-[14px] text-[var(--color-text-secondary)] text-start"
                      onClick={() => submit(term)}
                    >
                      {term}
                    </button>
                    <button
                      onClick={() => removeRecent(term)}
                      className="w-7 h-7 flex items-center justify-center rounded-full text-[var(--color-text-subtle)] hover:bg-[var(--color-surface-border)] transition-colors"
                    >
                      <X size={12} strokeWidth={2.5} />
                    </button>
                  </div>
                ))}
              </section>
            )}

            <section className={cn('px-4', recentSearches.length > 0 ? 'pt-4 border-t border-[var(--color-surface-muted)] mt-2' : 'pt-5')}>
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-subtle)] mb-3">
                {isRTL ? 'رائج الآن' : 'Tendances'}
              </p>
              <div className="flex flex-wrap gap-2">
                {TRENDING_SEARCHES[isRTL ? 'ar' : 'fr'].map(term => {
                  return (
                    <button
                      key={term}
                      onClick={() => submit(term)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[var(--color-surface-border)] text-[13px] text-[var(--color-text-secondary)] font-medium hover:border-[var(--color-text-subtle)] active:bg-[var(--color-surface-warm)] transition-colors"
                    >
                      <TrendingUp size={12} strokeWidth={2} className="text-[var(--color-text-subtle)]" />
                      <bdi>{term}</bdi>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="px-4 pt-5 pb-8 border-t border-[var(--color-surface-muted)] mt-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-subtle)] mb-3">
                {isRTL ? 'الأقسام' : 'Catégories'}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {categories.map(cat => (
                  <Link
                    key={cat.slug}
                    href={`/${locale}/category/${cat.slug}`}
                    onClick={onClose}
                    className="flex items-center gap-2 px-3 py-3 rounded-[var(--radius-md)] bg-[var(--color-surface-warm)] hover:bg-[var(--color-surface-border)] active:bg-[var(--color-surface-border)] transition-colors"
                  >
                    <Tag size={13} strokeWidth={1.8} className="text-[var(--color-text-muted)] flex-none" />
                    <span className="text-[13px] font-medium text-[var(--color-text-secondary)]">
                      {isRTL ? cat.ar : cat.fr}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          </>
        )}

        {/* ── Results ── */}
        {hasQuery && (
          <>
            {loading && !hasResults && (
              <div className="flex items-center justify-center py-16 gap-2 text-[var(--color-text-muted)]">
                <Loader2 size={18} className="animate-spin" />
                <span className="text-[14px]">{isRTL ? 'جاري البحث…' : 'Recherche…'}</span>
              </div>
            )}
            {!loading && !hasResults && (
              <div className="flex flex-col items-center py-16 px-6 text-center">
                <Search size={32} strokeWidth={1.25} className="text-[var(--color-surface-border)] mb-4" />
                <p className="text-[15px] font-semibold text-[var(--color-text-secondary)] mb-1">
                  {isRTL ? 'لا توجد نتائج' : 'Aucun résultat'}
                </p>
                <p className="text-[13px] text-[var(--color-text-muted)]">
                  {isRTL ? `لـ "${query}"` : `pour « ${query} »`}
                </p>
              </div>
            )}

            {/* Products */}
            {results.products.length > 0 && (
              <section>
                <p className="px-4 pt-4 pb-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-subtle)]">
                  {isRTL ? 'المنتجات' : 'Produits'}
                </p>
                {results.products.map(p => {
                  const name = isRTL ? p.nameAr : p.nameFr;
                  return (
                    <Link
                      key={p.id}
                      href={`/${locale}/product/${p.slug}`}
                      onClick={() => { addRecent(query); reset(); onClose(); }}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-[var(--color-surface-warm)] active:bg-[var(--color-surface-warm)] transition-colors"
                    >
                      <div className="w-12 h-12 flex-none rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] overflow-hidden border border-[var(--color-surface-border)]">
                        {p.imageUrl ? (
                          <Image
              src={p.imageUrl} alt={name} width={48} height={48} quality={60} className="object-contain w-full h-full p-1" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xl">🛍️</div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-medium text-[var(--color-text-secondary)] line-clamp-2 leading-snug">{name}</p>
                        {p.categoryName && (
                          <p className="text-[12px] text-[var(--color-text-subtle)] mt-0.5">{p.categoryName}</p>
                        )}
                      </div>
                      <span className="flex-none text-[14px] font-bold text-[var(--color-cta)] tabular-nums">
                        {formatPrice(p.price)}
                      </span>
                    </Link>
                  );
                })}
              </section>
            )}

            {/* Categories */}
            {results.categories.length > 0 && (
              <section className={results.products.length > 0 ? 'border-t border-[var(--color-surface-muted)] mt-1' : ''}>
                <p className="px-4 pt-4 pb-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-subtle)]">
                  {isRTL ? 'الأقسام' : 'Catégories'}
                </p>
                {results.categories.map(c => (
                  <Link
                    key={c.id}
                    href={`/${locale}/category/${c.slug}`}
                    onClick={() => { reset(); onClose(); }}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-[var(--color-surface-warm)] active:bg-[var(--color-surface-warm)] transition-colors"
                  >
                    <div className="w-9 h-9 flex-none rounded-[var(--radius-sm)] bg-[var(--color-surface-muted)] flex items-center justify-center">
                      <Tag size={14} strokeWidth={1.8} className="text-[var(--color-text-muted)]" />
                    </div>
                    <span className="flex-1 text-[14px] font-medium text-[var(--color-text-secondary)]">
                      {isRTL ? c.nameAr : c.nameFr}
                    </span>
                    <ArrowRight size={14} className={cn('text-[var(--color-text-subtle)]', isRTL && 'rotate-180')} />
                  </Link>
                ))}
              </section>
            )}

            {/* See all */}
            {hasResults && (
              <div className="px-4 py-4 border-t border-[var(--color-surface-muted)] mt-1">
                <button
                  onClick={() => submit(query)}
                  className="flex items-center justify-center gap-2 w-full h-[48px] rounded-[var(--radius-md)] border border-[var(--color-surface-border)] text-[14px] font-semibold text-[var(--color-cta)] hover:bg-[var(--color-surface-warm)] active:bg-[var(--color-surface-border)] transition-colors"
                >
                  {isRTL
                    ? `عرض كل نتائج "${query}"`
                    : `Voir tous les résultats pour « ${query} »`}
                  <ArrowRight size={15} className={cn(isRTL && 'rotate-180')} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
