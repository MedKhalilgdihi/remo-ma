/**
 * UGCSection — User Generated Content architecture.
 *
 * Displays customer photos + reviews in an Instagram-style grid.
 * Currently in "placeholder" state — ready to wire up to a UGC API.
 *
 * Architecture:
 *   - Photos slot: expects up to 6 customer photos (Instagram-sourced via API)
 *   - Fallback: "Partagez votre photo" CTA when no UGC available
 *   - Compact variant: 3-photo strip for product sidebar
 *
 * UGC API integration points (TODO for production):
 *   - Instagram Basic Display API (customer posts with #remoma)
 *   - Yotpo visual reviews
 *   - Manual uploads via admin
 */

import { Camera, Instagram } from 'lucide-react';
import { cn } from '@/lib/utils';

interface UGCPhoto {
  id:         string;
  imageUrl:   string;
  username:   string;
  caption?:   string;
  productId?: string;
}

interface UGCSectionProps {
  locale:     string;
  photos?:    UGCPhoto[];   // pass empty/undefined → shows CTA placeholder
  compact?:   boolean;
  className?: string;
  hashtag?:   string;
}

// Static placeholder photos (social-proof placeholder until real UGC feeds)
const PLACEHOLDER_COLORS = [
  '#F0F4FF', '#FFF0F4', '#F0FFF4', '#FFFBF0', '#F4F0FF', '#F0FBFF',
];

export default function UGCSection({
  locale,
  photos = [],
  compact = false,
  className,
  hashtag = '#remoma',
}: UGCSectionProps) {
  const isAr    = locale === 'ar';
  const hasPhotos = photos.length > 0;

  return (
    <section className={cn('w-full', className)} dir={isAr ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Instagram size={16} className="text-[#E1306C]" />
          <h3 className="text-[14px] font-bold text-[var(--color-text-primary)]">
            {isAr ? 'لقطات العملاء' : 'Photos clients'}
          </h3>
          <span className="text-[12px] text-[var(--color-text-subtle)] font-medium">
            {hashtag}
          </span>
        </div>
        {hasPhotos && !compact && (
          <a
            href={`https://www.instagram.com/explore/tags/remoma/`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[12px] font-semibold text-[var(--color-primary)] hover:underline"
          >
            {isAr ? 'عرض الكل' : 'Voir tout'}
          </a>
        )}
      </div>

      {hasPhotos ? (
        /* UGC photo grid */
        <div
          className={cn(
            'grid gap-2',
            compact ? 'grid-cols-3' : 'grid-cols-3 sm:grid-cols-4 lg:grid-cols-6',
          )}
        >
          {photos.slice(0, compact ? 3 : 6).map(photo => (
            <div
              key={photo.id}
              className="aspect-square rounded-[var(--radius-md)] overflow-hidden relative group"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.imageUrl}
                alt={photo.caption ?? `@${photo.username}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-200 flex items-end p-2 opacity-0 group-hover:opacity-100">
                <span className="text-white text-[10px] font-semibold truncate">
                  @{photo.username}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Placeholder CTA */
        <div
          className={cn(
            'flex flex-col items-center justify-center gap-3 rounded-[var(--radius-xl)]',
            'border-2 border-dashed border-[var(--color-surface-border)]',
            'bg-[var(--color-surface-muted)] text-center',
            compact ? 'py-5 px-3' : 'py-8 px-4',
          )}
        >
          <Camera size={compact ? 20 : 28} className="text-[var(--color-text-subtle)]" />
          <div>
            <p className={cn(
              'font-bold text-[var(--color-text-secondary)]',
              compact ? 'text-[12px]' : 'text-[13px]',
            )}>
              {isAr ? 'شاركوا صورتكم' : 'Partagez votre photo'}
            </p>
            {!compact && (
              <p className="text-[11px] text-[var(--color-text-subtle)] mt-1">
                {isAr
                  ? `استخدموا ${hashtag} على انستغرام`
                  : `Utilisez ${hashtag} sur Instagram`}
              </p>
            )}
          </div>
          {!compact && (
            <a
              href="https://www.instagram.com/remo.ma"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-[#833AB4] via-[#E1306C] to-[#F77737] text-white text-[11px] font-bold"
            >
              <Instagram size={11} />
              @remo.ma
            </a>
          )}
        </div>
      )}

      {/* Placeholder grid decoration (shows suggested slot count) */}
      {!hasPhotos && !compact && (
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2 mt-2 opacity-30">
          {PLACEHOLDER_COLORS.map((bg, i) => (
            <div
              key={i}
              className="aspect-square rounded-[var(--radius-md)]"
              style={{ background: bg }}
            />
          ))}
        </div>
      )}
    </section>
  );
}
