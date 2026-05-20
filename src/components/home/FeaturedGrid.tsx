'use client';

/**
 * FeaturedGrid — Remo.ma editorial product selection.
 *
 * "We hand-picked these for you."
 *
 * Not a catalog. Not a grid dump. A curated selection of 3 products
 * presented with editorial gravity and room to breathe.
 *
 * Layout — asymmetric editorial (works at all viewports):
 *
 *   Mobile:
 *   [       Hero product — full width, tall       ]
 *   [ Supporting 1  |  Supporting 2 ]
 *
 *   Desktop (md+):
 *   [ Hero (left, large) ]  [ Supporting 1 (top right)    ]
 *   [                    ]  [ Supporting 2 (bottom right)  ]
 *
 * Design reference: Apple Store "featured" section, COS editorial grid.
 */

import Image from 'next/image';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { cn, formatPrice, getDiscountPercent } from '@/lib/utils';
import type { Product } from '@/types';
import { getAddToCartUrl } from '@/lib/woocommerce.client';

interface FeaturedGridProps {
  products: Product[];
  className?: string;
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function FeaturedGridSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr] gap-3 md:gap-4">
      <div className="aspect-[3/4] w-full rounded-[18px] skeleton" />
      <div className="flex flex-row md:flex-col gap-3 md:gap-4">
        <div className="aspect-[4/3] md:aspect-[4/3] w-full flex-1 rounded-[14px] skeleton" />
        <div className="aspect-[4/3] md:aspect-[4/3] w-full flex-1 rounded-[14px] skeleton" />
      </div>
    </div>
  );
}

// ─── Hero tile ────────────────────────────────────────────────────────────────

interface HeroTileProps {
  product: Product;
  locale: string;
  isRTL: boolean;
}

function HeroTile({ product, locale, isRTL }: HeroTileProps) {
  const name     = isRTL ? product.name.ar : product.name.fr;
  const pdpHref  = `/${locale}/product/${product.slug}`;
  const cartHref = getAddToCartUrl(product.id);
  const image    = product.images[0];
  const isOnSale = !!product.originalPrice && product.originalPrice > product.price;
  const discount = isOnSale ? getDiscountPercent(product.originalPrice!, product.price) : 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] }}
      className="group relative"
    >
      {/* Image wrapper */}
      <Link href={pdpHref} className="block relative overflow-hidden rounded-[18px] bg-[var(--color-surface-muted)]">
        <div className="aspect-[3/4] w-full relative">
          {image?.url ? (
            <Image
              src={image.url}
              alt={image.alt || name}
              fill
              priority
              sizes="(max-width: 767px) 100vw, 50vw"
              className="object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(145deg, hsl(${(product.id.charCodeAt(0) * 41) % 360} 12% 88%) 0%, hsl(${(product.id.charCodeAt(0) * 41 + 40) % 360} 18% 78%) 100%)`,
              }}
            />
          )}

          {/* Discount badge */}
          {discount >= 15 && (
            <div className={cn('absolute top-4', isRTL ? 'right-4' : 'left-4')}>
              <span className="inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold text-white bg-[rgba(0,0,0,0.50)] backdrop-blur-[8px]">
                -{discount}%
              </span>
            </div>
          )}

          {/* Bottom overlay with product info + CTA */}
          <div
            className="absolute inset-x-0 bottom-0 p-5 sm:p-6"
            style={{
              background: 'linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.28) 55%, transparent 100%)',
            }}
          >
            {/* Name */}
            <p className={cn(
              'text-white font-semibold text-[16px] sm:text-[18px] leading-tight tracking-[-0.01em] line-clamp-2 mb-1.5',
              isRTL && 'text-right',
            )}>
              {name}
            </p>

            {/* Price row */}
            <div className={cn('flex items-baseline gap-2 mb-4', isRTL && 'flex-row-reverse')}>
              <span className="text-white font-bold text-[17px] tracking-[-0.02em]">
                {formatPrice(product.price)}
              </span>
              {isOnSale && (
                <span className="text-white/50 text-[13px] line-through tabular-nums">
                  {formatPrice(product.originalPrice!)}
                </span>
              )}
            </div>

            {/* CTA */}
            {product.status !== 'out_of_stock' && (
              <a
                href={cartHref}
                onClick={e => e.stopPropagation()}
                className={cn(
                  'flex items-center justify-center gap-2',
                  'h-[42px] w-full rounded-[12px]',
                  'bg-white/95 backdrop-blur-sm',
                  'text-[12.5px] font-semibold text-[var(--color-text-primary)]',
                  'hover:bg-white transition-colors duration-200',
                  'translate-y-1 group-hover:translate-y-0',
                  'transition-transform duration-300 ease-out',
                )}
              >
                <Plus size={12} strokeWidth={2.5} aria-hidden="true" />
                {isRTL ? 'إضافة للسلة' : 'Ajouter au panier'}
              </a>
            )}
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

