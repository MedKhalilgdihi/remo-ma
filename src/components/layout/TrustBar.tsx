/**
 * TrustBar — Single clean animated trust ticker.
 * RSC — no 'use client', no Framer Motion, zero JS on client.
 *
 * Desktop: static centered row of 4 items with dot separators.
 * Mobile:  CSS-only horizontal marquee.
 *
 * Items (specified, final):
 *  🚚 Livraison 2–4 jours
 *  💳 Paiement à la livraison
 *  🔄 Retour gratuit 7 jours
 *  📱 Support WhatsApp 7j/7
 */

import { getLocale } from 'next-intl/server';
import { cn } from '@/lib/utils';

// ── Ticker items ──────────────────────────────────────────────────────────────

const ITEMS = [
  { emoji: '🚚', fr: 'Livraison 2–4 jours',       ar: 'توصيل خلال 2–4 أيام'    },
  { emoji: '💳', fr: 'Paiement à la livraison',    ar: 'الدفع عند الاستلام'      },
  { emoji: '🔄', fr: 'Retour gratuit 7 jours',     ar: 'إرجاع مجاني خلال 7 أيام' },
  { emoji: '📱', fr: 'Support WhatsApp 7j/7',      ar: 'دعم واتساب 7 أيام'       },
] as const;

// ── Dot separator ─────────────────────────────────────────────────────────────

function Dot() {
  return (
    <span
      className="hidden md:inline-block w-[3px] h-[3px] rounded-full bg-white/20 mx-1 align-middle flex-none"
      aria-hidden="true"
    />
  );
}

// ── Single ticker item ────────────────────────────────────────────────────────

function Item({ emoji, label }: { emoji: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-[6px] px-3 flex-none">
      <span className="text-[11px] leading-none" aria-hidden="true">{emoji}</span>
      <span className="text-[11px] font-medium text-white/55 whitespace-nowrap tracking-[0.01em]">
        {label}
      </span>
    </span>
  );
}

// ── TrustBar ──────────────────────────────────────────────────────────────────

export default async function TrustBar() {
  const locale = await getLocale();
  const isAr   = locale === 'ar';

  return (
    <div
      className="relative overflow-hidden"
      style={{
        background:   'linear-gradient(90deg, var(--color-surface-dark) 0%, var(--color-surface-ink) 50%, var(--color-surface-dark) 100%)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}
      role="complementary"
      aria-label={isAr ? 'ضمانات الخدمة' : 'Garanties de service'}
    >

      {/* ── Desktop — static centered row ── */}
      <div
        className="hidden md:flex items-center justify-center py-[9px] px-6"
        dir={isAr ? 'rtl' : 'ltr'}
      >
        {ITEMS.map((item, i) => (
          <span key={item.fr} className="inline-flex items-center">
            <Item emoji={item.emoji} label={isAr ? item.ar : item.fr} />
            {i < ITEMS.length - 1 && <Dot />}
          </span>
        ))}
      </div>

      {/* ── Mobile — CSS-only marquee ── */}
      <div className="md:hidden relative overflow-hidden py-[9px]">
        <div
          className={cn('flex', isAr ? 'animate-marquee-rtl' : 'animate-marquee')}
          style={{ width: 'max-content' }}
          aria-hidden="true"
        >
          {[...ITEMS, ...ITEMS, ...ITEMS].map((item, i) => (
            <span key={`${item.fr}-${i}`} className="inline-flex items-center">
              <Item emoji={item.emoji} label={isAr ? item.ar : item.fr} />
              <span className="text-white/20 text-[11px] mx-1" aria-hidden="true">·</span>
            </span>
          ))}
        </div>
      </div>

    </div>
  );
}
