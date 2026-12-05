/**
 * SubcategoriesStrip — Horizontal colored cards for subcategories.
 * Replaces CollectionStory with a practical, conversion-focused strip.
 * RSC — no 'use client'.
 */
import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { Category } from '@/types';
import { SectionShell } from '@/components/ui/commerce';

// ── Rotating color palette for cards ─────────────────────────────────────────

const CARD_PALETTE = [
  { bg: '#FFF0F1', accent: 'var(--color-primary)', text: '#9B0E18', border: '#F5C6CA' },
  { bg: '#EFF6FF', accent: '#3b82f6', text: '#1e40af', border: '#BFDBFE' },
  { bg: '#F0FDF4', accent: '#16a34a', text: '#14532d', border: '#BBF7D0' },
  { bg: '#FAF5FF', accent: '#9333ea', text: '#6b21a8', border: '#E9D5FF' },
  { bg: '#FFFBEB', accent: '#d97706', text: '#92400e', border: '#FDE68A' },
  { bg: '#FFF0FB', accent: '#db2777', text: '#9d174d', border: '#FBCFE8' },
  { bg: '#F0FDFA', accent: '#0d9488', text: '#134e4a', border: '#99F6E4' },
  { bg: '#FFF7ED', accent: '#ea580c', text: '#7c2d12', border: '#FED7AA' },
  { bg: '#F5F3FF', accent: '#7c3aed', text: '#4c1d95', border: '#DDD6FE' },
  { bg: '#ECFEFF', accent: '#0891b2', text: '#164e63', border: '#A5F3FC' },
  { bg: '#FEF2F2', accent: '#dc2626', text: '#7f1d1d', border: '#FECACA' },
  { bg: '#F0FDF4', accent: '#15803d', text: '#14532d', border: '#86EFAC' },
];

// ── Component ─────────────────────────────────────────────────────────────────

interface SubcategoriesStripProps {
  locale:        string;
  titleFr:       string;
  titleAr:       string;
  subFr?:        string;
  subAr?:        string;
  subcategories: Category[];
  className?:    string;
}

export default function SubcategoriesStrip({
  locale,
  titleFr,
  titleAr,
  subFr,
  subAr,
  subcategories,
  className,
}: SubcategoriesStripProps) {
  const isRTL = locale === 'ar';
  const title = isRTL ? titleAr : titleFr;
  const sub   = isRTL ? (subAr ?? subFr) : (subFr ?? subAr);

  if (!subcategories || subcategories.length === 0) return null;

  return (
    <SectionShell
      tier="base"
      bg="white"
      dir={isRTL ? 'rtl' : 'ltr'}
      label={title}
      className={className}
    >

        {/* Header */}
        <div className={cn('mb-8', isRTL ? 'text-right' : 'text-left')}>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/35 mb-2">
            {isRTL ? 'تصفح حسب النوع' : 'Explorer par type'}
          </p>
          <h2
            className="text-[var(--text-section-xl)] font-black text-[var(--color-text-heading)] tracking-[-0.03em] leading-[1.08]"
          >
            {title}
          </h2>
          {sub && (
            <p className="text-[14px] text-black/45 leading-[1.7] mt-2">
              {sub}
            </p>
          )}
        </div>

        {/* Cards grid — 2 cols on mobile, 3 on sm, 4 on lg */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {subcategories.map((sub, idx) => {
            const palette = CARD_PALETTE[idx % CARD_PALETTE.length];
            const name    = isRTL ? sub.name.ar : sub.name.fr;
            const count   = sub.productCount ?? 0;
            const href    = `/${locale}/category/${sub.slug}`;

            return (
              <Link
                key={sub.id}
                href={href}
                className={cn(
                  'group relative flex flex-col justify-between',
                  'rounded-[var(--radius-lg)] p-4 sm:p-5',
                  'border transition-all duration-200',
                  'hover:shadow-lg hover:-translate-y-[2px]',
                  'overflow-hidden',
                )}
                style={{
                  background:   palette.bg,
                  borderColor:  palette.border,
                }}
                aria-label={name}
              >
                {/* Top row: count badge */}
                <div className={cn('flex mb-3', isRTL ? 'justify-end' : 'justify-start')}>
                  {count > 0 ? (
                    <span
                      className="inline-flex items-center justify-center min-w-[34px] h-[34px] px-2 rounded-full text-[12px] font-black leading-none text-white shadow-sm"
                      style={{ background: palette.accent }}
                    >
                      {count > 999 ? `${Math.floor(count / 1000)}k` : count > 99 ? '99+' : count}
                    </span>
                  ) : (
                    <span
                      className="inline-flex items-center justify-center w-[34px] h-[34px] rounded-full opacity-30"
                      style={{ background: palette.accent }}
                    />
                  )}
                </div>

                {/* Category name */}
                <div>
                  <h3
                    className="font-bold leading-[1.3] mb-2 line-clamp-2"
                    style={{
                      color: palette.text,
                      fontSize: 'clamp(0.8rem, 2vw, 0.95rem)',
                    }}
                  >
                    {name}
                  </h3>

                  {/* Arrow CTA */}
                  <span
                    className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.06em] transition-all duration-200 group-hover:gap-2"
                    style={{ color: palette.accent }}
                  >
                    {isRTL ? 'تصفح' : 'Voir'}
                    <svg
                      width="10" height="10" viewBox="0 0 10 10" fill="none"
                      style={{ transform: isRTL ? 'rotate(180deg)' : undefined }}
                    >
                      <path
                        d="M1 5h8M5.5 1.5L9 5l-3.5 3.5"
                        stroke={palette.accent}
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </div>

                {/* Subtle accent orb — decorative */}
                <div
                  aria-hidden="true"
                  className="absolute -bottom-6 -right-6 w-20 h-20 rounded-full opacity-[0.12] pointer-events-none transition-all duration-300 group-hover:opacity-[0.20] group-hover:scale-110"
                  style={{ background: palette.accent }}
                />
              </Link>
            );
          })}
        </div>

    </SectionShell>
  );
}
