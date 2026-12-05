/**
 * TrustPillars — 4 trust signals below the hero.
 *
 * RSC: zero client JS — CSS animation only (stagger via animation-delay).
 * Framer-motion removed → ~30KB saved from above-fold hydration bundle.
 * Animation: fade-up on scroll using @keyframes trustReveal (globals.css).
 */

import { Truck, Banknote, RotateCcw, Headphones } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';
import { getLocale } from 'next-intl/server';
import { SectionShell } from '@/components/ui/commerce';

// ─── Data ─────────────────────────────────────────────────────────────────────

interface Pillar {
  Icon:    LucideIcon;
  titleFr: string;
  titleAr: string;
  descFr:  string;
  descAr:  string;
}

const PILLARS: Pillar[] = [
  {
    Icon:    Truck,
    titleFr: 'Livraison 2–4 jours',
    titleAr: 'توصيل في 2–4 أيام',
    descFr:  'Partout au Maroc, livré rapidement à votre porte.',
    descAr:  'في جميع أنحاء المغرب، يصل إلى بابك بسرعة.',
  },
  {
    Icon:    Banknote,
    titleFr: 'Paiement à la livraison',
    titleAr: 'الدفع عند الاستلام',
    descFr:  'Payez en espèces à la réception, sans risque.',
    descAr:  'ادفع نقداً عند استلام طلبك بأمان تام.',
  },
  {
    Icon:    RotateCcw,
    titleFr: 'Retour gratuit 7 jours',
    titleAr: 'إرجاع مجاني خلال 7 أيام',
    descFr:  'Retournez votre commande sans frais, sans questions.',
    descAr:  'أعد طلبك مجاناً وبدون أي تعقيد.',
  },
  {
    Icon:    Headphones,
    titleFr: 'Support client 6j/7',
    titleAr: 'دعم العملاء 6 أيام/7',
    descFr:  'Notre équipe répond rapidement à chaque question.',
    descAr:  'فريقنا يجيب على استفساراتك بسرعة.',
  },
];

// ─── Component ────────────────────────────────────────────────────────────────

export default async function TrustPillars() {
  const locale = await getLocale();
  const isRTL  = locale === 'ar';

  return (
    <SectionShell
      tier="base"
      bg="white"
      dir={isRTL ? 'rtl' : 'ltr'}
      label={isRTL ? 'لماذا تختار Remo.ma' : 'Pourquoi choisir Remo.ma'}
      className="relative"
    >
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-px"
        style={{
          background:
            'linear-gradient(90deg,transparent 0%,rgba(0,0,0,0.07) 20%,rgba(0,0,0,0.07) 80%,transparent 100%)',
        }}
      />

      <ul
        role="list"
        className={cn(
          'grid grid-cols-2 gap-3 sm:gap-4',
          'lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[var(--color-surface-border)]',
        )}
      >
        {PILLARS.map((pillar, i) => (
          <PillarCard key={pillar.titleFr} pillar={pillar} isRTL={isRTL} index={i} />
        ))}
      </ul>
    </SectionShell>
  );
}

// ─── Pillar Card ──────────────────────────────────────────────────────────────

function PillarCard({ pillar, isRTL, index }: { pillar: Pillar; isRTL: boolean; index: number }) {
  const { Icon } = pillar;

  return (
    <li
      className={cn(
        'group relative list-none',
        'flex flex-col p-5 sm:p-6',
        'rounded-[var(--radius-lg)] border border-[var(--color-surface-border)] bg-white',
        'transition-colors duration-300',
        'lg:rounded-none lg:border-0',
        'lg:px-10 xl:px-14 lg:py-11',
        'lg:hover:bg-[var(--color-surface-warm)]',
        // CSS reveal animation — staggered via inline delay
        // motion-safe: prefix ensures items are visible when Reduce Motion is on
        'motion-safe:opacity-0 motion-safe:animate-[trustReveal_0.55s_cubic-bezier(0.21,0.47,0.32,0.98)_forwards]',
      )}
      style={{ animationDelay: `${index * 90}ms` }}
    >
      <div className="mb-4 flex-shrink-0">
        <Icon size={24} strokeWidth={1.5} className="text-[var(--color-text-primary)]" aria-hidden="true" />
      </div>
      <h3 className="text-[14px] sm:text-[15px] font-bold text-[var(--color-text-primary)] leading-snug mb-2">
        {isRTL ? pillar.titleAr : pillar.titleFr}
      </h3>
      <p className="text-[12px] sm:text-[12.5px] text-[var(--color-text-muted)] leading-[1.65]">
        {isRTL ? pillar.descAr : pillar.descFr}
      </p>
    </li>
  );
}
