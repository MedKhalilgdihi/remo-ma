/**
 * ReviewHighlight — Shareable review card for social proof.
 *
 * Displays the most impactful review in a styled card designed to be:
 *   1. Screenshot-shareable (clean design, brand watermark)
 *   2. Embedded in product pages as trust signal
 *   3. Used in guide pages as expert endorsement
 *
 * Variants:
 *   featured — large card with full review text (product page)
 *   compact  — small pill with stars + snippet (sidebar / guide)
 */

import { Star, Quote } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ReviewData {
  id:          string;
  authorName:  string;
  authorCity?: string;    // "Casablanca", "Rabat", etc.
  rating:      number;    // 1-5
  title?:      string;
  body:        string;
  date:        string;    // ISO or display string
  verified?:   boolean;
  helpful?:    number;    // upvote count
}

interface ReviewHighlightProps {
  review:     ReviewData;
  locale:     string;
  variant?:   'featured' | 'compact';
  className?: string;
}

function StarRow({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <div className="flex gap-[2px]" aria-label={`${rating}/5`}>
      {[1, 2, 3, 4, 5].map(s => (
        <Star
          key={s}
          size={size}
          className={s <= rating ? 'text-amber-400 fill-amber-400' : 'text-[var(--color-surface-border)]'}
        />
      ))}
    </div>
  );
}

export default function ReviewHighlight({
  review,
  locale,
  variant = 'featured',
  className,
}: ReviewHighlightProps) {
  const isAr      = locale === 'ar';
  const verified  = isAr ? '✓ مشتري موثَّق' : '✓ Achat vérifié';
  const helpful   = review.helpful ?? 0;

  if (variant === 'compact') {
    return (
      <div
        className={cn(
          'flex items-start gap-3 px-3 py-2.5 rounded-[var(--radius-lg)]',
          'bg-[var(--color-surface-muted)] border border-[var(--color-surface-border)]',
          className,
        )}
        dir={isAr ? 'rtl' : 'ltr'}
      >
        <Quote size={14} className="text-[var(--color-primary)] flex-none mt-0.5" />
        <div className="flex-1 min-w-0">
          <StarRow rating={review.rating} size={11} />
          <p className="text-[12px] text-[var(--color-text-secondary)] mt-1 line-clamp-2 leading-relaxed">
            {review.body}
          </p>
          <p className="text-[10px] text-[var(--color-text-subtle)] mt-1 font-semibold">
            — {review.authorName}{review.authorCity ? `, ${review.authorCity}` : ''}
          </p>
        </div>
      </div>
    );
  }

  // Featured
  return (
    <div
      className={cn(
        'rounded-[var(--radius-xl)] border border-[var(--color-surface-border)]',
        'bg-[var(--color-surface-card)] p-5',
        'relative overflow-hidden',
        className,
      )}
      dir={isAr ? 'rtl' : 'ltr'}
    >
      {/* Decorative quote mark */}
      <Quote
        size={48}
        className="absolute top-3 opacity-[0.04] text-[var(--color-primary)]"
        style={{ right: isAr ? undefined : '16px', left: isAr ? '16px' : undefined }}
      />

      {/* Stars + verified */}
      <div className="flex items-center justify-between mb-3">
        <StarRow rating={review.rating} size={16} />
        {review.verified && (
          <span className="text-[10px] font-bold text-[#059669] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
            {verified}
          </span>
        )}
      </div>

      {/* Title */}
      {review.title && (
        <p className="text-[14px] font-bold text-[var(--color-text-primary)] mb-2">
          {review.title}
        </p>
      )}

      {/* Body */}
      <p className="text-[13px] text-[var(--color-text-secondary)] leading-relaxed">
        {review.body}
      </p>

      {/* Author */}
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-[var(--color-surface-border)]">
        <div className="flex items-center gap-2">
          {/* Avatar initials */}
          <div
            className="w-7 h-7 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-white text-[11px] font-bold flex-none"
            aria-hidden="true"
          >
            {review.authorName[0]?.toUpperCase()}
          </div>
          <div>
            <p className="text-[12px] font-semibold text-[var(--color-text-primary)]">
              {review.authorName}
              {review.authorCity && (
                <span className="font-normal text-[var(--color-text-subtle)]">
                  {' '}{isAr ? 'من' : 'de'} {review.authorCity}
                </span>
              )}
            </p>
            <p className="text-[10px] text-[var(--color-text-subtle)]">{review.date}</p>
          </div>
        </div>

        {helpful > 0 && (
          <span className="text-[11px] text-[var(--color-text-subtle)]">
            👍 {helpful} {isAr ? 'مفيد' : 'utile'}
          </span>
        )}
      </div>
    </div>
  );
}
