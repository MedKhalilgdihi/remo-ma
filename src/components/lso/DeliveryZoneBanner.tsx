'use client';

/**
 * DeliveryZoneBanner — Full-width city coverage banner.
 *
 * Used on homepage (below hero) and checkout page.
 * Shows all 6 cities as clickable pills with delivery time.
 * Highlights the user's selected city.
 * Links to /livraison/[city] for rich local SEO.
 */

import { useSyncExternalStore, useCallback } from 'react';
import Link from '@/components/ui/ShopLink';
import { Truck } from 'lucide-react';
import { getCitiesSortedByRank, formatDeliveryTime } from '@/lib/lso/cities';
import { cn } from '@/lib/utils';

interface DeliveryZoneBannerProps {
  locale:     string;
  className?: string;
}

const STORAGE_KEY = 'remo_city_preference';

/** Subscribe to localStorage changes for STORAGE_KEY */
function subscribeToStorage(callback: () => void) {
  window.addEventListener('storage', callback);
  return () => window.removeEventListener('storage', callback);
}

function getServerSnapshot() { return null; }
function getClientSnapshot() { return localStorage.getItem(STORAGE_KEY); }

export default function DeliveryZoneBanner({ locale, className }: DeliveryZoneBannerProps) {
  const isAr   = locale === 'ar';
  const cities = getCitiesSortedByRank();
  const loc    = isAr ? 'ar' : 'fr' as const;

  const citySlug = useSyncExternalStore(subscribeToStorage, getClientSnapshot, getServerSnapshot);

  const selectCity = useCallback((slug: string) => {
    localStorage.setItem(STORAGE_KEY, slug);
    // Dispatch storage event so useSyncExternalStore across tabs picks it up
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY, newValue: slug }));
  }, []);

  return (
    <section
      dir={isAr ? 'rtl' : 'ltr'}
      className={cn(
        'w-full bg-[var(--color-surface-card)] border-y border-[var(--color-surface-border)]',
        'py-2.5 px-4 overflow-hidden',
        className,
      )}
      aria-label={isAr ? 'مناطق التوصيل' : 'Zones de livraison'}
    >
      <div className="max-w-5xl mx-auto flex items-center gap-3">
        {/* Label */}
        <span className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--color-text-subtle)] flex-none">
          <Truck size={12} />
          <span className="hidden sm:inline">
            {isAr ? 'يوصل إلى:' : 'Livraison :'}
          </span>
        </span>

        {/* Cities scroll */}
        <div className="flex gap-2 overflow-x-auto scrollbar-none flex-1">
          {cities.map(city => {
            const name     = isAr ? city.nameAr : city.nameFr;
            const time     = formatDeliveryTime(city, loc);
            const selected = citySlug === city.slug;

            return (
              <Link
                key={city.slug}
                href={`/${locale}/livraison/${city.slug}`}
                onClick={() => selectCity(city.slug)}
                className={cn(
                  'flex-none flex items-center gap-1.5 px-3 py-1.5 rounded-full',
                  'text-[11px] font-bold transition-all duration-150 whitespace-nowrap',
                  selected
                    ? 'text-white'
                    : 'bg-[var(--color-surface-elevated)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]',
                )}
                style={selected ? { background: city.accentColor } : undefined}
              >
                <span
                  className={cn('w-1.5 h-1.5 rounded-full flex-none', selected && 'bg-white')}
                  style={!selected ? { background: city.accentColor } : undefined}
                  aria-hidden="true"
                />
                <span>{name}</span>
                <span className={cn('opacity-70', selected && 'opacity-90')}>{time}</span>
              </Link>
            );
          })}

          {/* National link */}
          <Link
            href={`/${locale}/livraison`}
            className="flex-none flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-semibold text-[var(--color-primary)] hover:underline whitespace-nowrap"
          >
            {isAr ? 'كل المدن' : 'Toutes les villes'}
          </Link>
        </div>
      </div>
    </section>
  );
}