// ─── Supporting tile ──────────────────────────────────────────────────────────

interface SupportingTileProps {
  product: Product;
  index: number;
  locale: string;
  isRTL: boolean;
}

function SupportingTile({ product, index, locale, isRTL }: SupportingTileProps) {
  const name     = isRTL ? product.name.ar : product.name.fr;
  const pdpHref  = `/${locale}/product/${product.slug}`;
  const cartHref = getAddToCartUrl(product.id);
  const image    = product.images[0];
  const isOnSale = !!product.originalPrice && product.originalPrice > product.price;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, delay: index * 0.12, ease: [0.21, 0.47, 0.32, 0.98] }}
      className="group flex flex-col sm:flex-row md:flex-row gap-3.5"
    >
      {/* Thumbnail */}
      <Link
        href={pdpHref}
        className="block flex-none relative overflow-hidden rounded-[14px] bg-[var(--color-surface-muted)]"
        style={{ width: 'clamp(100px, 35%, 140px)', aspectRatio: '3/4' }}
        tabIndex={-1}
        aria-hidden="true"
      >
        {image?.url ? (
          <Image
            src={image.url}
            alt={image.alt || name}
            fill
            sizes="140px"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(145deg, hsl(${(product.id.charCodeAt(0) * 41 + index * 60) % 360} 12% 88%) 0%, hsl(${(product.id.charCodeAt(0) * 41 + index * 60 + 40) % 360} 18% 78%) 100%)`,
            }}
          />
        )}
      </Link>

      {/* Info */}
      <div className={cn('flex flex-col justify-center gap-2 min-w-0 py-1', isRTL && 'text-right items-end')}>
        {product.brand && (
          <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-subtle)] leading-none">
            {product.brand}
          </p>
        )}

        <Link
          href={pdpHref}
          className="text-[13px] font-[450] leading-[1.4] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors duration-200 line-clamp-3"
        >
          {name}
        </Link>

        <div className={cn('flex items-baseline gap-2', isRTL && 'flex-row-reverse')}>
          <span className="text-[14px] font-semibold tracking-[-0.02em] text-[var(--color-text-primary)]">
            {formatPrice(product.price)}
          </span>
          {isOnSale && (
            <span className="text-[11px] text-[var(--color-text-subtle)] line-through tabular-nums">
              {formatPrice(product.originalPrice!)}
            </span>
          )}
        </div>

        {product.status !== 'out_of_stock' && (
          <a
            href={cartHref}
            onClick={e => e.stopPropagation()}
            className={cn(
              'inline-flex items-center gap-1.5 mt-1',
              'h-[34px] px-4 rounded-[9px]',
              'bg-[var(--color-text-primary)] text-white',
              'text-[11px] font-semibold tracking-[0.01em]',
              'hover:bg-[var(--color-text-secondary)] transition-colors duration-200',
              'self-start',
              isRTL && 'self-end',
            )}
          >
            <Plus size={10} strokeWidth={2.5} aria-hidden="true" />
            {isRTL ? 'إضافة' : 'Ajouter'}
          </a>
        )}
      </div>
    </motion.article>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function FeaturedGrid({ products, className }: FeaturedGridProps) {
  const locale  = useLocale();
  const isRTL   = locale === 'ar';
  const loading = !products || products.length === 0;

  if (loading) return <FeaturedGridSkeleton />;

  const [hero, ...rest] = products;
  const supporting = rest.slice(0, 2);

  return (
    <div
      className={cn(
        'grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6',
        isRTL && '[direction:rtl]',
        className,
      )}
    >
      {/* Hero tile — left on desktop, top on mobile */}
      {hero && <HeroTile product={hero} locale={locale} isRTL={isRTL} />}

      {/* Supporting tiles — stacked right on desktop, side-by-side on mobile? */}
      <div className="flex flex-col gap-4 md:gap-5 justify-center">
        {supporting.map((product, i) => (
          <SupportingTile
            key={product.id}
            product={product}
            index={i + 1}
            locale={locale}
            isRTL={isRTL}
          />
        ))}
      </div>
    </div>
  );
}
