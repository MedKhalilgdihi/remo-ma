'use client';

/**
 * CompatibilityDeviceBadges
 * ─────────────────────────────────────────────────────────────────────────────
 * Shows which devices/brands an accessory is compatible with.
 * Displayed inline in the buy panel — below variant selectors, above ATC.
 *
 * Data source: CompatibilityProfile from Phase 2 resolver (server-resolved,
 * passed as prop — zero client fetching).
 *
 * UI: collapsible list of device chips grouped by brand.
 * Shows top 4 devices by default; "Voir tout" expands to all.
 *
 * Morocco context: phone model diversity is high — customers routinely search
 * "coque compatible S24" then land on a generic listing. Showing explicit
 * compatibility in the buy panel reduces abandonment.
 */

import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CompatibilityProfile } from '@/lib/compatibility/types';

// ── Props ─────────────────────────────────────────────────────────────────────

interface CompatibilityDeviceBadgesProps {
  profile:    CompatibilityProfile;
  isRTL?:     boolean;
  className?: string;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const COLLAPSED_LIMIT = 4;

// ── Component ─────────────────────────────────────────────────────────────────

export default function CompatibilityDeviceBadges({
  profile,
  isRTL = false,
  className,
}: CompatibilityDeviceBadgesProps) {
  const [expanded, setExpanded] = useState(false);

  const { compatibleWith } = profile;

  // Nothing to show if no compatible devices
  if (!compatibleWith.length) return null;

  // Group by brand
  const byBrand: Record<string, typeof compatibleWith> = {};
  for (const d of compatibleWith) {
    if (!byBrand[d.brand]) byBrand[d.brand] = [];
    byBrand[d.brand].push(d);
  }

  // Flatten for counting
  const total = compatibleWith.length;
  const showToggle = total > COLLAPSED_LIMIT;

  // Determine which devices to show
  const visibleDevices = expanded
    ? compatibleWith
    : compatibleWith.slice(0, COLLAPSED_LIMIT);

  // Rebuild visible grouping
  const visibleByBrand: Record<string, typeof compatibleWith> = {};
  for (const d of visibleDevices) {
    if (!visibleByBrand[d.brand]) visibleByBrand[d.brand] = [];
    visibleByBrand[d.brand].push(d);
  }

  const toggleLabel = expanded
    ? (isRTL ? 'عرض أقل ▲' : 'Voir moins ▲')
    : (isRTL
        ? `عرض الكل (${total}) ▼`
        : `Voir tout (${total}) ▼`);

  return (
    <div
      className={cn(
        'rounded-[var(--radius-md)] border border-emerald-100 bg-emerald-50/50 px-3.5 py-3',
        className,
      )}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Header */}
      <div className={cn('flex items-center gap-1.5 mb-2.5', isRTL && 'flex-row-reverse')}>
        <CheckCircle2
          size={13}
          className="text-emerald-600 flex-none"
          aria-hidden="true"
        />
        <span className="text-[11.5px] font-bold uppercase tracking-[0.07em] text-emerald-700">
          {isRTL ? 'متوافق مع' : 'Compatible avec'}
        </span>
      </div>

      {/* Grouped chips */}
      <div className="space-y-2.5">
        {Object.entries(visibleByBrand).map(([brand, devices]) => (
          <div key={brand}>
            {/* Brand label — only if multiple brands */}
            {Object.keys(byBrand).length > 1 && (
              <p className={cn(
                'text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--color-text-subtle)] mb-1.5',
                isRTL && 'text-right',
              )}>
                {brand}
              </p>
            )}
            <div className={cn('flex flex-wrap gap-1.5', isRTL && 'justify-end')}>
              {devices.map(d => {
                const label = isRTL ? d.deviceNameAr : d.deviceName;
                return (
                  <span
                    key={d.deviceSlug}
                    title={d.confidence === 'inferred'
                      ? (isRTL ? 'توافق مقدَّر' : 'Compatibilité estimée')
                      : undefined}
                    className={cn(
                      'inline-flex items-center gap-1 px-2 py-1',
                      'rounded-md text-[11px] font-medium leading-none',
                      'border transition-colors',
                      d.confidence === 'explicit'
                        ? 'bg-white border-emerald-200 text-emerald-800'
                        : 'bg-white border-[var(--color-surface-border)] text-[var(--color-text-muted)]',
                    )}
                  >
                    {d.confidence === 'explicit' && (
                      <svg
                        width="9" height="9"
                        viewBox="0 0 10 10"
                        fill="none"
                        aria-hidden="true"
                        className="flex-none"
                      >
                        <path
                          d="M1.5 5.5l2.5 2.5 4.5-5"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                    {label}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Show more / less toggle */}
      {showToggle && (
        <button
          onClick={() => setExpanded(v => !v)}
          className={cn(
            'mt-2 flex items-center gap-1 text-[11px] font-semibold text-emerald-700',
            'hover:text-emerald-900 transition-colors',
            isRTL && 'flex-row-reverse',
          )}
        >
          {expanded
            ? <ChevronUp size={12} aria-hidden="true" />
            : <ChevronDown size={12} aria-hidden="true" />}
          {toggleLabel}
        </button>
      )}

      {/* Disclaimer for inferred */}
      {compatibleWith.some(d => d.confidence === 'inferred') && (
        <p className={cn(
          'mt-2 text-[10px] text-[var(--color-text-subtle)] leading-[1.5]',
          isRTL && 'text-right',
        )}>
          {isRTL
            ? '* التوافق المقدَّر. تحقق من المقاسات قبل الشراء.'
            : '* Compatibilité estimée — vérifiez les dimensions avant achat.'}
        </p>
      )}
    </div>
  );
}
