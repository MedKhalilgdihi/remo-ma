/**
 * CollectionStory — 3-panel lifestyle narrative section.
 * RSC — no 'use client', no framer-motion.
 * Horizontal snap-scroll on mobile, 3-column grid on desktop.
 */
import Link from '@/components/ui/ShopLink';
import { cn } from '@/lib/utils';
import { SectionShell } from '@/components/ui/commerce';

export interface CollectionPanel {
  titleFr:  string;
  titleAr:  string;
  moodFr:   string;
  moodAr:   string;
  tagFr?:   string;
  tagAr?:   string;
  href:     string;
  gradient: string;
  accent:   string;
}

interface CollectionStoryProps {
  locale:     string;
  titleFr:    string;
  titleAr:    string;
  subFr?:     string;
  subAr?:     string;
  panels:     CollectionPanel[];
  className?: string;
}

interface StoryPanelProps {
  panel:  CollectionPanel;
  locale: string;
  isRTL:  boolean;
}

function StoryPanel({ panel, locale, isRTL }: StoryPanelProps) {
  const title = isRTL ? panel.titleAr : panel.titleFr;
  const mood  = isRTL ? panel.moodAr  : panel.moodFr;
  const tag   = isRTL ? (panel.tagAr ?? panel.tagFr) : (panel.tagFr ?? panel.tagAr);
  const href  = `/${locale}${panel.href.startsWith('/') ? panel.href : `/${panel.href}`}`;

  return (
    <Link
      href={href}
      className="group relative flex-shrink-0 w-[280px] sm:w-auto rounded-[var(--radius-lg)] overflow-hidden"
      style={{
        background: panel.gradient,
        minHeight: 'clamp(320px, 45vw, 420px)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
      }}
      aria-label={title}
    >
      {/* Dot-grid texture */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      {/* Bottom overlay gradient */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.75) 0%, transparent 55%)' }}
      />

      {/* Hover accent line */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: panel.accent }}
      />

      {/* Content */}
      <div className={cn(
        'relative z-10 p-6',
        isRTL ? 'text-right' : 'text-left',
      )}>
        {tag && (
          <span
            className="inline-block text-[9px] font-bold uppercase tracking-[0.14em] px-2 py-1 rounded-full mb-3"
            style={{ background: `${panel.accent}25`, color: panel.accent, border: `1px solid ${panel.accent}40` }}
          >
            {tag}
          </span>
        )}

        <h3
          className="font-black text-white tracking-[-0.025em] leading-[1.1] mb-2"
          style={{ fontSize: 'clamp(1.1rem, 2.5vw, 1.4rem)' }}
        >
          {title}
        </h3>

        <p className="text-[13px] text-white/55 leading-[1.6] mb-4 line-clamp-2">
          {mood}
        </p>

        <span
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] transition-all duration-200 group-hover:gap-2.5"
          style={{ color: panel.accent }}
        >
          {isRTL ? 'اكتشف' : 'Découvrir'}
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none"
               style={{ transform: isRTL ? 'rotate(180deg)' : undefined }}>
            <path d="M1 6h10M7 2l4 4-4 4" stroke={panel.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </span>
      </div>
    </Link>
  );
}

export default function CollectionStory({
  locale,
  titleFr,
  titleAr,
  subFr,
  subAr,
  panels,
  className,
}: CollectionStoryProps) {
  const isRTL = locale === 'ar';
  const title = isRTL ? titleAr : titleFr;
  const sub   = isRTL ? (subAr ?? subFr) : (subFr ?? subAr);

  if (!panels || panels.length === 0) return null;

  return (
    <SectionShell
      tier="base"
      bg="warm"
      dir={isRTL ? 'rtl' : 'ltr'}
      label={title}
      className={className}
    >

        {/* Header */}
        <div className={cn('mb-8', isRTL ? 'text-right' : 'text-left')}>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/35 mb-2">
            {isRTL ? 'عوالمنا' : 'Nos univers'}
          </p>
          <h2
            data-speakable="true"
            className="text-[length:var(--text-section-lg)] font-black text-[var(--color-text-heading)] tracking-[-0.03em] leading-[1.08]"
          >
            {title}
          </h2>
          {sub && (
            <p className="text-[14px] text-black/45 leading-[1.7] mt-2 max-w-[400px]">
              {sub}
            </p>
          )}
        </div>

        {/* Panels — mobile: horizontal scroll, desktop: 3-col grid */}
        <div
          className="flex gap-4 overflow-x-auto pb-4 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0"
          style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}
        >
          {panels.map((panel, i) => (
            <StoryPanel key={i} panel={panel} locale={locale} isRTL={isRTL} />
          ))}
        </div>

    </SectionShell>
  );
}
