/**
 * ReviewCard — Product review card with verified-purchase badge.
 *
 * Shows: avatar, name, city, stars, verified badge, date, review text,
 * and optionally the product purchased (for homepage use).
 *
 * Keeps the "verified" signal prominent — it's the key trust differentiator
 * between a genuine review and a fake one in the Moroccan market.
 */
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import VerifiedBadge from './VerifiedBadge';

export interface Review {
  id:          number;
  nameFr:      string;
  nameAr:      string;
  cityFr:      string;
  cityAr:      string;
  rating:      number;
  textFr:      string;
  textAr:      string;
  avatar:      string;  // 1–2 initials
  color:       string;  // avatar bg
  productFr?:  string;
  productAr?:  string;
  verified:    boolean;
  dateFr?:     string;  // e.g. "12 mai 2025"
  dateAr?:     string;
}

function StarRow({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-[2px]" aria-label={`${rating} sur 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          size={11}
          strokeWidth={0}
          className={i < rating ? 'fill-amber-400' : 'fill-[var(--color-surface-border)]'}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

interface ReviewCardProps {
  review:      Review;
  isRTL?:      boolean;
  className?:  string;
  /** Whether to show the purchased product chip */
  showProduct?: boolean;
}

export default function ReviewCard({
  review,
  isRTL      = false,
  className,
  showProduct = false,
}: ReviewCardProps) {
  const name    = isRTL ? review.nameAr    : review.nameFr;
  const city    = isRTL ? review.cityAr    : review.cityFr;
  const text    = isRTL ? review.textAr    : review.textFr;
  const product = isRTL ? review.productAr : review.productFr;
  const date    = isRTL ? review.dateAr    : review.dateFr;

  return (
    <article
      dir={isRTL ? 'rtl' : 'ltr'}
      className={cn(
        'flex flex-col gap-3',
        'bg-white rounded-[var(--radius-lg)]',
        'border border-[var(--color-surface-border)]',
        'shadow-[var(--shadow-card)]',
        'p-4 sm:p-5',
        className,
      )}
      aria-label={`Avis de ${name}`}
    >
      {/* Header: avatar + name + verified */}
      <div className={cn('flex items-start gap-3', isRTL && 'flex-row-reverse')}>
        {/* Avatar */}
        <div
          className="flex-none w-10 h-10 rounded-full flex items-center justify-center text-white text-[13px] font-bold leading-none"
          style={{ backgroundColor: review.color }}
          aria-hidden="true"
        >
          {review.avatar}
        </div>

        {/* Name + city + verified */}
        <div className="flex-1 min-w-0">
          <div className={cn('flex items-center gap-2 flex-wrap', isRTL && 'flex-row-reverse')}>
            <span className="text-[13.5px] font-bold text-[var(--color-text-primary)] leading-none">
              {name}
            </span>
            {review.verified && (
              <VerifiedBadge isRTL={isRTL} variant="badge" />
            )}
          </div>
          <div className={cn('flex items-center gap-1.5 mt-1', isRTL && 'flex-row-reverse')}>
            <span className="text-[11.5px] text-[var(--color-text-muted)]">{city}</span>
            {date && (
              <>
                <span className="text-[var(--color-surface-border)]">·</span>
                <span className="text-[11px] text-[var(--color-text-subtle)]">{date}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Stars + product chip */}
      <div className={cn('flex items-center gap-2 flex-wrap', isRTL && 'flex-row-reverse')}>
        <StarRow rating={review.rating} />
        {showProduct && product && (
          <span className="text-[10.5px] text-[var(--color-text-muted)] bg-[var(--color-surface-muted)] px-2 py-0.5 rounded-full truncate max-w-[180px]">
            {product}
          </span>
        )}
      </div>

      {/* Review text */}
      <p className="text-[12.5px] text-[var(--color-text-secondary)] leading-[1.65] line-clamp-4">
        {text}
      </p>
    </article>
  );
}
