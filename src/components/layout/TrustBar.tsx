'use client';

/**
 * TrustBar — Remo.ma premium animated trust signals strip.
 *
 * Dark luxury aesthetic with:
 *  - 4 trust signals with animated micro-icons
 *  - Marquee on mobile, evenly spaced on desktop
 *  - Subtle shimmer glow animation
 *  - Hover micro-interactions on each signal
 */

import { Truck, CreditCard, RefreshCw, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLocale } from 'next-intl';
import { cn } from '@/lib/utils';

const SIGNALS = [
  {
    Icon: Truck,
    fr: 'Livraison 2–4 jours',
    ar: 'توصيل خلال 2–4 أيام',
    color: '#34d399',
  },
  {
    Icon: CreditCard,
    fr: 'Paiement à la livraison',
    ar: 'الدفع عند الاستلام',
    color: '#60a5fa',
  },
  {
    Icon: RefreshCw,
    fr: 'Retour gratuit 7 jours',
    ar: 'إرجاع مجاني 7 أيام',
    color: '#f472b6',
  },
  {
    Icon: MessageCircle,
    fr: 'Support WhatsApp 7j/7',
    ar: 'دعم واتساب 7/7',
    color: '#a78bfa',
  },
] as const;

// Dot separator between signals
function Dot() {
  return (
    <span
      className="hidden md:block w-[3px] h-[3px] rounded-full bg-white/10 flex-none"
      aria-hidden="true"
    />
  );
}

// Single trust signal pill
function Signal({
  Icon,
  label,
  color,
  index,
}: {
  Icon: React.ElementType;
  label: string;
  color: string;
  index: number;
}) {
  return (
    <motion.div
      className="inline-flex items-center gap-[7px] px-3 py-1 rounded-full cursor-default flex-none"
      whileHover={{
        backgroundColor: 'rgba(255,255,255,0.06)',
        scale: 1.02,
        transition: { duration: 0.18 },
      }}
    >
      <motion.div
        animate={{
          scale: [1, 1.18, 1],
          opacity: [0.8, 1, 0.8],
        }}
        transition={{
          duration: 2.4,
          repeat: Infinity,
          delay: index * 0.6,
          ease: 'easeInOut',
        }}
      >
        <Icon
          size={11}
          strokeWidth={2.5}
          style={{ color }}
          aria-hidden="true"
        />
      </motion.div>
      <span className="text-[11px] font-medium text-white/55 whitespace-nowrap tracking-[0.01em]">
        {label}
      </span>
    </motion.div>
  );
}

export default function TrustBar() {
  const locale = useLocale();
  const isAr   = locale === 'ar';

  return (
    <div
      className="relative overflow-hidden"
      style={{
        background: 'linear-gradient(90deg, #080c12 0%, #0d1420 50%, #080c12 100%)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}
      role="complementary"
      aria-label={isAr ? 'ضمانات الخدمة' : 'Garanties de service'}
    >
      {/* Shimmer glow overlay */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.015) 50%, transparent 100%)',
        }}
        animate={{ x: ['-100%', '100%'] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'linear', repeatDelay: 2 }}
        aria-hidden="true"
      />

      {/* Desktop layout — evenly spaced */}
      <div className="hidden md:flex items-center justify-center gap-0 py-[9px] px-6">
        {SIGNALS.map((s, i) => (
          <span key={s.fr} className="flex items-center">
            <Signal
              Icon={s.Icon}
              label={isAr ? s.ar : s.fr}
              color={s.color}
              index={i}
            />
            {i < SIGNALS.length - 1 && <Dot />}
          </span>
        ))}
      </div>

      {/* Mobile layout — marquee scroll */}
      <div className="md:hidden relative overflow-hidden py-[9px]">
        <motion.div
          className={cn(
            'flex gap-1',
            isAr ? 'flex-row-reverse' : 'flex-row',
          )}
          animate={{ x: isAr ? ['0%', '50%'] : ['0%', '-50%'] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
          style={{ width: 'max-content' }}
        >
          {/* Duplicate signals for seamless loop */}
          {[...SIGNALS, ...SIGNALS].map((s, i) => (
            <Signal
              key={`${s.fr}-${i}`}
              Icon={s.Icon}
              label={isAr ? s.ar : s.fr}
              color={s.color}
              index={i % SIGNALS.length}
            />
          ))}
        </motion.div>
      </div>
    </div>
  );
}
