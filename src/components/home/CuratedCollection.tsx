/**
 * CuratedCollection — Asymmetric editorial product grid.
 *
 * Layout: 1 large hero product (left) + 2 stacked smaller (right)
 * Used as "Sélection de la semaine" or "Collection Premium"
 * Breaks the horizontal scroll monotony with a vertical grid moment.
 *
 * Commerce psychology: signals expert curation, higher perceived value.
 */

import Link from '@/components/ui/ShopLink';
import Image from 'next/image';
import { ArrowRight, Sparkles } from 'lucide-react';
import { cn, formatPrice, getDiscountPercent } from '@/lib/utils';
import type { Product } from '@/types';
import { SectionShell } from '@/components/ui/commerce';

interface CuratedCollectionProps {
  locale:      string;
  titleFr:    string;
  titleAr:    string;
  tagFr?:     string;
  tagAr?:     string;
  href:       string;
  products:   Product[];   // needs at least 3
  className?: string;
}

export default function CuratedCollection({
  locale,
  titleFr, titleAr,
  tagFr = 'Sélection', tagAr = 'اختيار المحررين',
  href,
  products,
  className,
}: CuratedCollectionProps) {
  const isRTL  = locale === 'ar';
  const title  = isRTL ? titleAr : titleFr;
  const tag    = isRTL ? tagAr   : tagFr;

  if (!products || products.length < 3) return null;

  const [hero, ...rest] = products.slice(0, 3);

  return (
    <SectionShell
      tier="base"
      bg="warm"
      dir={isRTL ? 'rtl' : 'ltr'}
      label={title}
      className={className}
    >
        {/* Header */}
        <div
          className={cn(
            'flex items-center justify-between mb-6',
            isRTL && 'flex-row-reverse',
          )}
        >
          <div className={cn('flex items-center gap-3', isRTL && 'flex-row-reverse')}>
            <Sparkles size={16} className="text-[var(--color-accent)]" />
            <div className={cn('flex flex-col', isRTL && 'items-end')}>
              <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)] mb-0.5">
                {tag}
              </span>
              <h2 className="text-[length:var(--text-section-lg)] font-black tracking-[-0.025em] text-[var(--color-text-primary)]">
                {title}
              </h2>
            </div>
          </div>

          <Link
            href={href}
            className={cn(
              'inline-flex items-center gap-1.5 shrink-0',
              'text-[11px] font-semibold uppercase tracking-[0.07em]',
              'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]',
              'transition-colors duration-200',
              isRTL && 'flex-row-reverse',
            )}
          >
            {isRTL ? 'عرض الكل' : 'Voir tout'}
            <ArrowRight size={11} strokeWidth={2.5} className={cn(isRTL && 'rotate-180')} />
          </Link>
        </div>

        {/* Asymmetric grid */}
        <div
          className={cn(
            'grid gap-3',
            'grid-cols-1 sm:grid-cols-[1fr_0.55fr]',
            isRTL && 'sm:grid-cols-[0.55fr_1fr]',
          )}
        >
          {/* Hero product — large left */}
          <ProductTile product={hero} locale={locale} isRTL={isRTL} size="large" />

          {/* 2 stacked small */}
          <div className="flex flex-col gap-3">
            {rest.map((p) => (
              <ProductTile key={p.id} product={p} locale={locale} isRTL={isRTL} size="small" />
            ))}
          </div>
        </div>
    </SectionShell>
  );
}

// ─── ProductTile ──────────────────────────────────────────────────────────────

function ProductTile({
  product,
  locale,
  isRTL,
  size,
}: {
  product: Product;
  locale:  string;
  isRTL:   boolean;
  size:    'large' | 'small';
}) {
  const name     = isRTL ? product.name.ar : product.name.fr;
  const image    = product.images[0];
  const href     = `/${locale}/product/${product.slug}`;
  const isOnSale = !!product.originalPrice && product.originalPrice > product.price;
  const discount = isOnSale ? getDiscountPercent(product.originalPrice!, product.price) : 0;

  return (
    <Link
      href={href}
      className={cn(
        'group relative overflow-hidden rounded-[var(--radius-lg)]',
        'bg-white border border-[var(--color-surface-border)]',
        'flex transition-all duration-300',
        'hover:shadow-[0_8px_32px_rgba(0,0,0,0.10)] hover:border-[var(--color-surface-border)]',
        size === 'large' ? 'flex-col' : 'flex-row items-center',
      )}
    >
      {/* Discount badge */}
      {isOnSale && discount >= 10 && (
        <div
          className={cn(
            'absolute top-3 z-10',
            isRTL ? 'right-3' : 'left-3',
          )}
        >
          <span className="text-[10px] font-black text-white bg-[var(--color-primary)] px-2.5 py-[4px] rounded-full shadow-sm">
            -{discount}%
          </span>
        </div>
      )}

      {/* Image */}
      <div
        className={cn(
          'relative overflow-hidden bg-white flex-shrink-0',
          'rounded-[var(--radius-card)]',
          size === 'large'
            ? 'w-full'
            : 'w-[120px] sm:w-[140px] h-full',
        )}
        style={{
          aspectRatio: size === 'large' ? '4/3' : undefined,
          minHeight:   size === 'small' ? '110px' : undefined,
        }}
      >
        {image?.url ? (
          <Image
              unoptimized
            src={image.url}
            alt={image.alt || name}
            fill
            sizes={size === 'large' ? '600px' : '160px'}
            quality={size === 'large' ? 75 : 65}
            className="object-contain p-3 sm:p-4 transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="absolute inset-0 bg-[var(--color-surface-alt)]" />
        )}
      </div>

      {/* Info */}
      <div
        className={cn(
          'flex flex-col',
          size === 'large' ? 'p-5' : 'p-4 flex-1 min-w-0',
          isRTL && 'items-end text-right',
        )}
      >
        {product.brand && (
          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-subtle)] mb-1">
            {product.brand}
          </p>
        )}
        <h3
          className={cn(
            'font-semibold text-[var(--color-text-primary)] leading-snug',
            size === 'large' ? 'text-[15px] mb-2 line-clamp-2' : 'text-[13px] mb-1.5 line-clamp-2',
          )}
        >
          {name}
        </h3>
        <div className={cn('flex items-baseline gap-2', isRTL && 'flex-row-reverse')}>
          <span className={cn('font-bold text-[var(--color-text-primary)]', size === 'large' ? 'text-[length:var(--text-section-md)]' : 'text-[14px]')}>
            {formatPrice(product.price)}
          </span>
          {isOnSale && (
            <span className="text-[11px] text-[var(--color-text-muted)] line-through">
              {formatPrice(product.originalPrice!)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
