'use client';

/**
 * MerchandisingInsert — Remo.ma category page curated interruptions.
 *
 * Two variants:
 *
 * 'collection'  — editorial strip featuring 2–3 products under a thematic
 *                 label. Warm cream background. Breaks catalog monotony with
 *                 a curated, story-driven moment. Products here are consumed
 *                 from the grid (not shown again below).
 *
 * 'editorial'   — pure typographic breathing pause. No products. Gives the
 *                 eye a rest and creates a sense of curation and intention.
 *
 * Both variants are intentionally calm and premium — not banners, not ads.
 * They should feel like a thoughtful editor placed them there.
 */

import Link  from '@/components/ui/ShopLink';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { Product } from '@/types';

// ─── Types ────────────────────────────────────────────────────────────────────

interface CollectionStripProps {
  products:   Product[];   // 2–3 products
  label:      string;      // e.g. "Sélection du moment"
  headline:   string;      // e.g. "Nos coups de cœur"
  subline:    string;      // one-line editorial
  cta:        string;      // e.g. "Voir la sélection"
  locale:     string;
  isRTL:      boolean;
}

interface EditorialPauseProps {
  line:    string;         // short editorial statement
  subline: string;         // secondary line, quieter
  isRTL:   boolean;
}

// ─── CollectionStrip ──────────────────────────────────────────────────────────
//
// Warm cream card with an editorial left column and 2–3 product thumbnails.
// On mobile the thumbnails scroll horizontally.

export function CollectionStrip({
  products,
  label,
  headline,
  subline,
  cta,
  locale,
  isRTL,
}: CollectionStripProps) {
  if (!products.length) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] as [number,number,number,number] }}
      className="rounded-[var(--radius-xl)] overflow-hidden bg-[var(--color-surface-alt)] my-2"
    >
      <div className={cn(
        'flex flex-col md:flex-row md:items-center',
        'gap-6 md:gap-10',
        'px-6 py-7 sm:px-8 sm:py-9',
        isRTL && 'md:flex-row-reverse',
      )}>

        {/* ── Left: editorial text ── */}
        <div className={cn('flex flex-col gap-3 md:flex-1', isRTL && 'items-end text-right')}>
          {/* Eyebrow */}
          <div className={cn('flex items-center gap-2', isRTL && 'flex-row-reverse')}>
            <span
              className="w-[5px] h-[5px] rounded-full flex-none"
              style={{ background: 'var(--color-accent)' }}
            />
            <span className="text-[10px] font-bold uppercase tracking-[0.13em] text-[var(--color-accent)]">
              {label}
            </span>
          </div>

          {/* Headline */}
          <h3 className={cn(
            'text-[length:var(--text-section-sm)] sm:text-[length:var(--text-section-md)] font-bold tracking-[-0.02em] leading-[1.2]',
            'text-[var(--color-text-primary)]',
          )}>
            {headline}
          </h3>

          {/* Subline */}
          <p className="text-[13px] text-[var(--color-text-muted)] leading-[1.55] max-w-[300px]">
            {subline}
          </p>

          {/* CTA — only on desktop */}
          <Link
            href={`/${locale}`}
            className={cn(
              'hidden md:inline-flex items-center gap-1.5 mt-1',
              'text-[12.5px] font-semibold text-[var(--color-text-primary)]',
              'hover:opacity-60 transition-opacity duration-150',
              isRTL && 'flex-row-reverse',
            )}
          >
            {cta}
            <ArrowRight size={13} strokeWidth={2} className={cn(isRTL && 'rotate-180')} />
          </Link>
        </div>

        {/* ── Right: product thumbnails ── */}
        <div className={cn(
          'flex gap-3 md:gap-4 overflow-x-auto scrollbar-none',
          'md:overflow-visible md:flex-none',
          isRTL && 'md:flex-row-reverse',
        )}>
          {products.map((product) => {
            const name  = isRTL ? product.name.ar  : product.name.fr;
            const image = product.images[0]?.url;

            return (
              <Link
                key={product.id}
                href={`/${locale}/product/${product.slug}`}
                className="flex-none w-[108px] sm:w-[120px] group"
              >
                {/* Thumbnail */}
                <div className="relative aspect-[3/4] rounded-[var(--radius-md)] overflow-hidden bg-white">
                  {image ? (
                    <Image
                      src={image}
                      alt={name}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      sizes="120px"
                      quality={70}
                    />
                  ) : (
                    <div className="absolute inset-0 bg-[var(--color-surface-muted)]" />
                  )}
                  {/* Discount badge */}
                  {product.originalPrice && product.originalPrice > product.price && (
                    <div className="absolute top-1.5 left-1.5 h-[18px] px-1.5 rounded-full bg-[var(--color-secondary)] flex items-center">
                      <span className="text-[9.5px] font-black text-white">
                        -{Math.round((1 - product.price / product.originalPrice) * 100)}%
                      </span>
                    </div>
                  )}
                </div>

                {/* Name + price */}
                <div className={cn('mt-2', isRTL && 'text-right')}>
                  <p className="text-[11px] text-[var(--color-text-muted)] leading-[1.3] line-clamp-2">
                    {name}
                  </p>
                  <p className="mt-0.5 text-[12.5px] font-bold text-[var(--color-text-primary)] tabular-nums">
                    {product.price.toLocaleString('fr-MA')} DH
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Mobile CTA */}
        <Link
          href={`/${locale}`}
          className={cn(
            'md:hidden inline-flex items-center gap-1.5',
            'text-[12.5px] font-semibold text-[var(--color-text-primary)]',
            'hover:opacity-60 transition-opacity duration-150',
            isRTL && 'flex-row-reverse self-start',
          )}
        >
          {cta}
          <ArrowRight size={13} strokeWidth={2} className={cn(isRTL && 'rotate-180')} />
        </Link>

      </div>
    </motion.div>
  );
}

// ─── EditorialPause ───────────────────────────────────────────────────────────
//
// Pure typographic breathing moment. Minimal. Gives the eye a rest.
// The visual equivalent of a chapter break in a well-designed book.

export function EditorialPause({ line, subline, isRTL }: EditorialPauseProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={cn(
        'flex flex-col items-center gap-2 py-10 sm:py-12',
        isRTL && 'items-end text-right',
      )}
    >
      {/* Decorative rule */}
      <div className="w-8 h-px bg-[var(--color-surface-border)] mb-3" aria-hidden="true" />

      <p className={cn(
        'text-[length:var(--text-section-sm)] sm:text-[length:var(--text-section-sm)] font-bold tracking-[-0.02em] leading-[1.3]',
        'text-[var(--color-text-primary)]',
        'max-w-[340px] text-center',
        isRTL && 'text-right',
      )}>
        {line}
      </p>
      <p className={cn(
        'text-[12.5px] text-[var(--color-text-muted)] leading-[1.5]',
        'max-w-[280px] text-center',
        isRTL && 'text-right',
      )}>
        {subline}
      </p>
    </motion.div>
  );
}
