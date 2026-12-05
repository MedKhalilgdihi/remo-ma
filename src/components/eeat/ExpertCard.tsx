/**
 * ExpertCard — Expert/author profile card.
 * Used on /a-propos page and as byline on guides/comparisons.
 *
 * Variants: 'full' (about page), 'byline' (article header), 'mini' (sidebar)
 */

import Image from 'next/image';
import { cn } from '@/lib/utils';
import type { Expert } from '@/lib/eeat/types';

interface ExpertCardProps {
  expert:    Expert;
  locale:    string;
  variant?:  'full' | 'byline' | 'mini';
  className?: string;
}

export default function ExpertCard({
  expert, locale, variant = 'full', className,
}: ExpertCardProps) {
  const isAr  = locale === 'ar';
  const name  = isAr ? expert.nameAr  : expert.nameFr;
  const title = isAr ? expert.titleAr : expert.titleFr;
  const bio   = isAr ? expert.bioAr   : expert.bioFr;

  // ── Byline (article header compact) ───────────────────────────────────────
  if (variant === 'byline') {
    return (
      <div
        className={cn('flex items-center gap-3', className)}
        dir={isAr ? 'rtl' : 'ltr'}
      >
        <div className="relative w-10 h-10 rounded-full overflow-hidden flex-none bg-[var(--color-surface-elevated)]">
          <Image
              unoptimized
            src={expert.avatar}
            alt={name}
            fill
            className="object-cover"
            sizes="40px"
            quality={60}
          />
        </div>
        <div>
          <p className="text-[13px] font-bold text-[var(--color-text-primary)] leading-tight">{name}</p>
          <p className="text-[11px] text-[var(--color-text-subtle)]">{title}</p>
        </div>
      </div>
    );
  }

  // ── Mini (sidebar / related experts) ─────────────────────────────────────
  if (variant === 'mini') {
    return (
      <div
        className={cn(
          'flex items-center gap-2.5 p-3 rounded-[var(--radius-lg)]',
          'bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]',
          className,
        )}
        dir={isAr ? 'rtl' : 'ltr'}
      >
        <div className="relative w-9 h-9 rounded-full overflow-hidden flex-none bg-[var(--color-surface-elevated)]">
          <Image
              unoptimized src={expert.avatar} alt={name} fill className="object-cover" sizes="36px"
          quality={60} />
        </div>
        <div className="min-w-0">
          <p className="text-[12px] font-bold text-[var(--color-text-primary)] truncate">{name}</p>
          <p className="text-[10px] text-[var(--color-text-subtle)] truncate">{title}</p>
        </div>
        <div className="flex-none text-[10px] font-bold text-[var(--color-primary)] whitespace-nowrap">
          {expert.guideCount} {isAr ? 'دليل' : 'guides'}
        </div>
      </div>
    );
  }

  // ── Full (about page) ─────────────────────────────────────────────────────
  return (
    <article
      className={cn(
        'flex flex-col sm:flex-row gap-5 p-6',
        'bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]',
        'rounded-[var(--radius-xl)]',
        className,
      )}
      dir={isAr ? 'rtl' : 'ltr'}
      itemScope
      itemType="https://schema.org/Person"
    >
      {/* Avatar */}
      <div className="flex-none">
        <div className="relative w-20 h-20 rounded-full overflow-hidden bg-[var(--color-surface-elevated)]">
          <Image
              unoptimized
            src={expert.avatar}
            alt={name}
            fill
            className="object-cover"
            sizes="80px"
            quality={65}
            itemProp="image"
          />
        </div>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h3
          className="text-[17px] font-bold text-[var(--color-text-primary)] mb-0.5"
          itemProp="name"
        >
          {name}
        </h3>
        <p
          className="text-[13px] font-semibold text-[var(--color-primary)] mb-3"
          itemProp="jobTitle"
        >
          {title}
        </p>
        <p
          className="text-[13px] text-[var(--color-text-secondary)] leading-relaxed mb-4"
          itemProp="description"
        >
          {bio}
        </p>

        {/* Stats */}
        <div className="flex gap-4 mb-4">
          <div className="text-center">
            <p className="text-[18px] font-bold text-[var(--color-text-primary)]">{expert.guideCount}</p>
            <p className="text-[10px] text-[var(--color-text-subtle)] font-medium">
              {isAr ? 'دليل' : 'Guides'}
            </p>
          </div>
          <div className="w-px bg-[var(--color-surface-border)]" />
          <div className="text-center">
            <p className="text-[18px] font-bold text-[var(--color-text-primary)]">{expert.reviewCount}</p>
            <p className="text-[10px] text-[var(--color-text-subtle)] font-medium">
              {isAr ? 'تقييم' : 'Avis'}
            </p>
          </div>
        </div>

        {/* Credentials */}
        <ul className="flex flex-wrap gap-1.5" aria-label={isAr ? 'المؤهلات' : 'Credentials'}>
          {expert.credentials.map(cred => (
            <li
              key={cred}
              className="text-[10px] font-semibold px-2 py-1 rounded-full bg-[var(--color-surface-elevated)] text-[var(--color-text-secondary)]"
            >
              {cred}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
