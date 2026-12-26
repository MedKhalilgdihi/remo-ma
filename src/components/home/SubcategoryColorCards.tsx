/**
 * SubcategoryColorCards — Colorful horizontal subcategory card grid.
 * RSC — no 'use client', no framer-motion.
 *
 * Replaces CollectionStory.
 * Mobile: 2-col grid. Desktop: up to 3-col or 4-col depending on count.
 * Each card has a vivid background color, subcategory name, and a link.
 */
import Link from '@/components/ui/ShopLink';
import { cn } from '@/lib/utils';

export interface SubcategoryCard {
  titleFr:   string;
  titleAr:   string;
  subtitleFr?: string;
  subtitleAr?: string;
  href:      string;      // relative, e.g. '/category/coques'
  color:     string;      // solid background color
  emoji?:    string;
}

interface SubcategoryColorCardsProps {
  locale:     string;
  titleFr:    string;
  titleAr:    string;
  subFr?:     string;
  subAr?:     string;
  cards:      SubcategoryCard[];
  className?: string;
}

export default function SubcategoryColorCards({
  locale,
  titleFr,
  titleAr,
  subFr,
  subAr,
  cards,
  className,
}: SubcategoryColorCardsProps) {
  const isRTL = locale === 'ar';
  const title = isRTL ? titleAr : titleFr;
  const sub   = isRTL ? (subAr ?? subFr) : (subFr ?? subAr);

  if (!cards || cards.length === 0) return null;

  // Decide grid cols based on count
  const colClass =
    cards.length <= 3
      ? 'sm:grid-cols-3'
      : cards.length === 4
      ? 'sm:grid-cols-4'
      : cards.length === 5
      ? 'sm:grid-cols-5'
      : 'sm:grid-cols-3 lg:grid-cols-6';

  return (
    <section
      dir={isRTL ? 'rtl' : 'ltr'}
      className={cn('section-remo bg-[#f5f4f2]', className)}
      aria-label={title}
    >
      <div className="container-remo">

        {/* Header */}
        <div className={cn('mb-8', isRTL ? 'text-right' : 'text-left')}>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/35 mb-2">
            {isRTL ? 'تصفح حسب النوع' : 'Explorer par type'}
          </p>
          <h2
            data-speakable="true"
            className="font-black text-[#0d0f1a] tracking-[-0.03em] leading-[1.08]"
            style={{ fontSize: 'clamp(1.4rem, 3.5vw, 2.2rem)' }}
          >
            {title}
          </h2>
          {sub && (
            <p className="text-[14px] text-black/45 leading-[1.7] mt-2 max-w-[420px]">
              {sub}
            </p>
          )}
        </div>

        {/* Cards grid */}
        <div className={cn('grid grid-cols-2 gap-3 sm:gap-4', colClass)}>
          {cards.map((card, i) => {
            const name     = isRTL ? card.titleAr : card.titleFr;
            const subtitle = isRTL ? (card.subtitleAr ?? card.subtitleFr) : (card.subtitleFr ?? card.subtitleAr);
            const href     = `/${locale}${card.href.startsWith('/') ? card.href : `/${card.href}`}`;

            return (
              <Link
                key={i}
                href={href}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl p-5"
                style={{
                  background: card.color,
                  minHeight: 'clamp(120px, 16vw, 160px)',
                }}
                aria-label={name}
              >
                {/* Dot-grid texture */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.12) 1px, transparent 1px)',
                    backgroundSize: '18px 18px',
                  }}
                />

                {/* Bottom gradient */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.28) 0%, transparent 60%)' }}
                />

                {/* Emoji top-left */}
                {card.emoji && (
                  <span
                    className="relative z-10 text-2xl sm:text-3xl leading-none"
                    aria-hidden="true"
                  >
                    {card.emoji}
                  </span>
                )}

                {/* Name + arrow — bottom */}
                <div className="relative z-10 mt-auto flex items-end justify-between gap-2">
                  <div>
                    <p className="text-[13.5px] sm:text-[15px] font-black text-white leading-[1.2] tracking-[-0.01em]">
                      {name}
                    </p>
                    {subtitle && (
                      <p className="text-[11px] text-white/65 mt-0.5 leading-snug">
                        {subtitle}
                      </p>
                    )}
                  </div>

                  {/* Arrow */}
                  <svg
                    width="20" height="20" viewBox="0 0 20 20" fill="none"
                    className="flex-none opacity-70 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-200"
                    style={{ transform: isRTL ? 'rotate(180deg)' : undefined }}
                    aria-hidden="true"
                  >
                    <path
                      d="M4 10h12M11 5l5 5-5 5"
                      stroke="#fff"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </Link>
            );
          })}
        </div>

      </div>
    </section>
  );
}
