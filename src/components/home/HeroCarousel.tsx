'use client';

/**
 * HeroCarousel — homepage banner slider + two side banners.
 *
 * Content is built on the server (HeroSection) from real data; this file
 * only handles the rotation. The first slide is visible in the server HTML
 * (no fade-in on load), all slides share one grid cell so the height never
 * jumps, hidden slides are `inert`, and auto-play stops on hover/focus and
 * when the visitor prefers reduced motion.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from '@/components/ui/ShopLink';
import { ArrowRight, Banknote, ChevronLeft, ChevronRight, Tag, Truck } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface HeroSlide {
  id:              string;
  tone:            'deep' | 'soft' | 'sand';
  eyebrow:         string;
  title:           string;
  sub:             string;
  ctaLabel:        string;
  ctaHref:         string;
  secondaryLabel?: string;
  secondaryHref?:  string;
  images:          { src: string; alt: string; href: string }[];
  /** Only the first slide carries the page <h1> */
  headingLevel:    1 | 2;
}

export interface HeroSideBanner {
  id:      string;
  tone:    'deep' | 'soft' | 'sale';
  icon:    'truck' | 'tag' | 'banknote';
  eyebrow: string;
  title:   string;
  sub:     string;
  href:    string;
}

const ICONS = { truck: Truck, tag: Tag, banknote: Banknote } as const;

const SLIDE_TONES: Record<HeroSlide['tone'], string> = {
  deep: 'bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#047857] text-white',
  soft: 'bg-[var(--color-brand-soft)] text-[var(--color-text-primary)]',
  sand: 'bg-[var(--color-surface-sand)] text-[var(--color-text-primary)]',
};

const AUTOPLAY_MS = 6000;

