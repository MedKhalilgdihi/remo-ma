/**
 * SubcategoriesStrip — "Choose your phone": the sub-categories of a parent
 * category (by default the case categories under "Protection").
 *
 * RSC. Real data only: empty sub-categories are hidden, the biggest come
 * first, and every tile shows its real product count.
 *
 * Tile picture: the brand's one-colour logo (dark grey, light grey in dark
 * mode — components/ui/BrandLogo), recognised at a glance. A category with
 * no logo (Coques Tablette, Tecno…) keeps a real product photo, then a
 * phone icon. A line under the grid says the logos only show compatibility.
 */

import Link from '@/components/ui/ShopLink';
import Image from 'next/image';
import { ArrowRight, Smartphone } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SectionShell } from '@/components/ui/commerce';
import BrandLogo from '@/components/ui/BrandLogo';
import {
  phoneCategoryLabel,
  withProducts,
  modelsFr,
  productsAr,
} from '@/lib/catalog/phone-brands';
import HomeSectionHeading from './HomeSectionHeading';
import type { Category, Product } from '@/types';

interface SubcategoriesStripProps {
  locale:        string;
  titleFr:       string;
  titleAr:       string;
  subFr?:        string;
  subAr?:        string;
  subcategories: Category[];
  /** Real product photos per sub-category slug (tile without a brand logo) */
  productsBySlug?: Record<string, Product[]>;
  /** "Voir tout" target — the parent category page */
  href?:         string;
  /** Anchor id (the hero button links to #shop-by-phone) */
  id?:           string;
  className?:    string;
}

export default function SubcategoriesStrip({
  locale,
  titleFr,
  titleAr,
  subFr,
  subAr,
  subcategories,
  productsBySlug,
  href,
  id,
  className,
}: SubcategoriesStripProps) {
  const isRTL = locale === 'ar';
  const items = withProducts(subcategories).slice(0, 8);
  if (items.length === 0) return null;

  return (
    <SectionShell
      id={id}
      tier="base"
      bg="white"
      dir={isRTL ? 'rtl' : 'ltr'}
      label={isRTL ? titleAr : titleFr}
      className={cn('scroll-mt-24', className)}
    >
      <HomeSectionHeading
        title={isRTL ? titleAr : titleFr}
        sub={isRTL ? (subAr ?? subFr) : (subFr ?? subAr)}
        href={href}
        isRTL={isRTL}
      />

      <ul className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4 lg:gap-4">
        {items.map(cat => {
          const label = phoneCategoryLabel(cat, locale);
          const count = cat.productCount ?? 0;
          const photo = label.logo
            ? undefined
            : productsBySlug?.[cat.slug]?.find(p => !!p.images[0]?.url)?.images[0];

          return (
            <li key={cat.id}>
              <Link
                href={`/${locale}/category/${cat.slug}`}
                className={cn(
                  'group flex h-full items-center gap-3.5 rounded-[16px] p-4',
                  'border border-[var(--color-surface-border)] bg-white',
                  'transition-all duration-200',
                  'hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:shadow-[var(--shadow-card)]',
                )}
              >
                {/* Brand logo in one colour (no per-brand rainbow); real
                    product photo when the brand has no logo; phone icon last. */}
                {label.logo ? (
                  <span
                    className={cn(
                      'flex h-16 w-16 flex-none items-center justify-center rounded-[14px]',
                      'bg-[var(--color-surface-alt)] dark:bg-[var(--color-surface-muted)]',
                      'text-[var(--color-text-secondary)] transition-colors duration-200',
                      'group-hover:text-[var(--color-text-primary)]',
                    )}
                    aria-hidden="true"
                  >
                    <BrandLogo
                      id={label.logo}
                      className="transition-transform duration-300 group-hover:scale-105"
                    />
                  </span>
                ) : photo ? (
                  <span className="relative h-16 w-16 flex-none overflow-hidden rounded-[14px] bg-[var(--color-surface-product)]" aria-hidden="true">
                    <Image
                      src={photo.url}
                      alt=""
                      fill
                      sizes="64px"
                      className="object-contain p-1.5 mix-blend-multiply transition-transform duration-300 group-hover:scale-110"
                    />
                  </span>
                ) : (
                  <span
                    className="flex h-16 w-16 flex-none items-center justify-center rounded-[14px] bg-[var(--color-brand-soft)] text-[var(--color-primary)]"
                    aria-hidden="true"
                  >
                    <Smartphone size={22} strokeWidth={1.75} />
                  </span>
                )}

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold text-[var(--color-text-primary)]">
                    {label.brand}
                  </span>
                  <span className="block truncate text-[12.5px] text-[var(--color-text-secondary)]">
                    {label.kind} · {isRTL ? productsAr(count) : modelsFr(count)}
                  </span>
                </span>

                <ArrowRight
                  size={16}
                  strokeWidth={2}
                  className={cn(
                    'flex-none text-[var(--color-text-subtle)] transition-transform duration-200',
                    isRTL ? 'rotate-180 group-hover:-translate-x-0.5' : 'group-hover:translate-x-0.5',
                  )}
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </ul>

      {items.some(cat => phoneCategoryLabel(cat, locale).logo) && (
        <p className="mt-4 text-[12px] leading-relaxed text-[var(--color-text-muted)]">
          {isRTL
            ? 'الشعارات للدلالة على توافق الإكسسوارات فقط. ريمو.ما متجر مستقل وغير تابع لهذه العلامات.'
            : 'Logos affichés pour indiquer la compatibilité. Remo.ma est une boutique indépendante, non affiliée à ces marques.'}
        </p>
      )}
    </SectionShell>
  );
}
