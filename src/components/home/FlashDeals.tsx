'use client';

/**
 * FlashDeals — Horizontal flash-deals rail with bold header + countdown.
 * marjanemall-inspired: strong dark header bar, countdown, horizontal scroll, CTA.
 */

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Zap, ArrowRight } from 'lucide-react';
import { useLocale } from 'next-intl';
import { cn } from '@/lib/utils';
import ProductRail from './ProductRail';
import type { Product } from '@/types';

interface FlashDealsProps {
  products:   Product[];
  endsAt?:    number;
  className?: string;
}

interface TimeLeft { d: number; h: number; m: number; s: number; expired: boolean; }

function getTimeLeft(ts: number): TimeLeft {
  const diff = ts - Date.now();
  if (diff <= 0) return { d: 0, h: 0, m: 0, s: 0, expired: true };
  const totalSec = Math.floor(diff / 1000);
  return {
    d: Math.floor(totalSec / 86400),
    h: Math.floor((totalSec % 86400) / 3600),
    m: Math.floor((totalSec % 3600) / 60),
    s: totalSec % 60,
    expired: false,
  };
}

function pad(n: number) { return String(n).padStart(2, '0'); }

function getTodayMidnight(): number {
  const d = new Date();
  d.setHours(23, 59, 59, 0);
  return d.getTime();
}

function CountdownBlock({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col items-center min-w-[34px]">
      <div className="text-[17px] sm:text-[20px] font-black tabular-nums leading-none">
        {pad(value)}
      </div>
      <div className="text-[8px] sm:text-[9px] font-semibold uppercase tracking-[0.08em] opacity-70 mt-0.5">
        {label}
      </div>
    </div>
  );
}

function Countdown({ endsAt, isRTL }: { endsAt: number; isRTL: boolean }) {
  const [time, setTime] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const t = getTimeLeft(endsAt);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTime(t);
    if (t.expired) return;
    const id = setInterval(() => {
      const next = getTimeLeft(endsAt);
      setTime(next);
      if (next.expired) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
  }, [endsAt]);

  if (!time || time.expired) return null;

  const units = isRTL
    ? [{ v: time.d, l: 'ي' }, { v: time.h, l: 'س' }, { v: time.m, l: 'د' }, { v: time.s, l: 'ث' }]
    : [{ v: time.d, l: 'J' }, { v: time.h, l: 'H' }, { v: time.m, l: 'Min' }, { v: time.s, l: 'Sec' }];

  return (
    <div className={cn('flex items-center gap-1', isRTL && 'flex-row-reverse')}>
      {units.map(({ v, l }, i) => (
        <div key={i} className={cn('flex items-center gap-1', isRTL && 'flex-row-reverse')}>
          {i > 0 && <span className="text-[13px] font-light opacity-60 -mt-3">:</span>}
          <CountdownBlock value={v} label={l} />
        </div>
      ))}
    </div>
  );
}

export default function FlashDeals({ products, endsAt, className }: FlashDealsProps) {
  const locale   = useLocale();
  const isRTL    = locale === 'ar';
  const target   = useMemo(() => endsAt ?? getTodayMidnight(), [endsAt]);
  const [expired, setExpired] = useState(() => getTimeLeft(target).expired);

  useEffect(() => {
    if (expired) return;
    const id = setInterval(() => {
      if (getTimeLeft(target).expired) { setExpired(true); clearInterval(id); }
    }, 5000);
    return () => clearInterval(id);
  }, [expired, target]);

  if (products.length === 0 || expired) return null;

  return (
    <section
      className={cn('section-remo bg-white cv-auto', className)}
      aria-label={isRTL ? 'عروض اليوم' : 'Offres du jour'}
    >
      {/* Bold section header bar */}
      <div className="container-remo">
        <div
          className={cn(
            'flex items-center justify-between',
            'px-4 sm:px-6 py-3 sm:py-4 rounded-[12px]',
            isRTL && 'flex-row-reverse',
          )}
          style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)' }}
        >
          <div className={cn('flex items-center gap-2.5', isRTL && 'flex-row-reverse')}>
            <Zap size={18} className="text-[#FFD700] fill-[#FFD700] flex-none" />
            <span className="text-[15px] sm:text-[18px] font-black text-white tracking-tight">
              {isRTL ? 'عروض اليوم' : 'Offres du jour'}
            </span>
            <span
              className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold text-[#1a1a2e]"
              style={{ background: '#FFD700' }}
            >
              {isRTL ? 'محدود' : 'LIMITE'}
            </span>
          </div>

          <div className={cn('flex items-center gap-4', isRTL && 'flex-row-reverse')}>
            {!expired && (
              <div className="text-white">
                <Countdown endsAt={target} isRTL={isRTL} />
              </div>
            )}
            <Link
              href={`/${locale}/offres`}
              className={cn(
                'hidden sm:inline-flex items-center gap-1',
                'text-[11px] font-semibold uppercase tracking-[0.06em]',
                'text-white/60 hover:text-white transition-colors duration-200',
                isRTL && 'flex-row-reverse',
              )}
            >
              {isRTL ? 'عرض الكل' : 'Voir tout'}
              <ArrowRight size={10} strokeWidth={2.5} className={cn(isRTL && 'rotate-180')} />
            </Link>
          </div>
        </div>
      </div>

      {/* Product horizontal scroll */}
      <div style={{ paddingTop: '20px' }}>
        <ProductRail products={products} alwaysShowDiscount />
      </div>

      {/* CTA button */}
      <div className="container-remo" style={{ paddingTop: '20px', paddingBottom: '40px' }}>
        <div className="flex justify-center">
          <Link
            href={`/${locale}/offres`}
            className={cn(
              'inline-flex items-center gap-2 px-7 py-2.5 rounded-full',
              'text-[12px] font-bold uppercase tracking-[0.08em]',
              'border-2 border-[var(--color-text-primary)] text-[var(--color-text-primary)]',
              'hover:bg-[var(--color-text-primary)] hover:text-white',
              'transition-all duration-200',
              isRTL && 'flex-row-reverse',
            )}
          >
            {isRTL ? 'عرض جميع العروض' : 'Voir toutes les offres'}
            <ArrowRight size={13} strokeWidth={2.5} className={cn(isRTL && 'rotate-180')} />
          </Link>
        </div>
      </div>
    </section>
  );
}
