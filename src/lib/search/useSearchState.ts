'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { SEARCH_CONFIG } from './config';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface SearchProduct {
  id:           string;
  slug:         string;
  nameFr:       string;
  nameAr:       string;
  price:        number;
  imageUrl:     string | null;
  categoryName: string | null;
}

export interface SearchCategory {
  id:    string;
  slug:  string;
  nameFr: string;
  nameAr: string;
  count:  number;
}

/** Phase 5: Compatibility context surfaced when query matches a device name */
export interface SearchCompatibilityContext {
  deviceSlug?:  string;
  deviceName?:  string;
  brand?:       string;
  accessories: Array<{
    categorySlug:  string;
    categoryName:  { fr: string; ar: string };
    icon:          string;
    hrefFr:        string;
    hrefAr:        string;
  }>;
}

export interface SearchResults {
  products:              SearchProduct[];
  categories:            SearchCategory[];
  /** Present when query resolves to a known device */
  compatibilityContext?: SearchCompatibilityContext;
}

// ── localStorage helper (SSR-safe) ────────────────────────────────────────────

function readRecent(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(SEARCH_CONFIG.recentKey) ?? '[]');
  } catch {
    return [];
  }
}

function writeRecent(items: string[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SEARCH_CONFIG.recentKey, JSON.stringify(items));
}

// ── Hook ─────────────────────────────────────────────────────────────────────

export interface UseSearchStateReturn {
  query:          string;
  setQuery:       (q: string) => void;
  open:           boolean;
  setOpen:        (v: boolean) => void;
  results:        SearchResults;
  loading:        boolean;
  activeIndex:    number;
  setActiveIndex: (i: number) => void;
  recentSearches: string[];
  addRecent:      (term: string) => void;
  removeRecent:   (term: string) => void;
  clearRecent:    () => void;
  allItems:       string[];   // flat array for keyboard nav
  reset:          () => void;
  locale:         string;
}

export function useSearchState(locale: string): UseSearchStateReturn {
  const [query,       setQueryRaw]    = useState('');
  const [open,        setOpen]        = useState(false);
  const [results,     setResults]     = useState<SearchResults>({ products: [], categories: [] });
  const [loading,     setLoading]     = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  // Hydrate recent from localStorage after mount
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRecentSearches(readRecent());
  }, []);

  const abortRef = useRef<AbortController | null>(null);

  const setQuery = useCallback((q: string) => {
    setQueryRaw(q);
    setActiveIndex(-1);
  }, []);

  // Debounced fetch
  useEffect(() => {
    if (query.length < SEARCH_CONFIG.minChars) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResults({ products: [], categories: [] });
      setLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      abortRef.current = new AbortController();
      setLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(query)}&locale=${locale}&limit=${SEARCH_CONFIG.maxProducts}`,
          { signal: abortRef.current.signal },
        );
        if (!res.ok) throw new Error('search failed');
        const data: SearchResults = await res.json();
        setResults(data);
      } catch (err) {
        if ((err as { name?: string }).name !== 'AbortError') {
          setResults({ products: [], categories: [] });
        }
      } finally {
        setLoading(false);
      }
    }, SEARCH_CONFIG.debounceMs);

    return () => clearTimeout(timer);
  }, [query, locale]);

  const addRecent = useCallback((term: string) => {
    setRecentSearches(prev => {
      const next = [term, ...prev.filter(s => s !== term)].slice(0, SEARCH_CONFIG.recentLimit);
      writeRecent(next);
      return next;
    });
  }, []);

  const removeRecent = useCallback((term: string) => {
    setRecentSearches(prev => {
      const next = prev.filter(s => s !== term);
      writeRecent(next);
      return next;
    });
  }, []);

  const clearRecent = useCallback(() => {
    setRecentSearches([]);
    writeRecent([]);
  }, []);

  const reset = useCallback(() => {
    setQueryRaw('');
    setResults({ products: [], categories: [] });
    setActiveIndex(-1);
    setLoading(false);
    setOpen(false);
  }, []);

  // Flat list of navigable results for keyboard nav
  const navItems: string[] = [
    ...results.products.map(p => p.slug),
    ...results.categories.map(c => c.slug),
  ];

  return {
    query,
    setQuery,
    open,
    setOpen,
    results,
    loading,
    activeIndex,
    setActiveIndex,
    recentSearches,
    addRecent,
    removeRecent,
    clearRecent,
    allItems: navItems,
    reset,
    locale,
  };
}
