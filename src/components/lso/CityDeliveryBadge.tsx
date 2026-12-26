'use client';

/**
 * CityDeliveryBadge — Inline delivery signal for product/checkout pages.
 *
 * Shows: "Livraison Casablanca 24h" with city-specific color accent.
 * Detects city from localStorage preference (set by user selection).
 * Falls back to "Maroc entier" if no city selected.
 *
 * Usage:
 *   <CityDeliveryBadge locale="fr" />
 *   <CityDeliveryBadge locale="ar" citySlug="casablanca" />
 */

import { useState, useSyncExternalStore } from 'react';
import Link from '@/components/ui/ShopLink';
import { Truck, ChevronDown } from 'lucide-react';
import { getCity, getCitiesSortedByRank, formatDeliveryTime } from '@/lib/lso/cities';
import { cn } from '@/lib/utils';

interface CityDeliveryBadgeProps {
  locale:     string;
  citySlug?:  string;    // override — skip localStorage detection
  className?: string;
  compact?:   boolean;   // compact mode: icon + city name only
}

const STORAGE_KEY = 'remo_city_preference';

function subscribeToStorage(callback: () => void) {
  window.addEventListener('storage', callback);
  return () => window.removeEventListener('storage', callback);
}
const getServerSnapshot = () => null;
const getClientSnapshot = () => localStorage.getItem(STORAGE_KEY);

export default function CityDeliveryBadge({
  locale, citySlug: propSlug, className, compact = false,
}: CityDeliveryBadgeProps) {
  const isAr = locale === 'ar';
  const [showPicker, setShowPicker] = useState(false);

  // Read localStorage reactively — null on server (SSR-safe)
  const storedSlug = useSyncExternalStore(subscribeToStorage, getClientSnapshot, getServerSnapshot);

  // Prop override takes priority, then localStorage, then null
  const slug = propSlug ?? storedSlug;
  const city = slug ? getCity(slug) : undefined;
  const cities = getCitiesSortedByRank();

  function selectCity(s: string) {
    localStorage.setItem(STORAGE_KEY, s);
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY, newValue: s }));
    setShowPicker(false);
  }

  const deliveryTime = city ? formatDeliveryTime(city, isAr ? 'ar' : 'fr') : null;
  const cityName     = city ? (isAr ? city.nameAr : city.nameFr) : null;
  const accentColor  = city?.accentColor ?? 'var(--color-primary)';

  const label = city
    ? (isAr ? `توصيل ${cityName} ${deliveryTime}` : `Livraison ${cityName} ${deliveryTime}`)
    : (isAr ? 'توصيل في المغرب' : 'Livraison Maroc');

  if (compact) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 text-[11px] font-bold',
          className,
        )}
        style={{ color: accentColor }}
      >
        <Truck size={12} />
        {label}
      </span>
    );
  }

  return (
    <div className={cn('relative inline-block', className)}>
      <button
        onClick={() => setShowPicker(v => !v)}
        aria-expanded={showPicker}
        aria-haspopup="listbox"
        aria-label={isAr ? 'اختر مدينتك' : 'Choisir votre ville'}
        className={cn(
          'inline-flex items-center gap-2 h-8 px-3 rounded-full',
          'border transition-all duration-150 cursor-pointer',
          'text-[12px] font-bold select-none',
          'bg-[var(--color-surface-card)] border-[var(--color-surface-border)]',
          'hover:border-[var(--color-primary)] hover:shadow-sm',
        )}
        style={{ color: accentColor }}
      >
        <Truck size={13} />
        <span>{label}</span>
        <ChevronDown size={11} className={cn('opacity-50 transition-transform', showPicker && 'rotate-180')} />
      </button>

      {/* City picker dropdown */}
      {showPicker && (
        <div
          role="listbox"
          aria-label={isAr ? 'اختر مدينة' : 'Sélectionner une ville'}
          className={cn(
            'absolute top-full mt-2 z-50 min-w-[200px]',
            'bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]',
            'rounded-[var(--radius-lg)] shadow-xl overflow-hidden',
            isAr ? 'right-0' : 'left-0',
          )}
        >
          {/* Header */}
          <div className="px-3 py-2.5 border-b border-[var(--color-surface-border)]">
            <p className="text-[11px] font-bold text-[var(--color-text-subtle)]">
              {isAr ? 'اختر مدينتك' : 'Votre ville de livraison'}
            </p>
          </div>

          {/* City list */}
          {cities.map(c => {
            const cName = isAr ? c.nameAr : c.nameFr;
            const cTime = formatDeliveryTime(c, isAr ? 'ar' : 'fr');
            const isSelected = slug === c.slug;

            return (
              <button
                key={c.slug}
                role="option"
                aria-selected={isSelected}
                onClick={() => selectCity(c.slug)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5',
                  'text-left transition-colors text-[13px]',
                  isSelected
                    ? 'bg-[var(--color-surface-elevated)] font-bold'
                    : 'hover:bg-[var(--color-surface-elevated)] font-medium',
                )}
              >
                <span
                  className="w-2 h-2 rounded-full flex-none"
                  style={{ background: c.accentColor }}
                  aria-hidden="true"
                />
                <span className="flex-1 text-[var(--color-text-primary)]">{cName}</span>
                <span className="text-[11px] text-[var(--color-text-subtle)]">{cTime}</span>
              </button>
            );
          })}

          {/* Link to delivery page */}
          <div className="border-t border-[var(--color-surface-border)] p-2">
            <Link
              href={`/${locale}/livraison`}
              onClick={() => setShowPicker(false)}
              className="block w-full text-center text-[11px] font-semibold text-[var(--color-primary)] hover:underline py-1"
            >
              {isAr ? 'اعرف أكثر عن التوصيل' : 'En savoir plus sur la livraison'}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
