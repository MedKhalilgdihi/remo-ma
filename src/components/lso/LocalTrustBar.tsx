'use client';

/**
 * LocalTrustBar — Horizontal trust signal bar with local Moroccan signals.
 *
 * Displays: COD availability, delivery time, city count, payment methods.
 * Scrollable on mobile. Used in checkout + product detail pages.
 * City-aware: shows personalized delivery time if city is detected.
 */

import { useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  Truck, ShieldCheck, CreditCard,
  MapPin, Clock, RefreshCw,
} from 'lucide-react';
import { getCity } from '@/lib/lso/cities';
import { formatDeliveryTime } from '@/lib/lso/cities';
import { cn } from '@/lib/utils';
import { RETURN_WINDOW_DAYS, daysFr, withinDaysAr } from '@/lib/geo/facts';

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
  const cityName     = city ? (isAr ? city.nameAr : city.nameFr) : null;
  const cod          = city ? city.delivery.codAvailable : true;
  const deliveryFee  = city ? city.delivery.feeMad : 10;
  const freeAt       = city ? city.delivery.freeThreshold : 299;

  const trustItems = [
    {
      icon:  ShieldCheck,
      label: isAr ? 'منتجات أصلية 100٪' : 'Produits 100% authentiques',
      color: '#16A34A',
    },
    {
      icon:  CreditCard,
      label: cod
        ? (isAr ? 'دفع عند الاستلام' : 'Paiement à la livraison')
        : (isAr ? 'دفع آمن اونلاين' : 'Paiement sécurisé'),
      color: '#2563EB',
    },
    {
      icon:  Truck,
      label: cityName && deliveryTime
        ? (isAr ? `توصيل ${cityName} ${deliveryTime}` : `Livraison ${cityName} ${deliveryTime}`)
        : (isAr ? 'توصيل في المغرب' : 'Livraison Maroc 24-72h'),
      color: city?.accentColor ?? 'var(--color-primary)',
    },
    {
      icon:  MapPin,
      label: isAr ? '+200 مدينة مغربية' : '+200 villes au Maroc',
      color: '#D97706',
    },
    {
      icon:  Clock,
      label: deliveryFee === 0
        ? (isAr ? 'توصيل مجاني' : 'Livraison gratuite')
        : (isAr ? `توصيل مجاني من ${freeAt} درهم` : `Livraison offerte dès ${freeAt} MAD`),
      color: '#7C3AED',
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
              ? 'اعرف وقت التوصيل لمدينتك ←'
              : 'Voir les délais pour votre ville →'}
          </Link>
        </div>
      )}
    </div>
  );
}
