/**
 * BrandsRail — Popular Brands horizontal scroll strip.
 *
 * RSC — no 'use client', no JS.
 *
 * ROUTING AUDIT (verified against /src/lib/taxonomy/data/brands.ts
 * and /src/app/[locale]/brand/[brandSlug]/page.tsx):
 *
 *   /[locale]/brand/samsung  ✓  slug: 'samsung',  name: 'Samsung'
 *   /[locale]/brand/apple    ✓  slug: 'apple',    name: 'Apple'
 *   /[locale]/brand/xiaomi   ✓  slug: 'xiaomi',   name: 'Xiaomi'
 *   /[locale]/brand/honor    ✓  slug: 'honor',    name: 'HONOR'
 *   /[locale]/brand/oppo     ✓  slug: 'oppo',     name: 'OPPO'
 *   /[locale]/brand/realme   ✓  slug: 'realme',   name: 'realme'
 *   /[locale]/brand/tecno    ✓  slug: 'tecno',    name: 'TECNO'
 *   /[locale]/brand/infinix  ✓  slug: 'infinix',  name: 'Infinix'
 *
 * All slugs resolved via getBrand() in the brand page.
 * No dead links. 404 risk: zero.
 *
 * Brand colors sourced from taxonomy brandColor field.
 * Samsung has no brandColor in taxonomy — using #1428A0 (official Samsung blue).
 */

import Link     from '@/components/ui/ShopLink';
import { cn }   from '@/lib/utils';

interface BrandEntry {
  /** Slug — must match taxonomy/data/brands.ts top-level brand slug */
  slug:   string;
  /** Display name — matches taxonomy name field exactly */
  name:   string;
  nameAr: string;
  /** Top-border accent color — sourced from taxonomy brandColor */
  accent: string;
}

// Names and colors verified against src/lib/taxonomy/data/brands.ts
const BRANDS: BrandEntry[] = [
  { slug: 'samsung', name: 'Samsung', nameAr: 'سامسونج', accent: '#1428A0' }, // no brandColor in taxonomy — Samsung official blue
  { slug: 'apple',   name: 'Apple',   nameAr: 'آبل',      accent: '#555555' },
  { slug: 'xiaomi',  name: 'Xiaomi',  nameAr: 'شاومي',    accent: '#FF6900' },
  { slug: 'honor',   name: 'HONOR',   nameAr: 'أونر',     accent: '#C00000' },
  { slug: 'oppo',    name: 'OPPO',    nameAr: 'أوبو',     accent: '#1D4289' },
  { slug: 'realme',  name: 'realme',  nameAr: 'ريلمي',    accent: '#FFD700' },
  { slug: 'tecno',   name: 'TECNO',   nameAr: 'تيكنو',    accent: '#007AFF' },
  { slug: 'infinix', name: 'Infinix', nameAr: 'إنفينيكس', accent: '#E8001D' },
];

interface BrandsRailProps {
  locale:     string;
  className?: string;
}

export default function BrandsRail({ locale, className }: BrandsRailProps) {
  const isRTL = locale === 'ar';

  return (
    <section
      className={cn('section-remo-sm', className)}
      aria-label={isRTL ? 'تسوق حسب الماركة' : 'Nos marques'}
    >
      <div className="container-remo">
        <div className={cn('mb-4 flex items-center gap-3', isRTL && 'flex-row-reverse')}>
          <p className="eyebrow">
            {isRTL ? 'تسوق حسب الماركة' : 'Vos marques préférées'}
          </p>
          <div className="flex-1 h-px bg-[var(--color-surface-border)]" aria-hidden="true" />
        </div>
      </div>

      {/* Scrollable brand strip — bleeds to edges on mobile */}
      <div
        className={cn(
          'flex gap-2.5',
          'overflow-x-auto snap-x snap-mandatory',
          'scroll-hide',
          'px-[var(--container-pad,1.25rem)]',
        )}
        style={{
          scrollbarWidth:          'none',
          msOverflowStyle:         'none',
          WebkitOverflowScrolling: 'touch',
        }}
        dir={isRTL ? 'rtl' : 'ltr'}
      >
        {BRANDS.map((brand) => {
          const label = isRTL ? brand.nameAr : brand.name;
          const href  = `/${locale}/brand/${brand.slug}`;

          return (
            <Link
              key={brand.slug}
              href={href}
              className={cn(
                'flex-none snap-start',
                'flex items-center justify-center',
                'min-w-[88px] h-[52px] px-4',
                'rounded-[var(--radius-md)]',
                'bg-[var(--color-surface-warm)]',
                'border border-[var(--color-surface-border)]',
                'transition-all duration-200 ease-out',
                'hover:bg-[var(--color-surface)]',
                'hover:shadow-[0_2px_12px_rgba(0,0,0,0.06)]',
                'hover:-translate-y-[1px]',
                'active:scale-[0.97] active:translate-y-0',
                'select-none',
              )}
              style={{
                // Subtle brand-color top accent — 40% opacity
                borderTopColor: brand.accent + '66',
                borderTopWidth: '2px',
              }}
            >
              <span
                className={cn(
                  'text-[13px] font-semibold tracking-[-0.01em]',
                  'text-[var(--color-text-secondary)]',
                  'transition-colors duration-200',
                  'whitespace-nowrap',
                )}
              >
                {label}
              </span>
            </Link>
          );
        })}

        {/* End spacer matches container padding */}
        <div
          className="flex-none w-[var(--container-pad,1.25rem)] pointer-events-none"
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