export default function HeroCarousel({
  slides,
  sideBanners,
  isRTL,
  labels,
}: {
  slides:      HeroSlide[];
  sideBanners: HeroSideBanner[];
  isRTL:       boolean;
  labels:      { prev: string; next: string; slide: string; carousel: string };
}) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const count  = slides.length;

  const go = useCallback((index: number) => {
    setActive(((index % count) + count) % count);
  }, [count]);

  // Auto-play — off for a single slide, on hover/focus, or with reduced motion
  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setActive(a => (a + 1) % count), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [count, paused]);

  const onTouchStart = (e: React.TouchEvent) => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const delta = touchX.current - e.changedTouches[0].clientX;
    touchX.current = null;
    if (Math.abs(delta) < 40) return;
    const forward = isRTL ? delta < 0 : delta > 0;
    go(forward ? active + 1 : active - 1);
  };

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)] lg:gap-4">
      {/* ── Slider ─────────────────────────────────────────────────── */}
      <div
        className="relative overflow-hidden rounded-[24px]"
        role="region"
        aria-roledescription="carousel"
        aria-label={labels.carousel}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div className="grid">
          {slides.map((slide, i) => (
            <div
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${labels.slide} ${i + 1} / ${count}`}
              aria-hidden={i !== active}
              inert={i !== active}
              className={cn(
                'col-start-1 row-start-1 transition-opacity duration-700 ease-out',
                i === active ? 'z-10 opacity-100' : 'z-0 opacity-0',
              )}
            >
              <SlideView slide={slide} priority={i === 0} isRTL={isRTL} />
            </div>
          ))}
        </div>

        {count > 1 && (
          <div className="absolute bottom-4 z-20 flex items-center gap-3 start-5 sm:start-8">
            <div className="flex items-center gap-1.5">
              {slides.map((slide, i) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`${labels.slide} ${i + 1}`}
                  aria-current={i === active}
                  className={cn(
                    'h-2 rounded-full transition-all duration-300',
                    i === active ? 'w-6' : 'w-2 opacity-50 hover:opacity-80',
                    slides[active].tone === 'deep' ? 'keep-light bg-white' : 'bg-[var(--color-primary)]',
                  )}
                />
              ))}
            </div>
          </div>
        )}

        {count > 1 && (
          <div className="absolute bottom-3 z-20 hidden items-center gap-2 end-4 sm:flex">
            <button
              type="button"
              onClick={() => go(active - 1)}
              aria-label={labels.prev}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[var(--color-text-primary)] shadow-sm transition hover:bg-white"
            >
              {isRTL ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>
            <button
              type="button"
              onClick={() => go(active + 1)}
              aria-label={labels.next}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[var(--color-text-primary)] shadow-sm transition hover:bg-white"
            >
              {isRTL ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
            </button>
          </div>
        )}
      </div>

      {/* ── Side banners ───────────────────────────────────────────── */}
      {sideBanners.length > 0 && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:grid-rows-2 lg:gap-4">
          {sideBanners.map(banner => <SideBannerView key={banner.id} banner={banner} isRTL={isRTL} />)}
        </div>
      )}
    </div>
  );
}

// ─── One slide ──────────────────────────────────────────────────────────────

function SlideView({ slide, priority, isRTL }: { slide: HeroSlide; priority: boolean; isRTL: boolean }) {
  const deep    = slide.tone === 'deep';
  const Heading = slide.headingLevel === 1 ? 'h1' : 'h2';
  const [main, ...others] = slide.images;

  return (
    <div className={cn('flex h-full flex-col gap-6 p-6 pb-14 sm:flex-row sm:items-center sm:p-10 sm:pb-14 lg:min-h-[400px]', SLIDE_TONES[slide.tone])}>
      {/* Text */}
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            'inline-flex items-center rounded-full px-3 py-1 text-[12px] font-semibold',
            deep ? 'bg-white/15 text-white' : 'bg-white text-[var(--color-primary)]',
          )}
        >
          {slide.eyebrow}
        </p>
        <Heading
          id={slide.headingLevel === 1 ? 'hero-headline' : undefined}
          data-speakable={slide.headingLevel === 1 ? 'true' : undefined}
          className="mt-4 text-[clamp(1.75rem,3.6vw,2.75rem)] font-extrabold leading-[1.1] tracking-[-0.03em]"
        >
          {slide.title}
        </Heading>
        <p className={cn('mt-3 max-w-[460px] text-[15px] leading-[1.6] sm:text-[16px]', deep ? 'text-white/85' : 'text-[var(--color-text-secondary)]')}>
          {slide.sub}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href={slide.ctaHref}
            className={cn(
              'inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14.5px] font-semibold transition-colors',
              deep
                ? 'keep-light bg-white text-[var(--color-primary)] hover:bg-[var(--color-brand-soft)]'
                : 'bg-[var(--color-cta)] text-white hover:bg-[var(--color-cta-hover)]',
            )}
          >
            {slide.ctaLabel}
            <ArrowRight size={16} className={cn(isRTL && 'rotate-180')} aria-hidden="true" />
          </Link>
          {slide.secondaryLabel && slide.secondaryHref && (
            <Link
              href={slide.secondaryHref}
              className={cn(
                'text-[14px] font-semibold underline-offset-4 hover:underline',
                deep ? 'text-white' : 'text-[var(--color-text-primary)]',
              )}
            >
              {slide.secondaryLabel}
            </Link>
          )}
        </div>
      </div>

      {/* Product photos — real products, white "stages" */}
      {main && (
        <div className="flex flex-none items-center gap-3 sm:gap-4">
          <ProductStage image={main} priority={priority} className="h-[150px] w-[150px] sm:h-[200px] sm:w-[200px] lg:h-[230px] lg:w-[230px]" />
          {others.length > 0 && (
            <div className="flex flex-col gap-3 sm:gap-4">
              {others.slice(0, 2).map(image => (
                <ProductStage key={image.src} image={image} priority={false} className="h-[68px] w-[68px] sm:h-[92px] sm:w-[92px] lg:h-[107px] lg:w-[107px]" />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ProductStage({
  image,
  priority,
  className,
}: {
  image:     HeroSlide['images'][number];
  priority:  boolean;
  className: string;
}) {
  return (
    <Link
      href={image.href}
      tabIndex={-1}
      aria-hidden="true"
      className={cn('photo-tile relative block overflow-hidden rounded-[20px] bg-white shadow-[0_8px_30px_rgba(0,0,0,0.12)] transition-transform duration-300 hover:-translate-y-1', className)}
    >
      <Image
        src={image.src}
        alt={image.alt}
        fill
        priority={priority}
        sizes="(max-width: 640px) 150px, 230px"
        className="object-contain p-3 mix-blend-multiply"
      />
    </Link>
  );
}

// ─── Side banner ────────────────────────────────────────────────────────────

const SIDE_TONES: Record<HeroSideBanner['tone'], { box: string; icon: string; sub: string }> = {
  deep: {
    box:  'bg-gradient-to-br from-[#064E3B] to-[#047857] text-white',
    icon: 'bg-white/15 text-white',
    sub:  'text-white/80',
  },
  soft: {
    box:  'bg-[var(--color-brand-soft)] text-[var(--color-text-primary)]',
    icon: 'bg-white text-[var(--color-primary)]',
    sub:  'text-[var(--color-text-secondary)]',
  },
  sale: {
    box:  'bg-[var(--color-sale-bg)] text-[var(--color-text-primary)]',
    icon: 'bg-white text-[var(--color-sale)]',
    sub:  'text-[var(--color-text-secondary)]',
  },
};

function SideBannerView({ banner, isRTL }: { banner: HeroSideBanner; isRTL: boolean }) {
  const tone = SIDE_TONES[banner.tone];
  const Icon = ICONS[banner.icon];
  return (
    <Link
      href={banner.href}
      className={cn('group flex h-full flex-col justify-between gap-4 rounded-[24px] p-5 transition-transform duration-300 hover:-translate-y-0.5 sm:p-6', tone.box)}
    >
      <span className={cn('flex h-11 w-11 items-center justify-center rounded-full', tone.icon)}>
        <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
      </span>
      <span>
        <span className={cn('block text-[12.5px] font-semibold', tone.sub)}>{banner.eyebrow}</span>
        <span className={cn('mt-1 block text-[22px] font-extrabold leading-tight tracking-[-0.02em] sm:text-[26px]', banner.tone === 'sale' && 'text-[var(--color-sale)]')}>
          {banner.title}
        </span>
        <span className={cn('mt-1 flex items-center gap-1.5 text-[13px]', tone.sub)}>
          {banner.sub}
          <ArrowRight size={14} className={cn('flex-none transition-transform group-hover:translate-x-0.5', isRTL && 'rotate-180 group-hover:-translate-x-0.5')} aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}
