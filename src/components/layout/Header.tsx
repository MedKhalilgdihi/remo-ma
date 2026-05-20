'use client';

/**
 * Header — Remo.ma premium navigation.
 * Updated: SearchBar replaced with SearchCombobox (desktop)
 *          and SearchOverlay (mobile full-screen).
 */

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, ShoppingBag, User, Menu, X, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SearchCombobox } from '@/components/search';
import dynamic from 'next/dynamic';

// Lazy-load the heavy mobile overlay
const SearchOverlay = dynamic(() => import('@/components/search/SearchOverlay'), { ssr: false });

interface HeaderProps {
  cartCount?: number;
  locale:     string;
}

const NAV_CATEGORIES = [
  { slug: 'electronique',  fr: '\xc9lectronique',  ar: 'الإلكترونيات' },
  { slug: 'mode',          fr: 'Mode',           ar: 'الأزياء'     },
  { slug: 'maison',        fr: 'Maison & D\xe9co',  ar: 'المنزل'      },
  { slug: 'beaute',        fr: 'Beaut\xe9',         ar: 'الجمال'      },
  { slug: 'sport',         fr: 'Sport',          ar: 'الرياضة'     },
  { slug: 'enfants',       fr: 'Enfants',        ar: 'الأطفال'     },
  { slug: 'informatique',  fr: 'Informatique',   ar: 'الكمبيوتر'   },
];

function Logo({ locale }: { locale: string }) {
  return (
    <Link
      href={`/${locale}`}
      className="flex-shrink-0 flex items-center select-none"
      aria-label="Remo.ma — Accueil"
    >
      <span className="text-[22px] sm:text-[23px] font-black tracking-[-0.04em] leading-none text-[var(--color-text-primary)]">
        remo<span className="text-[var(--color-accent)]">.ma</span>
      </span>
    </Link>
  );
}

function CartBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span
      className="absolute -top-1 -right-1 min-w-[15px] h-[15px] flex items-center justify-center px-[3px] bg-[var(--color-text-primary)] text-white text-[9px] font-bold rounded-full leading-none tabular-nums"
      aria-hidden="true"
    >
      {count > 9 ? '9+' : count}
    </span>
  );
}

