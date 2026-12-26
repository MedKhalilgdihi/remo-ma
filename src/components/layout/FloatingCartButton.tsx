'use client';

/**
 * FloatingCartButton — persistent mini-cart FAB on mobile.
 *
 * Appears above the MobileBottomNav when the cart has items.
 * Hidden on product pages (where StickyBuyBar handles conversion).
 * Uses useCartStore for live item count.
 * Animated entrance: slides up + fades in.
 */
import Link from '@/components/ui/ShopLink';
import { ShoppingBag } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useLocale } from 'next-intl';
import { cn } from '@/lib/utils';
import { useCartStore } from '@/store/cartStore';
import { useHasMounted } from '@/hooks/useHasMounted';

export default function FloatingCartButton() {
  const locale    = useLocale();
  const pathname  = usePathname();
  const storedCount = useCartStore((s) => s.itemCount);
  const mounted     = useHasMounted();
  const itemCount   = mounted ? storedCount : 0;

  // Hide on PDP — StickyBuyBar owns that surface; and on the cart and
  // checkout themselves (it pointed to the page already open and covered
  // the checkout button)
  const hidden = pathname.includes('/product/') || pathname.endsWith('/cart') || pathname.includes('/checkout');
  if (hidden || itemCount === 0) return null;

  return (
    <Link
      href={`/${locale}/cart`}
      aria-label={`Panier (${itemCount})`}
      className={cn(
        // Mobile only
        'md:hidden',
        // Position: above MobileBottomNav (56px) + small gap
        'fixed bottom-[68px] right-4 z-45',
        // Shape
        'w-[54px] h-[54px] rounded-full',
        // Visual
        'bg-[var(--color-text-primary)] text-white',
        'shadow-[0_4px_20px_rgba(0,0,0,0.28)]',
        // Layout
        'flex items-center justify-center',
        // Interaction
        'active:scale-95 transition-transform duration-150',
        // Entrance animation
        'animate-fade-up',
      )}
    >
      <ShoppingBag size={22} strokeWidth={1.75} aria-hidden="true" />

      {/* Item count badge */}
      <span
        className={cn(
          'absolute -top-1 -right-1',
          'min-w-[20px] h-[20px] px-[4px]',
          'flex items-center justify-center',
          'bg-[var(--color-primary)] text-white',
          'text-[10px] font-black rounded-full leading-none tabular-nums',
          'shadow-[0_2px_6px_rgba(4,120,87,0.45)]',
          // Pulse to draw attention
          'animate-[pulse_2s_ease-in-out_infinite]',
        )}
        aria-hidden="true"
      >
        {itemCount > 9 ? '9+' : itemCount}
      </span>
    </Link>
  );
}
