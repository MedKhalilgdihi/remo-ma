'use client';

/**
 * ProductTabs — Description / Caractéristiques tab panel.
 *
 * Kept intentionally minimal — the product images + info panel do the
 * heavy selling. This section is for the detail-oriented buyer who wants
 * to read before committing.
 *
 * Design:
 *  • 2 tabs: "Description" and "Caractéristiques"
 *  • Active tab: a 2px accent underline — not a pill, not a full background.
 *  • Content: readable line-length, generous leading, no background blocks.
 *  • Characteristics: clean two-column dl (term / definition) on desktop.
 */

import { useState } from 'react';
import { cn } from '@/lib/utils';
import type { Product } from '@/types';

// ─── Props ────────────────────────────────────────────────────────────────────

interface ProductTabsProps {
  product: Product;
  isRTL: boolean;
}

// ─── Tabs ─────────────────────────────────────────────────────────────────────

type TabId = 'description' | 'details';

export default function ProductTabs({ product, isRTL }: ProductTabsProps) {
  const [active, setActive] = useState<TabId>('description');

  const description = isRTL ? product.description.ar : product.description.fr;

  // Build a clean characteristics list from product metadata
  const details: { label: string; value: string }[] = [
    product.brand && {
      label: isRTL ? 'العلامة التجارية' : 'Marque',
      value: product.brand,
    },
    product.sku && {
      label: isRTL ? 'المرجع' : 'Référence',
      value: product.sku,
    },
    product.weight != null && {
      label: isRTL ? 'الوزن' : 'Poids',
      value: `${product.weight} kg`,
    },
    product.category && {
      label: isRTL ? 'الفئة' : 'Catégorie',
      value: isRTL
        ? product.category.name.ar
        : product.category.name.fr,
    },
  ].filter(Boolean) as { label: string; value: string }[];

  const tabs: { id: TabId; label: string }[] = [
    { id: 'description', label: isRTL ? 'الوصف' : 'Description' },
    { id: 'details',     label: isRTL ? 'المواصفات' : 'Caractéristiques' },
  ];

  return (
    <div>
      {/* Tab bar */}
      <div
        className={cn(
          'flex gap-0 border-b border-[var(--color-surface-border)]',
          isRTL && 'flex-row-reverse',
        )}
        role="tablist"
      >
        {tabs.map(tab => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={active === tab.id}
            onClick={() => setActive(tab.id)}
            className={cn(
              'relative px-4 py-3',
              'text-[13.5px] font-semibold leading-none',
              'transition-colors duration-150',
              active === tab.id
                ? 'text-[var(--color-text-primary)]'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]',
            )}
          >
            {tab.label}
            {/* Active underline */}
            {active === tab.id && (
              <span
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--color-text-primary)] rounded-full"
                aria-hidden="true"
              />
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="py-6" role="tabpanel">
        {active === 'description' && (
          <div
            className={cn(
              // Prose-like styles without @tailwindcss/typography dependency
              'text-[14px] leading-[1.75] text-[var(--color-text-muted)]',
              'max-w-[68ch]',
              isRTL && 'text-right mr-auto',
              '[&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-4',
              '[&_strong]:text-[var(--color-text-primary)] [&_strong]:font-semibold',
              '[&_h3]:text-[16px] [&_h3]:font-bold [&_h3]:text-[var(--color-text-primary)] [&_h3]:mb-2 [&_h3]:mt-5',
            )}
            // Description comes from WooCommerce — may contain HTML
            dangerouslySetInnerHTML={{ __html: description || (isRTL ? 'لا يوجد وصف متاح.' : 'Aucune description disponible.') }}
          />
        )}

        {active === 'details' && (
          <dl
            className={cn(
              'grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-0',
              'max-w-[560px]',
              isRTL && 'text-right',
            )}
          >
            {details.length > 0 ? details.map(({ label, value }) => (
              <div
                key={label}
                className={cn(
                  'flex items-baseline justify-between',
                  'border-b border-[var(--color-surface-border)]',
                  'py-3 gap-4',
                  isRTL && 'flex-row-reverse',
                )}
              >
                <dt className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-[var(--color-text-muted)] flex-none">
                  {label}
                </dt>
                <dd className="text-[13.5px] font-medium text-[var(--color-text-primary)] text-right">
                  {value}
                </dd>
              </div>
            )) : (
              <p className="text-[13.5px] text-[var(--color-text-muted)] col-span-2">
                {isRTL ? 'لا توجد مواصفات متاحة.' : 'Aucune caractéristique disponible.'}
              </p>
            )}
          </dl>
        )}
      </div>
    </div>
  );
}
