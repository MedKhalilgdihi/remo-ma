/**
 * SplitStoryModule — Editorial split-layout featured product story.
 *
 * Breaks the "horizontal rail" monotony with a cinematic 55/45 split.
 * Left: dark editorial space — tag, headline, sub, price, CTA.
 * Right: product image on a luminous gradient field.
 *
 * This section does NOT scroll. It breathes.
 * It says: "stop scrolling for a moment — look at this."
 *
 * Commerce psychology:
 * - Interrupts scanning behavior → creates attention
 * - Editorial framing elevates perceived product value
 * - Strong CTA in a focused context = higher conversion
 */

import Link from '@/components/ui/ShopLink';
import Image from 'next/image';
import { ArrowRight, Tag } from 'lucide-react';
import { cn, formatPrice, getDiscountPercent } from '@/lib/utils';
import type { Product } from '@/types';
import { SectionShell } from '@/components/ui/commerce';

interface SplitStoryModuleProps {
  locale:      string;
  titleFr:    string;
  titleAr:    string;
  subFr:      string;
  subAr:      string;
  tagFr:      string;
  tagAr:      string;
  ctaFr?:     string;
  ctaAr?:     string;
  product:    Product;
  flipped?:   boolean;  // image on left, text on right
  accentColor?: string;
  className?: string;
}

export default function SplitStoryModule({
  titleFr, titleAr,
  subFr,   subAr,
  tagFr,   tagAr,
  ctaFr  = 'Voir le produit',
  ctaAr  = 'عرض المنتج',
  product,
  flipped       = false,
  accentColor   = 'var(--color-primary)',
  locale,
  className,
}: SplitStoryModuleProps) {
  const isRTL  = locale === 'ar';
  const title  = isRTL ? titleAr : titleFr;
  const sub    = isRTL ? subAr   : subFr;
  const tag    = isRTL ? tagAr   : tagFr;
  const cta    = isRTL ? ctaAr   : ctaFr;

  const name     = isRTL ? product.name.ar : product.name.fr;
  const image    = product.images[0];
  const href     = `/${locale}/product/${product.slug}`;
  const isOnSale = !!product.originalPrice && product.originalPrice > product.price;
  const discount = isOnSale ? getDiscountPercent(product.originalPrice!, product.price) : 0;

  // Determine layout direction
  const imageFirst = isRTL ? !flipped : flipped;

  return (
    <SectionShell
      tier="dark"
      dir={isRTL ? 'rtl' : 'ltr'}
      label={title}
      className={cn(
        'relative overflow-hidden',
        '[background:linear-gradient(135deg,#080c18_0%,#0d1525_50%,#080c18_100%)]',
        className,
      )}
    >
      <div
        className="flex flex-col lg:flex-row min-h-[420px]"
        style={{ maxWidth: '1280px', margin: '0 auto' }}
      >
        {/* ── EDITORIAL SIDE ── */}
        <div
          className={cn(
            'flex flex-col justify-center flex-1 px-8 py-[var(--section-py-md)] lg:py-[var(--section-py-lg)] lg:px-16',
            imageFirst && 'lg:order-2',
          )}
        >
          {/* Tag chip */}
          <div
            className={cn('inline-flex items-center gap-2 self-start mb-6', isRTL && 'self-end flex-row-reverse')}
            style={{
              background: `${accentColor}18`,
              border:     `1px solid ${accentColor}30`,
              borderRadius: 'var(--radius-xl)',
              padding: '5px 14px',
            }}
          >
            <Tag size={9} style={{ color: accentColor }} />
            <span
              className="text-[10px] font-bold uppercase tracking-[0.14em]"
              style={{ color: accentColor }}
            >
              {tag}
            </span>
          </div>

          {/* Product name as headline */}
          <h2
            className={cn(
              'text-[length:var(--text-section-xl)] font-black text-white leading-[1.05] tracking-[-0.03em] mb-3',
              isRTL && 'text-right',
            )}
            style={{ maxWidth: '520px' }}
          >
            {title}
          </h2>

          {/* Sub */}
          <p
            className={cn('text-[14px] text-white/50 leading-[1.7] mb-7', isRTL && 'text-right')}
            style={{ maxWidth: '400px' }}
          >
            {sub}
          </p>

          {/* Price block */}
          <div className={cn('flex items-baseline gap-3 mb-8', isRTL && 'flex-row-reverse justify-end')}>
            <span
              className="font-black text-white"
              style={{ fontSize: 'clamp(22px, 3vw, 30px)' }}
            >
              {formatPrice(product.price)}
            </span>
            {isOnSale && (
              <>
                <span className="text-[14px] text-white/30 line-through">
                  {formatPrice(product.originalPrice!)}
                </span>
                <span
                  className="text-[11px] font-black text-white px-2.5 py-1 rounded-full"
                  style={{ background: accentColor }}
                >
                  -{discount}%
                </span>
              </>
            )}
          </div>

          {/* CTA */}
          <Link
            href={href}
            className={cn(
              'inline-flex items-center gap-2.5 self-start',
              'px-7 py-3.5 rounded-full',
              'text-[13px] font-bold text-white',
              'transition-all duration-300 hover:gap-4 hover:opacity-90',
              isRTL && 'self-end flex-row-reverse',
            )}
            style={{ background: accentColor }}
          >
            {cta}
            <ArrowRight size={14} strokeWidth={2.5} className={cn(isRTL && 'rotate-180')} />
          </Link>
        </div>

        {/* ── IMAGE SIDE ── */}
        <div
          className={cn('relative flex items-center justify-center flex-1 min-h-[280px] lg:min-h-0', imageFirst && 'lg:order-1')}
          style={{
            background: `radial-gradient(ellipse at center, ${accentColor}14 0%, transparent 70%)`,
          }}
        >
          {/* Subtle grid pattern */}
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage: `repeating-linear-gradient(0deg, #fff 0px, #fff 1px, transparent 1px, transparent 40px),
                                repeating-linear-gradient(90deg, #fff 0px, #fff 1px, transparent 1px, transparent 40px)`,
            }}
          />

          {/* Glow blob behind image */}
          <div
            className="absolute w-64 h-64 rounded-full blur-[80px] opacity-15"
            style={{ background: accentColor }}
          />

          {/* Product image — on white "stage" card (Apple-style product hero) */}
          {image?.url ? (
            <div
              className="relative z-10 rounded-[var(--radius-lg)] overflow-hidden"
              style={{
                width: '70%',
                maxWidth: '340px',
                aspectRatio: '1/1',
                background: 'var(--color-surface)',
                boxShadow: `0 32px 80px rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.08)`,
              }}
            >
              <Image
              unoptimized
                src={image.url}
                alt={image.alt || name}
                fill
                sizes="340px"
                quality={72}
                className="object-contain p-4"
              />
            </div>
          ) : (
            <div className="w-48 h-48 rounded-[var(--radius-lg)]" style={{ background: `${accentColor}20` }} />
          )}

          {/* Product name tag floating */}
          {product.brand && (
            <div
              className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full"
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.1)',
                backdropFilter: 'blur(12px)',
              }}
            >
              <span className="text-[11px] font-bold text-white/70 uppercase tracking-[0.1em]">
                {product.brand}
              </span>
            </div>
          )}
        </div>
      </div>
    </SectionShell>
  );
}
