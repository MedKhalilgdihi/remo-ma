'use client';

/**
 * MobileBottomNav — persistent bottom navigation for mobile.
 *
 * 4 thumb-friendly tabs: Home, Categories (opens the Header drawer with the
 * category list), Cart, Order tracking. There is no customer account on the
 * site (orders are guest, cash on delivery), so no "Compte" tab: it used to
 * open api.remo.ma/my-account, which only redirected to the home page.
 * Cart count driven by useCartStore (live, no prop drilling).
 * Active tab: top-edge pip indicator.
 * iOS safe area aware.
 */
import Link from '@/components/ui/ShopLink';
import { usePathname } from 'next/navigation';
import { Home, Grid2x2, ShoppingBag, PackageSearch } from 'lucide-react';
import { useLocale } from 'next-intl';
import { cn } from '@/lib/utils';
import { useCartStore } from '@/store/cartStore';
import { OPEN_MENU_EVENT } from '@/components/layout/menu-events';
import { useHasMounted } from '@/hooks/useHasMounted';

interface NavItem {
  href:     (locale: string) => string;
  Icon:     React.ElementType;
  fr:       string;
  ar:       string;
  match:    (path: string) => boolean;
  /** Opens the category drawer instead of navigating */
  opensMenu?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    href:  locale => `/${locale}`,
    Icon:  Home,
    fr:    'Accueil',
    ar:    'الرئيسية',
    match: path => /^\/(fr|ar)?\/?$/.test(path),
  },
  {
    href:  locale => `/${locale}/plan-du-site`,
    Icon:  Grid2x2,
    fr:    'Catégories',
    ar:    'الأقسام',
    match: path => path.includes('/category'),
    opensMenu: true,
  },
  {
    href:  locale => `/${locale}/cart`,
    Icon:  ShoppingBag,
    fr:    'Panier',
    ar:    'السلة',
    match: path => path.includes('/cart'),
  },
  {
    href:  locale => `/${locale}/track-order`,
    Icon:  PackageSearch,
    fr:    'Suivi',
    ar:    'تتبع الطلب',
    match: path => path.includes('/track-order'),
  },
];

export default function MobileBottomNav() {
  const locale    = useLocale();
  const pathname  = usePathname();
  const isRTL     = locale === 'ar';
  const storedCount = useCartStore((s) => s.itemCount);
  const mounted     = useHasMounted();
  const cartCount   = mounted ? storedCount : 0;

  // Checkout is a focused flow with its own sticky "Commander" button,
  // which this bar used to cover on phones.
  if (pathname.includes('/checkout')) return null;

  return (
    <nav
      dir={isRTL ? 'rtl' : 'ltr'}
      aria-label={isRTL ? 'التنقل الرئيسي' : 'Navigation principale'}
      className={cn(
        'md:hidden',
        'fixed bottom-0 inset-x-0 z-40',
        'bg-white/96 backdrop-blur-[14px]',
        'border-t border-[var(--color-surface-border)]',
        'shadow-[0_-1px_20px_rgba(0,0,0,0.07)]',
      )}
    >
      {/* Direction comes from dir="rtl": no flex-row-reverse (it un-mirrored Arabic) */}
      <ul className="flex items-stretch">
        {NAV_ITEMS.map(({ href, Icon, fr, ar, match, opensMenu }) => {
          const isActive = match(pathname);
          const label    = isRTL ? ar : fr;
          const isCart   = fr === 'Panier';

          return (
            <li key={fr} className="flex-1 relative">
              {/* Active pip — top edge */}
              <span
                className={cn(
                  'absolute top-0 left-1/2 -translate-x-1/2',
                  'w-5 h-[2.5px] rounded-b-full',
                  'bg-[var(--color-text-primary)]',
                  'transition-all duration-200',
                  isActive ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0',
                )}
                aria-hidden="true"
              />

              {opensMenu ? (
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event(OPEN_MENU_EVENT))}
                  aria-label={label}
                  aria-haspopup="dialog"
                  className={cn(
                    'flex flex-col items-center justify-center gap-[5px]',
                    'h-[58px] w-full pt-1',
                    'touch-manipulation',
                    'transition-colors duration-150',
                    isActive ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-subtle)]',
                    'active:scale-90',
                  )}
                >
                  <span className="relative flex-none">
                    <Icon size={21} strokeWidth={isActive ? 2.1 : 1.6} aria-hidden="true" />
                  </span>
                  <span className={cn(
                    'text-[9.5px] font-medium leading-none',
                    isActive ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-subtle)]',
                  )}>
                    {label}
                  </span>
                </button>
              ) : (
              <Link
                href={href(locale)}
                aria-label={label}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center justify-center gap-[5px]',
                  'h-[58px] w-full pt-1',
                  'touch-manipulation',
                  'transition-colors duration-150',
                  isActive
                    ? 'text-[var(--color-text-primary)]'
                    : 'text-[var(--color-text-subtle)]',
                  'active:scale-90',
                )}
              >
                {/* Icon + optional badge */}
                <span className="relative flex-none">
                  <Icon
                    size={21}
                    strokeWidth={isActive ? 2.1 : 1.6}
                    aria-hidden="true"
                  />
                  {isCart && cartCount > 0 && (
                    <span
                      className="absolute -top-[7px] -right-[8px] min-w-[15px] h-[15px] flex items-center justify-center px-[3px] bg-[var(--color-primary)] text-white text-[8px] font-black rounded-full leading-none tabular-nums"
                      aria-hidden="true"
                    >
                      {cartCount > 9 ? '9+' : cartCount}
                    </span>
                  )}
                </span>

                {/* Label */}
                <span className={cn(
                  'text-[9.5px] font-medium leading-none',
                  isActive ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-subtle)]',
                )}>
                  {label}
                </span>
              </Link>
              )}
            </li>
          );
        })}
      </ul>

      {/* iOS home indicator safe area */}
      <div style={{ height: 'env(safe-area-inset-bottom, 0px)' }} className="bg-white/96" />
    </nav>
  );
}
