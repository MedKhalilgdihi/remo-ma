'use client';

/**
 * EditorialBadge — "Choix de la rédaction" signal badge.
 *
 * Displayed on product cards and product detail pages to signal
 * expert editorial endorsement — core E-E-A-T authority signal.
 *
 * Variants: editors-choice, best-value, top-rated, trending, exclusive,
 * plus the buying-guide pick badges (premium, bestseller, budget,
 * best-camera, best-battery — see BuyingGuide picks in lib/eeat/types.ts)
 */

import { cn } from '@/lib/utils';

export type BadgeType =
  | 'editors-choice' | 'best-value' | 'top-rated' | 'trending' | 'exclusive'
  | 'premium' | 'bestseller' | 'budget' | 'best-camera' | 'best-battery';

const BADGE_CONFIG: Record<BadgeType, {
  labelFr: string;
  labelAr:  string;
  color:    string;  // background
  textColor: string;
  icon:     string;
}> = {
  'editors-choice': {
    labelFr:   'Choix de la rédaction',
    labelAr:   'اختيار التحرير',
    color:     '#7C3AED',
    textColor: '#fff',
    icon:      '★',
  },
  'best-value': {
    labelFr:   'Meilleur rapport Q/P',
    labelAr:   'أفضل قيمة',
    color:     '#059669',
    textColor: '#fff',
    icon:      '✓',
  },
  'top-rated': {
    labelFr:   'Le mieux noté',
    labelAr:   'الأعلى تقييماً',
    color:     '#D97706',
    textColor: '#fff',
    icon:      '★',
  },
  trending: {
    labelFr:   'Tendance',
    labelAr:   'الأكثر طلباً',
    color:     '#047857', // brand emerald (red is reserved for discounts)
    textColor: '#fff',
    icon:      '↑',
  },
  exclusive: {
    labelFr:   'Exclusif Remo.ma',
    labelAr:   'حصري Remo.ma',
    color:     '#1D4ED8',
    textColor: '#fff',
    icon:      '◆',
  },
  premium: {
    labelFr:   'Premium',
    labelAr:   'الفئة الراقية',
    color:     '#0F172A',
    textColor: '#fff',
    icon:      '◆',
  },
  bestseller: {
    labelFr:   'Meilleure vente',
    labelAr:   'الأكثر مبيعاً',
    color:     '#EA580C',
    textColor: '#fff',
    icon:      '★',
  },
  budget: {
    labelFr:   'Petit budget',
    labelAr:   'ميزانية محدودة',
    color:     '#0891B2',
    textColor: '#fff',
    icon:      '✓',
  },
  'best-camera': {
    labelFr:   'Meilleur appareil photo',
    labelAr:   'أفضل كاميرا',
    color:     '#9333EA',
    textColor: '#fff',
    icon:      '●',
  },
  'best-battery': {
    labelFr:   'Meilleure autonomie',
    labelAr:   'أفضل بطارية',
    color:     '#16A34A',
    textColor: '#fff',
    icon:      '⚡',
  },
};

interface EditorialBadgeProps {
  type:       BadgeType;
  locale:     string;
  /** 'pill' = small rounded badge, 'banner' = full-width top strip */
  variant?:   'pill' | 'banner';
  className?: string;
}

export default function EditorialBadge({
  type, locale, variant = 'pill', className,
}: EditorialBadgeProps) {
  const isAr   = locale === 'ar';
  // Badge values come from content data (e.g. guide picks): an unknown value
  // must not crash the whole page — it used to take every guide page down.
  const config = BADGE_CONFIG[type] as (typeof BADGE_CONFIG)[BadgeType] | undefined;
  if (!config) return null;
  const label  = isAr ? config.labelAr : config.labelFr;

  if (variant === 'banner') {
    return (
      <div
        className={cn(
          'w-full flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-bold tracking-wide',
          className,
        )}
        style={{ background: config.color, color: config.textColor }}
        dir={isAr ? 'rtl' : 'ltr'}
      >
        <span aria-hidden="true">{config.icon}</span>
        <span>{label}</span>
      </div>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-full',
        'text-[10px] font-bold tracking-wide whitespace-nowrap',
        className,
      )}
      style={{ background: config.color, color: config.textColor }}
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <span aria-hidden="true" className="text-[9px]">{config.icon}</span>
      {label}
    </span>
  );
}
