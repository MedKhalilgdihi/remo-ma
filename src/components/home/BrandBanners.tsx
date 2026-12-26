/**
 * BrandBanners — two large photo banners for phone sub-categories
 * (e.g. "Pochettes Xiaomi", "Pochettes Honor").
 *
 * RSC. Real data only: real product photos, real product count, the
 * category's own description. The hero slides show the two biggest
 * sub-categories; these banners start at `offset` to show the next ones.
 */

import Image from 'next/image';
import Link from '@/components/ui/ShopLink';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SectionShell } from '@/components/ui/commerce';
import {
  phoneCategoryLabel,
  withProducts,
  modelsFr,
  productsAr,
} from '@/lib/catalog/phone-brands';
import { DELIVERY_DAYS_TYPICAL } from '@/lib/geo/facts';
import type { Category, Product } from '@/types';

interface BrandBannersProps {
  locale:         string;
  subcategories:  Category[];
  productsBySlug: Record<string, Product[]>;
  offset?:        number;
}

const TONES = [
  { box: 'bg-[var(--color-brand-soft)]', chip: 'bg-white text-[var(--color-primary)]' },
  { box: 'bg-[var(--color-surface-sand)]', chip: 'bg-white text-[var(--color-text-primary)]' },
] as const;

export default function BrandBanners({
  locale,
  subcategories,
  productsBySlug,
  offset = 0,
}: BrandBannersProps) {
  const isAr = locale === 'ar';
  const t    = DELIVERY_DAYS_TYPICAL;

  const picks = withProducts(subcategories)
    .slice(offset)
    .filter(cat => (productsBySlug[cat.slug] ?? []).length > 0)
    .slice(0, 2);
  if (picks.length < 2) return null;

  return (
    <SectionShell tier="sm" bg="white" dir={isAr ? 'rtl' : 'ltr'} label={isAr ? 'مجموعات مختارة' : 'Collections à découvrir'}>
      <div className="grid gap-4 md:grid-cols-2 md:gap-5">
        {picks.map((cat, i) => {
          const label    = phoneCategoryLabel(cat, locale);
          const count    = cat.productCount ?? 0;
          const tone     = TONES[i % TONES.length];
          const photos   = (productsBySlug[cat.slug] ?? []).filter(p => !!p.images[0]?.url).slice(0, 3);
          const sub      = isAr
            ? `توصيل لكل المدن خلال ${t.min} إلى ${t.max} أيام، والدفع عند الاستلام.`
            : `Livraison partout au Maroc en ${t.min} à ${t.max} jours, paiement à la livraison.`;

          return (
            <Link
              key={cat.id}
              href={`/${locale}/category/${cat.slug}`}
              className={cn(
                // Side by side when the banner is wide (one column on sm, two
                // columns from xl); stacked in the narrow two-column range (md–lg)
                'group relative flex min-h-[240px] flex-col justify-between gap-6 overflow-hidden rounded-[24px] p-6 sm:flex-row sm:items-center sm:p-8 md:flex-col md:items-start xl:flex-row xl:items-center',
                tone.box,
              )}
            >
              <div className="min-w-0 max-w-[300px]">
                <span className={cn('inline-flex rounded-full px-3 py-1 text-[12px] font-semibold', tone.chip)}>
                  {isAr ? productsAr(count) : modelsFr(count)}
                </span>
                <h3 className="mt-3 text-[26px] font-extrabold leading-tight tracking-[-0.02em] text-[var(--color-text-primary)]">
                  {label.title}
                </h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-[var(--color-text-secondary)]">{sub}</p>
                <span className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-[var(--color-cta)] px-4 text-[14px] font-semibold text-white transition-colors group-hover:bg-[var(--color-cta-hover)]">
                  {isAr ? 'تصفح المجموعة' : 'Voir la collection'}
                  <ArrowRight size={15} className={cn(isAr && 'rotate-180')} aria-hidden="true" />
                </span>
              </div>

              <div className="flex flex-none items-end gap-3" aria-hidden="true">
                {photos.map((p, idx) => (
                  <span
                    key={p.id}
                    className={cn(
                      'photo-tile relative block overflow-hidden rounded-[18px] bg-white shadow-[0_8px_24px_rgba(0,0,0,0.10)] transition-transform duration-500',
                      idx === 0
                        ? 'h-[150px] w-[120px] group-hover:-translate-y-1.5'
                        : 'hidden h-[112px] w-[90px] sm:block group-hover:-translate-y-1',
                    )}
                  >
                    <Image
                      src={p.images[0].url}
                      alt=""
                      fill
                      sizes="120px"
                      className="object-contain p-2.5 mix-blend-multiply"
                    />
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
