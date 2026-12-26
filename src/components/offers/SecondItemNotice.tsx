/**
 * SecondItemNotice — the "2nd item" offer, on the product page and in the cart.
 * Rule and wording: lib/offers/second-item.ts. Renders nothing without an offer.
 */

import Link from '@/components/ui/ShopLink';
import { Tag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SECOND_ITEM_OFFER, secondItemNudge, secondItemPitch } from '@/lib/offers/second-item';

const BOX = 'flex items-start gap-2.5 rounded-[var(--radius-md)] bg-[var(--color-brand-soft)] px-3.5 py-3 text-[var(--color-brand-ink)]';

export function SecondItemPitch({ price, isRTL, className }: { price: number; isRTL: boolean; className?: string }) {
  if (SECOND_ITEM_OFFER.percent <= 0) return null;
  const { title, detail } = secondItemPitch(price, isRTL);
  return (
    <div className={cn(BOX, className)}>
      <Tag size={16} strokeWidth={2} className="mt-0.5 flex-none text-[var(--color-primary)]" aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-[14px] font-bold">{title}</p>
        <p className="mt-0.5 text-[12.5px] leading-relaxed">{detail}</p>
      </div>
    </div>
  );
}

export function SecondItemNudge({ locale, isRTL, className }: { locale: string; isRTL: boolean; className?: string }) {
  if (SECOND_ITEM_OFFER.percent <= 0) return null;
  return (
    <div className={cn(BOX, className)}>
      <Tag size={16} strokeWidth={2} className="mt-0.5 flex-none text-[var(--color-primary)]" aria-hidden="true" />
      <p className="min-w-0 text-[13px] leading-relaxed">
        <span className="font-semibold">{secondItemNudge(isRTL)}</span>{' '}
        <Link href={`/${locale}/category/protection`} className="whitespace-nowrap font-bold text-[var(--color-primary)] underline underline-offset-2">
          {isRTL ? 'اختر قطعة' : 'Choisir'}
        </Link>
      </p>
    </div>
  );
}
