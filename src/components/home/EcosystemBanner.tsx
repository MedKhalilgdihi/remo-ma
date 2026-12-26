/**
 * EcosystemBanner — Full-bleed immersive dark product universe section.
 * RSC — no 'use client', no framer-motion.
 * Shows 2-4 product images in a floating mosaic over a dark gradient.
 */
import Link from '@/components/ui/ShopLink';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import type { Product } from '@/types';

interface EcosystemBannerProps {
  locale:       string;
  titleFr:      string;
  titleAr:      string;
  subFr:        string;
  subAr:        string;
  tagFr?:       string;
  tagAr?:       string;
  href?:        string;
  products:     Product[];
  accentColor?: string;
  bgGradient?:  string;
  className?:   string;
}

export default function EcosystemBanner({
  locale,
  titleFr,
  titleAr,
  subFr,
  subAr,
  tagFr,
  tagAr,
  href,
  products,
  accentColor = 'var(--color-primary)',
  bgGradient  = 'linear-gradient(135deg, var(--color-surface-ink) 0%, #111827 50%, var(--color-surface-dark) 100%)',
  className,
}: EcosystemBannerProps) {
  const isRTL  = locale === 'ar';
  const title  = isRTL ? titleAr : titleFr;
  const sub    = isRTL ? subAr   : subFr;
  const tag    = isRTL ? (tagAr ?? tagFr) : (tagFr ?? tagAr);
  const shown  = products.slice(0, 4);

  return (
    <section
      dir={isRTL ? 'rtl' : 'ltr'}
      className={cn('relative overflow-hidden', className)}
      style={{ background: bgGradient, padding: 'clamp(48px, 8vw, 96px) 0' }}
      aria-label={title}
    >
      {/* Subtle dot texture */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-30"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Accent glow */}
      <div
        aria-hidden="true"
        className="absolute pointer-events-none"
        style={{
          top: '50%', right: isRTL ? 'auto' : '10%', left: isRTL ? '10%' : 'auto',
          transform: 'translateY(-50%)',
          width: '400px', height: '400px',
          background: `radial-gradient(circle, ${accentColor}20 0%, transparent 70%)`,
          borderRadius: '50%',
        }}
      />

      <div className="container-remo relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">

          {/* Text side */}
          <div className={cn(isRTL ? 'text-right lg:order-2' : 'text-left')}>
            {tag && (
              <div className="inline-flex items-center gap-2 mb-5">
                <div className="w-1 h-1 rounded-full" style={{ background: accentColor }} />
                <span className="text-[10px] font-bold uppercase tracking-[0.16em]"
                      style={{ color: accentColor }}>
                  {tag}
                </span>
              </div>
            )}

            <h2
              className="text-[length:var(--text-section-xl)] font-black text-white tracking-[-0.03em] leading-[1.06] mb-4"
            >
              {title}
            </h2>

            <p className="text-[15px] text-white/50 leading-[1.75] mb-8 max-w-[420px]"
               style={{ marginLeft: isRTL ? 'auto' : undefined, marginRight: isRTL ? undefined : 'auto' }}>
              {sub}
            </p>

            {href && (
              <Link
                href={`/${locale}${href}`}
                className="inline-flex items-center gap-3 group"
              >
                <span
                  className="w-11 h-11 rounded-full border flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                  style={{ borderColor: `${accentColor}50`, background: `${accentColor}18` }}
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none"
                       style={{ transform: isRTL ? 'rotate(180deg)' : undefined }}>
                    <path d="M2 7h10M8 3l4 4-4 4" stroke={accentColor} strokeWidth="1.5"
                          strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </span>
                <span className="text-[13px] font-semibold text-white/60 group-hover:text-white transition-colors duration-200">
                  {isRTL ? 'اكتشف المجموعة' : 'Explorer la collection'}
                </span>
              </Link>
            )}
          </div>

          {/* Product grid — uniform 2x2, all same size */}
          <div className={cn(
            'grid grid-cols-2 gap-3',
            isRTL && 'lg:order-1',
          )}>
            {shown.map((product) => {
              const img = product.images[0]?.url;
              if (!img) return null;
              const pdp = `/${locale}/product/${product.slug}`;
              return (
                <Link
                  key={product.id}
                  href={pdp}
                  className="relative rounded-[var(--radius-md)] overflow-hidden bg-white/8 group"
                  style={{ aspectRatio: '1/1' }}
                >
                  <Image
              unoptimized
                    src={img}
                    alt={product.name.fr || product.name.ar || ''}
                    fill
                    className="object-contain p-3 transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 45vw, 22vw"
                    quality={70}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </Link>
              );
            })}
          </div>

        </div>
      </div>
    </section>
  );
}
