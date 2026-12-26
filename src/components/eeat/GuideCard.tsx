/**
 * GuideCard — Buying guide preview card.
 * Used on guide index page, homepage rail, and product pages (related guides).
 */

import Link from '@/components/ui/ShopLink';
import Image from 'next/image';
import { Clock, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { BuyingGuide } from '@/lib/eeat/types';
import { getExpert } from '@/lib/eeat/experts';

interface GuideCardProps {
  guide:      BuyingGuide;
  locale:     string;
  className?: string;
  /** Compact mode: no image, smaller text — for product page sidebar */
  compact?:   boolean;
}

const CATEGORY_ICON: Record<string, string> = {
  smartphones:  '📱',
  laptops:      '💻',
  tablets:      '📲',
  audio:        '🎧',
  accessories:  '🎒',
  gaming:       '🎮',
  smarthome:    '🏠',
  general:      '🛒',
};

export default function GuideCard({ guide, locale, className, compact = false }: GuideCardProps) {
  const isAr   = locale === 'ar';
  const title  = isAr ? guide.title.ar  : guide.title.fr;
  const desc   = isAr ? guide.metaDesc.ar : guide.metaDesc.fr;
  const expert = getExpert(guide.authorId);
  const authorName = expert ? (isAr ? expert.nameAr : expert.nameFr) : '';
  const icon   = CATEGORY_ICON[guide.category] ?? '📖';
  const href   = `/${locale}/guide/${guide.slug}`;

  if (compact) {
    return (
      <Link
        href={href}
        className={cn(
          'flex items-start gap-3 p-3 rounded-[var(--radius-lg)]',
          'bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]',
          'hover:border-[var(--color-primary)] transition-colors group',
          className,
        )}
        dir={isAr ? 'rtl' : 'ltr'}
      >
        <span className="text-[22px] flex-none mt-0.5" aria-hidden="true">{icon}</span>
        <div className="flex-1 min-w-0">
          <p className="text-[12px] font-bold text-[var(--color-text-primary)] leading-snug line-clamp-2 group-hover:text-[var(--color-primary)] transition-colors">
            {title}
          </p>
          <div className="flex items-center gap-1.5 mt-1 text-[10px] text-[var(--color-text-subtle)]">
            <Clock size={9} />
            <span>{guide.readingTime} min</span>
          </div>
        </div>
        <ChevronRight size={13} className={cn('flex-none text-[var(--color-text-subtle)] mt-0.5', isAr && 'rotate-180')} />
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className={cn(
        'group flex flex-col overflow-hidden rounded-[var(--radius-xl)]',
        'bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]',
        'hover:shadow-lg hover:border-[var(--color-primary)] transition-all duration-200',
        className,
      )}
      dir={isAr ? 'rtl' : 'ltr'}
    >
      {/* Image */}
      <div className="relative aspect-[16/9] bg-[var(--color-surface-elevated)] overflow-hidden">
        <Image
              unoptimized
          src={guide.image}
          alt={title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 384px"
          quality={72}
        />
        {/* Category chip */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-sm">
          <span className="text-[13px]" aria-hidden="true">{icon}</span>
          <span className="text-[10px] font-bold text-white capitalize">{guide.category}</span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4">
        <h3 className="text-[14px] font-bold text-[var(--color-text-primary)] leading-snug mb-2 line-clamp-2 group-hover:text-[var(--color-primary)] transition-colors">
          {title}
        </h3>
        <p className="text-[12px] text-[var(--color-text-secondary)] line-clamp-2 mb-4 leading-relaxed">
          {desc}
        </p>

        {/* Footer: author + read time */}
        <div className="mt-auto flex items-center justify-between">
          {expert && (
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full bg-[var(--color-surface-elevated)] overflow-hidden flex-none">
                {/* Avatar placeholder */}
                <div className="w-full h-full bg-[var(--color-primary)] flex items-center justify-center text-[8px] font-bold text-white">
                  {authorName.charAt(0)}
                </div>
              </div>
              <span className="text-[10px] font-semibold text-[var(--color-text-subtle)]">
                {authorName}
              </span>
            </div>
          )}
          <div className="flex items-center gap-1 text-[10px] text-[var(--color-text-subtle)]">
            <Clock size={10} />
            <span>{guide.readingTime} min</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
