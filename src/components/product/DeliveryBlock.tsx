'use client';

/**
 * DeliveryBlock — City-aware delivery estimate + COD reassurance.
 *
 * Morocco UX: city-specific dates ("livraison à Casablanca demain") convert
 * far better than generic "2–4 jours". The city picker updates the estimate
 * instantly via local state — no network request needed.
 *
 * Sections:
 *  1. City selector chips — tap to get precise delivery window
 *  2. Estimated date range (bold, prominent)
 *  3. Free-shipping indicator
 *  4. COD row (always visible — the #1 Moroccan trust signal)
 */

import { useState } from 'react';
import { Truck, Banknote, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  deliveryConfig,
  codConfig,
  formatDeliveryRange,
} from '@/lib/product/config';
import { MOROCCAN_CITIES } from '@/lib/trust/config';
import type { MoroccanCity } from '@/lib/trust/config';

interface DeliveryBlockProps {
  isRTL?:     boolean;
  price?:     number;
  className?: string;
}

export default function DeliveryBlock({
  isRTL = false,
  price,
  className,
}: DeliveryBlockProps) {
  // Default to Casablanca — Morocco's largest city
  const [selectedCity, setSelectedCity] = useState<MoroccanCity>(MOROCCAN_CITIES[0]);
  const [pickerOpen, setPickerOpen]     = useState(false);

  // Compute dates for selected city using its min/max window
  const now      = new Date();
  const base     = now.getHours() >= 15
    ? addBizDays(now, 1)
    : now;
  const earliest = addBizDays(base, selectedCity.min);
  const latest   = addBizDays(base, selectedCity.max);
  const locale   = isRTL ? 'ar' : 'fr';
  const dateRange = formatDeliveryRange(earliest, latest, locale);

  const freeThreshold: number = deliveryConfig.freeThreshold;
  const isFree =
    deliveryConfig.freeShipping &&
    (freeThreshold === 0 ||
      (price !== undefined && price >= freeThreshold));

  const cityName = isRTL ? selectedCity.ar : selectedCity.fr;

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className={cn(
        'rounded-[var(--radius-lg)] border border-[var(--color-surface-border)]',
        'divide-y divide-[var(--color-surface-border)]',
        'overflow-hidden bg-white',
        className,
      )}
    >

      {/* ── City picker row ── */}
      <div className="px-4 py-3">
        <div className={cn('flex items-center justify-between', isRTL && 'flex-row-reverse')}>
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">
            {isRTL ? 'توصيل إلى' : 'Livraison vers'}
          </span>
          <button
            onClick={() => setPickerOpen(o => !o)}
            className={cn(
              'flex items-center gap-1 text-[12.5px] font-semibold',
              'text-[var(--color-text-primary)]',
              'hover:text-[var(--color-primary)] transition-colors',
              isRTL && 'flex-row-reverse',
            )}
          >
            {cityName}
            <ChevronDown
              size={13}
              strokeWidth={2.5}
              className={cn('transition-transform duration-200', pickerOpen && 'rotate-180')}
            />
          </button>
        </div>

        {/* City chips — collapsible */}
        {pickerOpen && (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {MOROCCAN_CITIES.map(city => (
              <button
                key={city.id}
                onClick={() => { setSelectedCity(city); setPickerOpen(false); }}
                className={cn(
                  'px-2.5 py-1 rounded-full text-[11px] font-medium',
                  'border transition-all duration-150',
                  selectedCity.id === city.id
                    ? 'border-[var(--color-text-primary)] bg-[var(--color-text-primary)] text-white'
                    : 'border-[var(--color-surface-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-text-muted)]',
                )}
              >
                {isRTL ? city.ar : city.fr}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Delivery estimate row ── */}
      <div className={cn('flex items-start gap-3 px-4 py-3.5', isRTL && 'flex-row-reverse')}>
        <Truck
          size={17}
          strokeWidth={1.8}
          className="flex-none mt-[2px] text-[var(--color-text-muted)]"
          aria-hidden="true"
        />
        <div className="min-w-0">
          <p className="text-[12.5px] font-semibold text-[var(--color-text-primary)] leading-snug">
            {isFree
              ? (isRTL ? 'توصيل مجاني' : 'Livraison offerte')
              : (isRTL ? 'تكلفة التوصيل تُحسب عند الدفع' : 'Frais calculés au panier')}
          </p>
          <p className="text-[12px] text-[var(--color-text-muted)] mt-[3px] leading-snug font-medium">
            {isRTL
              ? `التسليم المتوقع: ${dateRange}`
              : `Estimée : ${dateRange}`}
          </p>
        </div>
      </div>

      {/* ── COD row ── */}
      {codConfig.available && (
        <div className={cn('flex items-center gap-3 px-4 py-3.5', isRTL && 'flex-row-reverse')}>
          <Banknote
            size={17}
            strokeWidth={1.8}
            className="flex-none text-emerald-600"
            aria-hidden="true"
          />
          <div>
            <p className="text-[12.5px] font-bold text-emerald-700 leading-snug">
              {isRTL ? 'الدفع نقداً عند الاستلام' : 'Paiement à la livraison disponible'}
            </p>
            <p className="text-[11.5px] text-[var(--color-text-muted)] mt-[2px]">
              {isRTL
                ? 'لا تدفع قبل أن تستلم طلبك'
                : 'Payez uniquement à la réception de votre commande'}
            </p>
          </div>
        </div>
      )}

    </div>
  );
}

// ── helpers ───────────────────────────────────────────────────────────────────

function addBizDays(date: Date, days: number): Date {
  const result = new Date(date);
  let added = 0;
  while (added < days) {
    result.setDate(result.getDate() + 1);
    const day = result.getDay();
    if (day !== 0 && day !== 6) added++;
  }
  return result;
}
