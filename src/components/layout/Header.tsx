'use client';

/**
 * Header — Remo.ma premium navigation.
 * navCategories are always resolved server-side (layout.tsx) to prevent hydration mismatches.
 */

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, ShoppingBag, Menu, X, ArrowRight, PackageSearch } from 'lucide-react';
import { cn } from '@/lib/utils';
import dynamic from 'next/dynamic';

/** Grey bar shown while the desktop search box loads (same height: no layout shift). */
function SearchBoxPlaceholder() {
  return <div className="h-9 w-full rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] animate-pulse" aria-hidden="true" />;
}

// SearchCombobox is 600+ lines — its own chunk, loaded only where it is shown:
// the desktop header bar (md and up) and the mobile drawer once opened.
const SearchCombobox = dynamic(
  () => import('@/components/search/SearchCombobox'),
  { ssr: false, loading: SearchBoxPlaceholder }
);
import LanguageSwitcher from '@/components/layout/LanguageSwitcher';
import ThemeToggle from '@/components/layout/ThemeToggle';
import type { Category } from '@/types';
import type { QuickCategory } from '@/lib/search/config';
import { OPEN_MENU_EVENT } from '@/components/layout/menu-events';
import { useMediaQuery } from '@/hooks/useMediaQuery';

const SearchOverlay = dynamic(() => import('@/components/search/SearchOverlay'), { ssr: false });

interface HeaderProps {
  cartCount?:     number;
  locale:         string;
  navCategories:  Category[];
  /** Category chips of the search dropdown (live WooCommerce categories) */
  searchCategories?: QuickCategory[];
}

function Logo({ locale }: { locale: string }) {
  return (
    <Link
      href={`/${locale}`}
      className="flex-shrink-0 flex items-center select-none"
      aria-label="Remo.ma — Accueil"
    >
      <span className="text-[20px] sm:text-[22px] font-black tracking-[-0.04em] leading-none text-[var(--color-text-primary)]">
        remo<span className="text-[var(--color-accent)]">.ma</span>
      </span>
    </Link>
  );
}

// CartBadgeClient: dynamic client component that reads from Zustand cart store
const CartBadgeClient = dynamic(
  () => import('@/components/layout/CartBadgeClient'),
  { ssr: false }
);

