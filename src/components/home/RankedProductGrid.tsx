/**
 * RankedProductGrid — Magazine-style ranked product grid.
 *
 * Breaks the "horizontal rail" monotony with a 2/3/4-column grid.
 * Each card carries a large rank number — signals best-sellers authority.
 *
 * Commerce psychology:
 * - Ranked display amplifies social proof ("everyone is buying these")
 * - Grid layout enables comparison — users spend more time on the section
 * - Number aesthetic (01–12) creates editorial voice, not commodity listing
 *
 * Layout rhythm role:
 * - Placed after Flash Deals (horizontal rail) + Trust Bar (band)
 * - Provides a GRID DENSITY moment before the cinematic SplitStoryModule pause
 */

import Link from '@/components/ui/ShopLink';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { cn, formatPrice, getDiscountPercent } from '@/lib/utils';
import type { Product } from '@/types';
import { SectionShell } from '@/components/ui/commerce';

interface RankedProductGridProps {
  locale:      string;
  titleFr:             string;
  titleAr:             string;
  products:            Product[];
  href:                string;
  accentColor?:        string;
  trendingIds?:        string[];
  viewerCountMap?:     Record<string, number>;
  className?:          string;
}

export default function RankedProductGrid({
  titleFr,
  titleAr,
  products,
  href,
  accentColor   = 'var(--color-primary)',
  trendingIds   = [],
  viewerCountMap = {},
  locale,
  className,
}: RankedProductGridProps) {
  const isRTL  = locale === 'ar';
  const title  = isRTL ? titleAr : titleFr;

  const items = products.slice(0, 12);
  if (items.length === 0) return null;

  return (
    <SectionShell
      tier="base"
      bg="warm"
      dir={isRTL ? 'rtl' : 'ltr'}
      label={title}
      className={className}
    >
      {/* ── Header ─────────────────────────────────────────────────── */}
        <div
          className={cn(
            'flex items-end justify-between mb-6 sm:mb-8',
            isRTL && 'flex-row-reverse',
          )}
        >
          <div className={cn('flex items-center gap-3', isRTL && 'flex-row-reverse')}>
            <span
              className="w-1 h-6 rounded-full flex-none"
              style={{ background: accentColor }}
              aria-hidden="true"
            />
            <div className={cn(isRTL && 'text-right')}>
              <p
                className="text-[9px] font-bold uppercase tracking-[0.14em] mb-0.5"
                style={{ color: accentColor }}
              >
                {isRTL ? 'الأكثر مبيعاً' : 'Classement'}
              </p>
              <h2 className="text-[length:var(--text-section-lg)] font-black tracking-[-0.025em] text-[var(--color-text-primary)]">
                {title}
              </h2>
            </div>
          </div>

          <Link
            href={href}
            className={cn(
              'hidden sm:inline-flex items-center gap-1.5 shrink-0',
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

        {/* ── Grid ────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {items.map((product, i) => (
            <RankedCard
              key={product.id}
              product={product}
              rank={i + 1}
              locale={locale}
              isRTL={isRTL}
              accentColor={accentColor}
              isTrending={trendingIds.includes(String(product.id))}
              viewerCount={viewerCountMap[String(product.id)]}
            />
          ))}
        </div>

        {/* ── Bottom CTA ──────────────────────────────────────────────── */}
        <div className={cn('flex mt-8', isRTL ? 'justify-start' : 'justify-center')}>
          <Link
            href={href}
            className={cn(
              'inline-flex items-center gap-2 px-7 py-2.5 rounded-full',
              'text-[12px] font-bold uppercase tracking-[0.08em]',
              'border-2 border-[var(--color-surface-border)] text-[var(--color-text-secondary)]',
              'hover:border-[var(--color-text-primary)] hover:text-[var(--color-text-primary)]',
              'transition-all duration-200',
              isRTL && 'flex-row-reverse',
            )}
          >
            {isRTL ? 'عرض الكل' : 'Voir tout'}
            <ArrowRight size={13} strokeWidth={2.5} className={cn(isRTL && 'rotate-180')} />
          </Link>
        </div>
    </SectionShell>
  );
}

// ─── RankedCard ───────────────────────────────────────────────────────────────

function RankedCard({
  product,
  rank,
  locale,
  isRTL,
  accentColor,
  isTrending,
  viewerCount,
}: {
  product:      Product;
  rank:         number;
  locale:       string;
  isRTL:        boolean;
  accentColor:  string;
  isTrending?:  boolean;
  viewerCount?: number;
}) {
  const name     = isRTL ? product.name.ar : product.name.fr;
  const image    = product.images[0];
  const href     = `/${locale}/product/${product.slug}`;
  const isOnSale = !!product.originalPrice && product.originalPrice > product.price;
  const discount = isOnSale ? getDiscountPercent(product.originalPrice!, product.price) : 0;
  const rankStr  = rank < 10 ? `0${rank}` : `${rank}`;

  return (
    <Link
      href={href}
      className={cn(
        'group relative flex flex-col overflow-hidden',
        'rounded-[var(--radius-lg)] sm:rounded-[var(--radius-xl)]',
        'bg-white border border-[var(--color-surface-border)]',
        'transition-all duration-300',
        'hover:shadow-[0_8px_28px_rgba(0,0,0,0.09)] hover:border-transparent hover:-translate-y-0.5',
      )}
    >
      {/* Rank number — large watermark */}
      <div
        className={cn(
          'absolute top-2 font-black leading-none select-none pointer-events-none z-10',
          isRTL ? 'right-3' : 'left-3',
        )}
        style={{
          fontSize: '32px',
          color: rank <= 3 ? accentColor : 'var(--color-text-subtle)',
          opacity: rank <= 3 ? 0.9 : 0.6,
          letterSpacing: '-0.04em',
        }}
        aria-hidden="true"
      >
        {rankStr}
      </div>

      {/* Image */}
      <div
        className="relative w-full overflow-hidden rounded-t-[16px] sm:rounded-t-[18px] bg-white"
        style={{ aspectRatio: '1/1' }}
      >
        {image?.url ? (
          <Image
              unoptimized
            src={image.url}
            alt={image.alt || name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            quality={70}
            className="object-contain p-4 transition-transform duration-500 group-hover:scale-[1.05]"
          />
        ) : (
          <div className="absolute inset-0 bg-[var(--color-surface-alt)]" />
        )}

        {/* Sale badge */}
        {isOnSale && discount >= 10 && (
          <div className={cn('absolute bottom-2', isRTL ? 'left-2' : 'right-2')}>
            <span
              className="text-[10px] font-black text-white px-2 py-[3px] rounded-full shadow-sm"
              style={{ background: accentColor }}
            >
              -{discount}%
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div
        className={cn(
          'flex flex-col p-3 sm:p-4 flex-1',
          isRTL && 'items-end text-right',
        )}
      >
        {/* Trending / viewer signal */}
        {(isTrending || (viewerCount && viewerCount >= 3)) && (
          <div className={cn('flex items-center gap-1.5 mb-1.5', isRTL && 'flex-row-reverse justify-end')}>
            <span
              className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{ background: accentColor }}
            />
            <span className="text-[9px] font-bold uppercase tracking-[0.1em]" style={{ color: accentColor }}>
              {isRTL
                ? (viewerCount ? `${viewerCount} يتصفحون` : 'رائج الآن')
                : (viewerCount ? `${viewerCount} voient` : 'Tendance')}
            </span>
          </div>
        )}

        {product.brand && (
          <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--color-text-subtle)] mb-1">
            {product.brand}
          </p>
        )}

        <h3 className="text-[12px] sm:text-[length:var(--text-product-name-lg)] font-semibold text-[var(--color-text-primary)] leading-snug line-clamp-2 mb-2 flex-1">
          {name}
        </h3>

        <div className={cn('flex items-baseline gap-2 mt-auto', isRTL && 'flex-row-reverse')}>
          <span className="text-[14px] sm:text-[15px] font-black text-[var(--color-text-primary)]">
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
