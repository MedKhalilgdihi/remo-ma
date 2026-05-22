/**
 * BrandStatement — Breathing editorial manifesto section.
 * RSC — no 'use client', no framer-motion.
 * Variants: 'light' | 'dark' | 'warm'
 */
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface BrandStatementProps {
  locale:     string;
  titleFr:    string;
  titleAr:    string;
  subFr?:     string;
  subAr?:     string;
  ctaFr?:     string;
  ctaAr?:     string;
  href?:      string;
  variant?:   'light' | 'dark' | 'warm';
  className?: string;
}

const V = {
  light: { bg: '#ffffff',  title: '#0d0f1a', sub: 'rgba(13,15,26,.45)', rule: 'rgba(13,15,26,.1)',  tag: 'rgba(13,15,26,.35)' },
  dark:  { bg: '#0d0f1a',  title: '#ffffff',  sub: 'rgba(255,255,255,.45)', rule: 'rgba(255,255,255,.1)', tag: 'rgba(255,255,255,.35)' },
  warm:  { bg: '#f5f4f2',  title: '#0d0f1a', sub: 'rgba(13,15,26,.45)', rule: 'rgba(13,15,26,.1)',  tag: 'rgba(13,15,26,.35)' },
} as const;

export default function BrandStatement({
  locale,
  titleFr,
  titleAr,
  subFr,
  subAr,
  ctaFr,
  ctaAr,
  href,
  variant   = 'warm',
  className,
}: BrandStatementProps) {
  const isRTL = locale === 'ar';
  const title = isRTL ? titleAr : titleFr;
  const sub   = isRTL ? (subAr ?? subFr) : (subFr ?? subAr);
  const cta   = isRTL ? (ctaAr ?? ctaFr) : (ctaFr ?? ctaAr);
  const v     = V[variant];

  return (
    <section
      id="brand-manifesto"
      data-speakable="true"
      dir={isRTL ? 'rtl' : 'ltr'}
      className={cn('section-remo', className)}
      style={{ background: v.bg }}
      aria-label={isRTL ? 'رسالة ريمو' : 'Notre promesse'}
    >
      <div className="container-remo max-w-[720px] mx-auto text-center">

        {/* Top rule */}
        <div className="w-12 h-px mx-auto mb-10" style={{ background: v.rule }} />

        {/* Tag */}
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] mb-6"
           style={{ color: v.tag }}>
          Remo.ma
        </p>

        {/* Main headline */}
        <h2
          data-speakable="true"
          className="font-black tracking-[-0.03em] leading-[1.06] mb-6"
          style={{ fontSize: 'clamp(1.75rem, 4.5vw, 3rem)', color: v.title }}
        >
          {title}
        </h2>

        {/* Subtext */}
        {sub && (
          <p className="text-[15px] leading-[1.75] max-w-[520px] mx-auto mb-10"
             style={{ color: v.sub }}>
            {sub}
          </p>
        )}

        {/* CTA */}
        {cta && href && (
          <Link
            href={href}
            className="inline-flex items-center gap-2 text-[13px] font-semibold border-b pb-0.5 transition-all duration-200"
            style={{ color: v.title, borderColor: v.rule }}
          >
            {cta}
            <span aria-hidden="true">{isRTL ? '←' : '→'}</span>
          </Link>
        )}

        {/* Bottom rule */}
        <div className="w-12 h-px mx-auto mt-10" style={{ background: v.rule }} />

      </div>
    </section>
  );
}