export default function Header({ cartCount = 0, locale }: HeaderProps) {
  const isRTL              = locale === 'ar';
  const [menuOpen,    setMenuOpen]    = useState(false);
  const [searchOpen,  setSearchOpen]  = useState(false);
  const [scrolled,    setScrolled]    = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 4);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  return (
    <>
      {/* ── Announcement bar ── */}
      <div className="bg-[#111009] text-white/65 text-center py-2 px-4" dir={isRTL ? 'rtl' : 'ltr'}>
        <p className="text-[10.5px] tracking-[0.04em] font-medium">
          {isRTL
            ? 'توصيل مجاني في جميع أنحاء المغرب ابتداءً من 500 درهم'
            : 'Livraison gratuite partout au Maroc d\xe8s 500 DH'}
        </p>
      </div>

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
          <div className={cn('flex items-center h-[60px] gap-3', isRTL && 'flex-row-reverse')}>

            {/* Mobile menu button */}
            <button
              onClick={() => setMenuOpen(true)}
              className="flex md:hidden items-center justify-center w-9 h-9 -ml-1 text-[var(--color-text-primary)] rounded-[8px] hover:bg-[var(--color-surface-muted)] transition-colors flex-none"
              aria-label={isRTL ? 'القائمة' : 'Menu'}
            >
              <Menu size={20} strokeWidth={1.75} />
            </button>

            <Logo locale={locale} />

            {/*
              Desktop search — flex-1 wrapper fills all space between logo and icons.
              SearchCombobox is max-w capped and centered inside.
            */}
            <div className="hidden md:flex flex-1 justify-center px-4 min-w-0">
              <div className="w-full max-w-[520px]">
                <SearchCombobox locale={locale} />
              </div>
            </div>

            {/* Right actions — always pinned to far right */}
            <div className={cn(
              'flex items-center gap-0.5 flex-none',
              isRTL ? 'mr-auto' : 'ml-auto md:ml-0',
            )}>

              {/* Mobile search trigger */}
              <button
                onClick={() => setSearchOpen(true)}
                className="flex md:hidden items-center justify-center w-9 h-9 rounded-[8px] hover:bg-[var(--color-surface-muted)] transition-colors text-[var(--color-text-primary)]"
                aria-label={isRTL ? 'البحث' : 'Rechercher'}
              >
                <Search size={18} strokeWidth={1.75} />
              </button>

              <Link
                href={`/${locale}/account`}
                className="hidden sm:flex items-center justify-center w-9 h-9 rounded-[8px] hover:bg-[var(--color-surface-muted)] transition-colors text-[var(--color-text-primary)]"
                aria-label={isRTL ? 'حسابي' : 'Mon compte'}
              >
                <User size={18} strokeWidth={1.75} />
              </Link>

              <Link
                href={`/${locale}/cart`}
                className="relative flex items-center justify-center w-9 h-9 rounded-[8px] hover:bg-[var(--color-surface-muted)] transition-colors text-[var(--color-text-primary)]"
                aria-label={isRTL ? `سلة التسوق (${cartCount})` : `Panier (${cartCount})`}
              >
                <ShoppingBag size={18} strokeWidth={1.75} />
                <CartBadge count={cartCount} />
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* ── Desktop category nav ── */}
      <nav
        dir={isRTL ? 'rtl' : 'ltr'}
        className="hidden md:block bg-white border-b border-[var(--color-surface-border)]"
        aria-label={isRTL ? 'التنقل بين الأقسام' : 'Navigation par cat\xe9gorie'}
      >
        <div className="container-remo">
          <ul className={cn('flex items-center gap-7 h-[42px]', isRTL && 'flex-row-reverse')}>
            {NAV_CATEGORIES.map(cat => (
              <li key={cat.slug}>
                <Link
                  href={`/${locale}/category/${cat.slug}`}
                  className={cn(
                    'text-[12.5px] font-medium text-[var(--color-text-muted)]',
                    'hover:text-[var(--color-text-primary)] transition-colors duration-150',
                    'whitespace-nowrap',
                    'relative after:absolute after:bottom-[-1px] after:inset-x-0',
                    'after:h-[1.5px] after:bg-[var(--color-text-primary)]',
                    'after:scale-x-0 hover:after:scale-x-100',
                    'after:transition-transform after:duration-200 after:origin-left',
                    isRTL && 'after:origin-right',
                  )}
                >
                  {isRTL ? cat.ar : cat.fr}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* ── Mobile search overlay ── */}
      {searchOpen && (
        <SearchOverlay locale={locale} onClose={() => setSearchOpen(false)} />
      )}

      {/* ── Mobile drawer ── */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={() => setMenuOpen(false)} />
          <div
            className={cn(
              'absolute inset-y-0 w-[300px] bg-white flex flex-col',
              'shadow-[4px_0_32px_rgba(0,0,0,0.12)]',
              isRTL ? 'right-0' : 'left-0',
            )}
            onClick={e => e.stopPropagation()}
          >
            <div className={cn('flex items-center justify-between px-5 h-[60px] border-b border-[var(--color-surface-border)]', isRTL && 'flex-row-reverse')}>
              <Logo locale={locale} />
              <button
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-center w-8 h-8 rounded-[8px] hover:bg-[var(--color-surface-muted)] transition-colors text-[var(--color-text-muted)]"
              >
                <X size={18} strokeWidth={1.75} />
              </button>
            </div>

            {/* Inline search in drawer */}
            <div className="px-4 py-3 border-b border-[var(--color-surface-border)]">
              <SearchCombobox locale={locale} onClose={() => setMenuOpen(false)} />
            </div>

            <nav className="flex-1 overflow-y-auto py-3" dir={isRTL ? 'rtl' : 'ltr'}>
              <p className="px-5 mb-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--color-text-subtle)]">
                {isRTL ? 'الأقسام' : 'Cat\xe9gories'}
              </p>
              <ul>
                {NAV_CATEGORIES.map(cat => (
                  <li key={cat.slug}>
                    <Link
                      href={`/${locale}/category/${cat.slug}`}
                      className={cn(
                        'flex items-center justify-between px-5 py-3',
                        'text-[14px] font-[450] text-[var(--color-text-secondary)]',
                        'hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-muted)] transition-colors',
                        isRTL && 'flex-row-reverse',
                      )}
                      onClick={() => setMenuOpen(false)}
                    >
                      {isRTL ? cat.ar : cat.fr}
                      <ArrowRight size={14} strokeWidth={1.75} className={cn('text-[var(--color-text-subtle)]', isRTL && 'rotate-180')} />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="border-t border-[var(--color-surface-border)] p-4 flex flex-col gap-2">
              <Link
                href={`/${locale}/account`}
                className={cn('flex items-center gap-2.5 px-3 py-2.5 rounded-[8px] text-[13.5px] font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)] transition-colors', isRTL && 'flex-row-reverse')}
                onClick={() => setMenuOpen(false)}
              >
                <User size={16} strokeWidth={1.75} />
                {isRTL ? 'حسابي' : 'Mon compte'}
              </Link>
              <Link
                href={`/${locale}/cart`}
                className={cn('flex items-center gap-2.5 px-3 py-2.5 rounded-[8px] text-[13.5px] font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)] transition-colors', isRTL && 'flex-row-reverse')}
                onClick={() => setMenuOpen(false)}
              >
                <ShoppingBag size={16} strokeWidth={1.75} />
                {isRTL ? 'سلة التسوق' : 'Panier'}
                {cartCount > 0 && (
                  <span className="ml-auto text-[11px] font-bold text-[var(--color-text-muted)]">{cartCount}</span>
                )}
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
