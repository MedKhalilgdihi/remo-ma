'use client';

/**
 * LocalTrustBar — Horizontal trust signal bar with local Moroccan signals.
 *
 * Displays: COD availability, delivery time, delivery fee, returns.
 * Every value comes from lib/geo/facts.ts (no city counts, no "100%").
 * Scrollable on mobile. Used in checkout + product detail pages.
 * City-aware: shows personalized delivery time if city is detected.
 */

import { useSyncExternalStore } from 'react';
import Link from '@/components/ui/ShopLink';
import { Truck, Banknote, MapPin, RefreshCw } from 'lucide-react';
import { getCity, formatDeliveryTime, formatDeliveryFee } from '@/lib/lso/cities';
import { cn } from '@/lib/utils';
import {
  RETURN_WINDOW_DAYS,
  DELIVERY_DAYS_TYPICAL,
  SHIPPING_FEE_MIN,
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE_MAX,
  daysFr,
  withinDaysAr,
} from '@/lib/geo/facts';

interface LocalTrustBarProps {
  locale:     string;
  className?: string;
  /** Show compact version (2 rows instead of scroll) */
  compact?:   boolean;
}

const STORAGE_KEY = 'remo_city_preference';

function subscribeToStorage(callback: () => void) {
  window.addEventListener('storage', callback);
  return () => window.removeEventListener('storage', callback);
}
const getServerSnapshot = () => null;
const getClientSnapshot = () => localStorage.getItem(STORAGE_KEY);

export default function LocalTrustBar({ locale, className, compact = false }: LocalTrustBarProps) {
  const isAr = locale === 'ar';

  const citySlug = useSyncExternalStore(subscribeToStorage, getClientSnapshot, getServerSnapshot);

  const city         = citySlug ? getCity(citySlug) : undefined;
  const deliveryTime = city ? formatDeliveryTime(city, isAr ? 'ar' : 'fr') : null;
  const deliveryFee  = city ? formatDeliveryFee(city, isAr ? 'ar' : 'fr') : null;
  const cityName     = city ? (isAr ? city.nameAr : city.nameFr) : null;
  const { min, max } = DELIVERY_DAYS_TYPICAL;

  const trustItems = [
    {
      icon:  Banknote,
      // Cash on delivery is the only payment method (lib/geo/facts.ts)
      label: isAr ? 'الدفع عند الاستلام' : 'Paiement à la livraison',
      color: '#2563EB',
    },
    {
      icon:  Truck,
      label: cityName && deliveryTime
        ? (isAr ? `توصيل ${cityName} ${deliveryTime}` : `Livraison ${cityName} ${deliveryTime}`)
        : (isAr ? `توصيل ${min}-${max} أيام` : `Livraison ${min}-${max} jours`),
      color: city?.accentColor ?? 'var(--color-primary)',
    },
    {
      icon:  MapPin,
      label: deliveryFee
        ? (isAr ? `رسوم التوصيل ${deliveryFee}` : `Frais de livraison ${deliveryFee}`)
        : (isAr ? `رسوم ${SHIPPING_FEE_MIN}-${SHIPPING_FEE_MAX} درهم، مجاني من ${FREE_SHIPPING_THRESHOLD}` : `Frais ${SHIPPING_FEE_MIN}-${SHIPPING_FEE_MAX} MAD, offerts dès ${FREE_SHIPPING_THRESHOLD}`),
      color: '#D97706',
    },
    {
      icon:  RefreshCw,
      label: isAr
        ? `إرجاع ${withinDaysAr(RETURN_WINDOW_DAYS)}`
        : `Retour sous ${daysFr(RETURN_WINDOW_DAYS)}`,
      color: '#0891B2',
    },
  ];

  return (
    <div className={cn('w-full', className)}>
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        className={cn(
          compact
            ? 'grid grid-cols-2 gap-2'
            : 'flex gap-3 overflow-x-auto scrollbar-none pb-1',
        )}
      >
        {trustItems.map(({ icon: Icon, label, color }) => (
          <div
            key={label}
            className={cn(
              'flex items-center gap-2 px-3 py-2 rounded-[var(--radius-lg)]',
              'bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]',
              compact ? 'min-w-0' : 'flex-none',
              'text-[12px] font-semibold text-[var(--color-text-primary)]',
            )}
          >
            <Icon size={13} style={{ color }} className="flex-none" />
            <span className="whitespace-nowrap">{label}</span>
          </div>
        ))}
      </div>

      {/* City delivery link — shows when no city is selected */}
      {!citySlug && (
        <div className="mt-2 text-center">
          <Link
            href={`/${locale}/livraison`}
            className="text-[11px] text-[var(--color-primary)] hover:underline font-medium"
          >
            {isAr
              ? 'اعرف رسوم التوصيل لمدينتك ←'
              : 'Voir les frais pour votre ville →'}
          </Link>
        </div>
      )}
    </div>
  );
}
