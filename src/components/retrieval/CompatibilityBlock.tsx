/**
 * components/retrieval/CompatibilityBlock.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Server component — AI-readable compatibility display.
 *
 * Answers: "Cet accessoire est compatible avec quels appareils ?"
 *
 * Rendered in the PDP "Compatibilité" tab.
 *
 * Design:
 *  - Clean device chip grid
 *  - Brand grouping
 *  - Confirmed vs inferred distinction
 *  - Summary sentence (machine-readable)
 *  - No JavaScript
 */

import { cn } from '@/lib/utils';
import type { CompatibilityBlock as CompatibilityBlockType } from '@/lib/retrieval/types';

// ─── Props ────────────────────────────────────────────────────────────────────

interface CompatibilityBlockProps {
  block:    CompatibilityBlockType;
  isRTL:    boolean;
  className?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function CompatibilityBlock({
  block,
  isRTL,
  className,
}: CompatibilityBlockProps) {
  if (!block.compatibleWith.length) return null;

  // Group by brand
  const byBrand: Record<string, typeof block.compatibleWith> = {};
  for (const entry of block.compatibleWith) {
    if (!byBrand[entry.brand]) byBrand[entry.brand] = [];
    byBrand[entry.brand].push(entry);
  }

  const summary = isRTL ? block.summaryAr : block.summaryFr;

  return (
    <div
      className={cn('', className)}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Summary — machine-readable, AI-citable */}
      <p
        className={cn(
          'text-[13px] text-[var(--color-text-muted)] leading-[1.7] mb-5',
          'p-3 bg-[var(--color-surface-muted)] rounded-lg border border-[var(--color-surface-border)]',
          isRTL && 'text-right',
        )}
      >
        <span className="font-semibold text-[var(--color-text-primary)]">
          {isRTL ? 'ملخص التوافق: ' : 'Compatibilité : '}
        </span>
        {summary}
      </p>

      {/* Devices grouped by brand */}
      <div className="space-y-5">
        {Object.entries(byBrand).map(([brand, entries]) => (
          <BrandGroup
            key={brand}
            brand={brand}
            entries={entries}
            isRTL={isRTL}
          />
        ))}
      </div>

      {/* Disclaimer */}
      <p
        className={cn(
          'text-[11px] text-[var(--color-text-subtle)] mt-5 leading-[1.6]',
          isRTL && 'text-right',
        )}
      >
        {isRTL
          ? 'ملاحظة: التوافق مذكور على سبيل الإرشاد. تحقق دائماً من مواصفات المنتج للتأكد من التوافق الكامل مع جهازك.'
          : 'Note : la compatibilité est indiquée à titre indicatif. Vérifiez toujours les spécifications du produit pour confirmer la compatibilité exacte avec votre appareil.'}
      </p>
    </div>
  );
}

// ─── Brand group ──────────────────────────────────────────────────────────────

function BrandGroup({
  brand,
  entries,
  isRTL,
}: {
  brand:   string;
  entries: { deviceName: string; deviceNameAr: string; isConfirmed: boolean; notes?: string; notesAr?: string }[];
  isRTL:   boolean;
}) {
  return (
    <div>
      {/* Brand label */}
      <p
        className={cn(
          'text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-subtle)] mb-2',
          isRTL && 'text-right',
        )}
      >
        {brand}
      </p>

      {/* Device chips */}
      <div
        className={cn(
          'flex flex-wrap gap-2',
          isRTL && 'justify-end',
        )}
      >
        {entries.map(entry => {
          const deviceLabel = isRTL ? entry.deviceNameAr : entry.deviceName;
          return (
            <span
              key={entry.deviceName}
              className={cn(
                'inline-flex items-center gap-1.5',
                'px-3 py-1.5 rounded-lg text-[12px] font-medium',
                'border transition-colors',
                entry.isConfirmed
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-[var(--color-surface-muted)] border-[var(--color-surface-border)] text-[var(--color-text-muted)]',
              )}
            >
              {/* Checkmark for confirmed */}
              {entry.isConfirmed && (
                <svg
                  width="11"
                  height="11"
                  viewBox="0 0 12 12"
                  fill="none"
                  className="flex-shrink-0"
                  aria-hidden="true"
                >
                  <path
                    d="M2 6l3 3 5-5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
              {deviceLabel}
            </span>
          );
        })}
      </div>
    </div>
  );
}