export default function Header({ cartCount = 0, locale, navCategories, searchCategories }: HeaderProps) {
  const isRTL = locale === 'ar';

  const [menuOpen,   setMenuOpen]   = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled,   setScrolled]   = useState(false);
  // The header search box is CSS-hidden below md (phones use the search
  // icon → SearchOverlay). Mounting it there anyway downloaded and ran the
  // combobox on every phone page load for nothing.
  const isDesktop = useMediaQuery('(min-width: 768px)');

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 4);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    const open = () => setMenuOpen(true);
    window.addEventListener(OPEN_MENU_EVENT, open);
    return () => window.removeEventListener(OPEN_MENU_EVENT, open);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  return (
    <>
      {/* ── Main header ── */}
      <header
        dir={isRTL ? 'rtl' : 'ltr'}
        className={cn(
          'sticky top-0 z-50',
          'bg-white/96 backdrop-blur-[12px]',
          'border-b border-[var(--color-surface-border)]',
          'transition-shadow duration-200',
          scrolled && 'shadow-[0_1px_12px_rgba(0,0,0,0.07)]',
        )}
      >
        <div className="container-remo">
          {/* Direction comes from dir="rtl" — no row-reverse (it un-mirrored Arabic) */}
          <div className="flex items-center h-[64px] gap-3">

            {/* Mobile menu button */}
            <button
              onClick={() => setMenuOpen(true)}
              className="flex md:hidden items-center justify-center w-10 h-10 -ms-2 text-[var(--color-text-primary)] rounded-[var(--radius-md)] hover:bg-[var(--color-surface-muted)] transition-colors flex-none"
              aria-label={isRTL ? 'القائمة' : 'Menu'}
            >
              <Menu size={21} strokeWidth={1.75} />
            </button>

            <Logo locale={locale} />

            <div className="hidden md:flex flex-1 justify-center px-6 min-w-0">
              <div className="w-full max-w-[560px]">
                {isDesktop
                  ? <SearchCombobox locale={locale} categories={searchCategories} />
                  : <SearchBoxPlaceholder />}
              </div>
            </div>

            {/* End actions */}
            <div className="flex items-center gap-1.5 flex-none ms-auto md:ms-0">
              <button
                onClick={() => setSearchOpen(true)}
                className="flex md:hidden items-center justify-center w-10 h-10 rounded-[var(--radius-md)] hover:bg-[var(--color-surface-muted)] transition-colors text-[var(--color-text-primary)]"
                aria-label={isRTL ? 'البحث' : 'Rechercher'}
              >
                <Search size={19} strokeWidth={1.75} />
              </button>

              {/* Language: here from sm up; in the drawer on small phones */}
              <LanguageSwitcher className="hidden sm:inline-flex" />

              <ThemeToggle locale={locale} />

              <Link
                href={`/${locale}/cart`}
                className="relative flex items-center justify-center w-10 h-10 rounded-[var(--radius-md)] hover:bg-[var(--color-surface-muted)] transition-colors text-[var(--color-text-primary)]"
                aria-label={isRTL ? `سلة التسوق (${cartCount})` : `Panier (${cartCount})`}
              >
                <ShoppingBag size={19} strokeWidth={1.75} />
                <CartBadgeClient />
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* ── Desktop category nav ── */}
      {navCategories.length > 0 && (
        <nav
          dir={isRTL ? 'rtl' : 'ltr'}
          className="hidden md:block bg-white border-b border-[var(--color-surface-border)]"
          aria-label={isRTL ? 'التنقل بين الأقسام' : 'Navigation par catégorie'}
        >
          <div className="container-remo">
            <ul className="flex items-center gap-7 h-[44px] overflow-x-auto scroll-hide">
              {navCategories.map(cat => (
                <li key={cat.slug} className="flex-none">
                  <Link
                    href={`/${locale}/category/${cat.slug}`}
                    className={cn(
                      'text-[13.5px] font-medium text-[var(--color-text-secondary)]',
                      'hover:text-[var(--color-text-primary)] transition-colors duration-150',
                      'whitespace-nowrap',
                      'relative after:absolute after:bottom-[-1px] after:inset-x-0',
                      'after:h-[1.5px] after:bg-[var(--color-text-primary)]',
                      'after:scale-x-0 hover:after:scale-x-100',
                      'after:transition-transform after:duration-200 after:origin-left',
                      isRTL && 'after:origin-right',
                    )}
                  >
                    {isRTL ? cat.name.ar : cat.name.fr}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      )}

      {/* ── Mobile search overlay ── */}
      {searchOpen && (
        <SearchOverlay locale={locale} categories={searchCategories} onClose={() => setSearchOpen(false)} />
      )}

      {/* ── Mobile drawer — with focus trap + Escape to close ── */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={isRTL ? 'القائمة الرئيسية' : 'Menu principal'}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setMenuOpen(false);
            // Focus trap: cycle Tab within drawer
            if (e.key === 'Tab') {
              const drawer = e.currentTarget.querySelector('[data-drawer]');
              if (!drawer) return;
              const focusable = drawer.querySelectorAll<HTMLElement>(
                'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])'
              );
              if (focusable.length === 0) return;
              const first = focusable[0];
              const last = focusable[focusable.length - 1];
              if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
              } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
              }
            }
          }}
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={() => setMenuOpen(false)} />
          <div
            data-drawer
            className={cn(
              'absolute inset-y-0 w-[300px] bg-white flex flex-col',
              'shadow-[4px_0_32px_rgba(0,0,0,0.12)]',
              isRTL ? 'right-0' : 'left-0',
            )}
            onClick={e => e.stopPropagation()}
            ref={(el) => { if (el) { const btn = el.querySelector('button'); btn?.focus(); } }}
          >
            <div className="flex items-center justify-between px-5 h-[64px] border-b border-[var(--color-surface-border)]">
              <Logo locale={locale} />
              <button
                onClick={() => setMenuOpen(false)}
                aria-label={isRTL ? 'إغلاق القائمة' : 'Fermer le menu'}
                className="flex items-center justify-center w-8 h-8 rounded-[var(--radius-sm)] hover:bg-[var(--color-surface-muted)] transition-colors text-[var(--color-text-muted)]"
              >
                <X size={18} strokeWidth={1.75} />
              </button>
            </div>

            <div className="px-4 py-3 border-b border-[var(--color-surface-border)]">
              <SearchCombobox locale={locale} categories={searchCategories} onClose={() => setMenuOpen(false)} />
            </div>

            <nav className="flex-1 overflow-y-auto py-3" dir={isRTL ? 'rtl' : 'ltr'}>
              <p className="px-5 mb-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--color-text-subtle)]">
                {isRTL ? 'الأقسام' : 'Catégories'}
              </p>
              <ul>
                {navCategories.map(cat => (
                  <li key={cat.slug}>
                    <Link
                      href={`/${locale}/category/${cat.slug}`}
                      className={cn(
                        'flex items-center justify-between px-5 py-3',
                        'text-[14.5px] font-[450] text-[var(--color-text-secondary)]',
                        'hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-muted)] transition-colors',
                      )}
                      onClick={() => setMenuOpen(false)}
                    >
                      {isRTL ? cat.name.ar : cat.name.fr}
                      <ArrowRight size={14} strokeWidth={1.75} className={cn('text-[var(--color-text-subtle)]', isRTL && 'rotate-180')} />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="border-t border-[var(--color-surface-border)] p-4 flex flex-col gap-2">
              <Link
                href={`/${locale}/cart`}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-[var(--radius-sm)] text-[13.5px] font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)] transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                <ShoppingBag size={16} strokeWidth={1.75} />
                {isRTL ? 'سلة التسوق' : 'Panier'}
                {cartCount > 0 && (
                  <span className="ms-auto text-[11px] font-bold text-[var(--color-text-muted)]">{cartCount}</span>
                )}
              </Link>
              <Link
                href={`/${locale}/track-order`}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-[var(--radius-sm)] text-[13.5px] font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)] transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                <PackageSearch size={16} strokeWidth={1.75} />
                {isRTL ? 'تتبع طلبي' : 'Suivre ma commande'}
              </Link>
              {/* Language toggle in drawer */}
              <div className="flex items-center justify-between gap-2.5 px-3 py-2">
                <span className="text-[12.5px] text-[var(--color-text-muted)]">
                  {isRTL ? 'اللغة' : 'Langue'}
                </span>
                <LanguageSwitcher />
              </div>
              <div className="flex items-center justify-between gap-2.5 px-3 py-1">
                <span className="text-[12.5px] text-[var(--color-text-muted)]">
                  {isRTL ? 'المظهر' : 'Affichage'}
                </span>
                <ThemeToggle locale={locale} showLabel />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
