'use client';

/** BrandBannerPair — the drawing of BrandBanners. No hooks. */

import Link from '@/components/ui/ShopLink';
import TileImage from '@/components/ui/TileImage';
import { SpriteIcon } from '@/components/ui/IconSprite';
import { SectionShell } from '@/components/ui/commerce';
import { DELIVERY_DAYS_TYPICAL } from '@/lib/geo/facts';
import { cn } from '@/lib/utils';

export interface BrandBanner {
  slug:   string;
  /** "Pochettes Xiaomi" */
  title:  string;
  /** "129 modèles" */
  count:  string;
  /** Product photos, 3 at most */
  photos: string[];
}

const TONES = [
  { box: 'bg-[var(--color-brand-soft)]', chip: 'bg-white text-[var(--color-primary)]' },
  { box: 'bg-[var(--color-surface-sand)]', chip: 'bg-white text-[var(--color-text-primary)]' },
] as const;

export default function BrandBannerPair({ locale, banners }: { locale: string; banners: BrandBanner[] }) {
  const isAr = locale === 'ar';
  const t    = DELIVERY_DAYS_TYPICAL;
  const sub  = isAr
    ? `توصيل لكل المدن خلال ${t.min} إلى ${t.max} أيام، والدفع عند الاستلام.`
    : `Livraison partout au Maroc en ${t.min} à ${t.max} jours, paiement à la livraison.`;

  return (
    <SectionShell tier="sm" bg="white" dir={isAr ? 'rtl' : 'ltr'} label={isAr ? 'مجموعات مختارة' : 'Collections à découvrir'}>
      <div className="grid gap-4 md:grid-cols-2 md:gap-5">
        {banners.map(({ slug, title, count, photos }, i) => {
          const tone = TONES[i % TONES.length];
          return (
            <Link
              key={slug}
              href={`/${locale}/category/${slug}`}
              className={cn(
                // Side by side when the banner is wide (one column on sm, two
                // columns from xl); stacked in the narrow two-column range (md–lg)
                'group relative flex min-h-[240px] flex-col justify-between gap-6 overflow-hidden rounded-[24px] p-6 sm:flex-row sm:items-center sm:p-8 md:flex-col md:items-start xl:flex-row xl:items-center',
                tone.box,
              )}
            >
              <div className="min-w-0 max-w-[300px]">
                <span className={cn('inline-flex rounded-full px-3 py-1 text-[12px] font-semibold', tone.chip)}>
                  {count}
                </span>
                <h3 className="mt-3 text-[26px] font-extrabold leading-tight tracking-[-0.02em] text-[var(--color-text-primary)]">
                  {title}
                </h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-[var(--color-text-secondary)]">{sub}</p>
                <span className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-[var(--color-cta)] px-4 text-[14px] font-semibold text-white transition-colors group-hover:bg-[var(--color-cta-hover)]">
                  {isAr ? 'تصفح المجموعة' : 'Voir la collection'}
                  <SpriteIcon name="arrow" size={15} className={isAr ? 'rotate-180' : undefined} />
                </span>
              </div>

              <div className="flex flex-none items-end gap-3" aria-hidden="true">
                {photos.map(src => (
                  <span key={src} className="shot">
                    <TileImage src={src} alt="" sizes="120px" maxWidth={384} />
                  </span>
                ))}
              </div>
            </Link>
          );
        })}
      </div>
    </SectionShell>
  );
}
