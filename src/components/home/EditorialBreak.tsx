/**
 * EditorialBreak — Full-bleed dark cinematic pause section.
 * RSC — no 'use client', no framer-motion.
 * Resets visual attention between commerce sections.
 */
import Link from '@/components/ui/ShopLink';
import { cn } from '@/lib/utils';

interface EditorialBreakProps {
  locale:       string;
  titleFr:      string;
  titleAr:      string;
  subFr?:       string;
  subAr?:       string;
  tagFr?:       string;
  tagAr?:       string;
  ctaFr?:       string;
  ctaAr?:       string;
  href?:        string;
  accentColor?: string;
  align?:       'center' | 'left';
  className?:   string;
}

export default function EditorialBreak({
  locale,
  titleFr,
  titleAr,
  subFr,
  subAr,
  tagFr,
  tagAr,
  ctaFr,
  ctaAr,
  href,
  accentColor = 'var(--color-primary)',
  align       = 'center',
  className,
}: EditorialBreakProps) {
  const isRTL  = locale === 'ar';
  const title  = isRTL ? titleAr : titleFr;
  const sub    = isRTL ? (subAr   ?? subFr)   : (subFr   ?? subAr);
  const tag    = isRTL ? (tagAr   ?? tagFr)   : (tagFr   ?? tagAr);
  const cta    = isRTL ? (ctaAr   ?? ctaFr)   : (ctaFr   ?? ctaAr);
  const isCenter = align === 'center';

  return (
    <section
      dir={isRTL ? 'rtl' : 'ltr'}
      className={cn('relative overflow-hidden', className)}
      style={{
        background: 'linear-gradient(135deg, var(--color-surface-dark) 0%, #0f1320 50%, #080a12 100%)',
        minHeight: 'clamp(300px, 45vh, 520px)',
        display: 'flex',
        alignItems: 'center',
        padding: 'clamp(48px, 8vw, 96px) 0',
      }}
      aria-label={tag ?? (isRTL ? 'رسالة تحريرية' : 'Message éditorial')}
    >
      {/* Noise grain overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E")`,
          opacity: 0.6,
        }}
      />

      {/* Accent glow */}
      <div
        aria-hidden="true"
        className="absolute pointer-events-none"
        style={{
          top: '50%',
          left: isCenter ? '50%' : (isRTL ? 'auto' : '30%'),
          right: isCenter ? 'auto' : (isRTL ? '30%' : 'auto'),
          transform: isCenter ? 'translate(-50%, -50%)' : 'translateY(-50%)',
          width: 'clamp(300px, 50vw, 600px)',
          height: 'clamp(300px, 50vw, 600px)',
          background: `radial-gradient(circle, ${accentColor}18 0%, transparent 70%)`,
          borderRadius: '50%',
        }}
      />

      {/* Top accent line */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${accentColor}60, transparent)` }}
      />
      {/* Bottom accent line */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${accentColor}40, transparent)` }}
      />

      {/* Content */}
      <div className={cn(
        'container-remo relative z-10',
        isCenter ? 'text-center' : (isRTL ? 'text-right' : 'text-left'),
      )}>
        <div className={cn('max-w-[640px]', isCenter && 'mx-auto')}>

          {/* Tag chip */}
          {tag && (
            <div className="inline-flex items-center gap-2 mb-6">
              <div className="w-1 h-1 rounded-full" style={{ background: accentColor }} />
              <span
                className="text-[10px] font-bold uppercase tracking-[0.16em]"
                style={{ color: accentColor }}
              >
                {tag}
              </span>
            </div>
          )}

          {/* Headline */}
          <h2
            data-speakable="true"
            className="text-[length:var(--text-section-xl)] font-black text-white tracking-[-0.03em] leading-[1.05] mb-5"
          >
            {title}
          </h2>

          {/* Sub */}
          {sub && (
            <p className="text-[14.5px] text-white/45 leading-[1.75] mb-8 max-w-[480px]"
               style={{ marginLeft: isCenter ? 'auto' : undefined, marginRight: isCenter ? 'auto' : undefined }}>
              {sub}
            </p>
          )}

          {/* CTA */}
          {cta && href && (
            <Link
              href={href}
              className="inline-flex items-center gap-3 group"
            >
              {/* Circle arrow */}
              <span
                className="w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                style={{ borderColor: `${accentColor}60`, background: `${accentColor}15` }}
              >
                <svg
                  width="14" height="14" viewBox="0 0 14 14" fill="none"
                  style={{ transform: isRTL ? 'rotate(180deg)' : undefined }}
                >
                  <path d="M2 7h10M8 3l4 4-4 4" stroke={accentColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              <span className="text-[13px] font-semibold text-white/70 group-hover:text-white transition-colors duration-200">
                {cta}
              </span>
            </Link>
          )}

        </div>
      </div>
    </section>
  );
}
