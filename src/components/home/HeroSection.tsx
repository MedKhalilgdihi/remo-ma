'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { Search, ArrowRight, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import AnimatedCounter from '@/components/ui/AnimatedCounter';

// ─── Animation config ────────────────────────────────────────────────────────
// Typed as mutable tuple — framer-motion's `ease` prop rejects `readonly` arrays
const EASING: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98];

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.04 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASING } },
};

// ─── Static data ─────────────────────────────────────────────────────────────

const QUICK_CATS = [
  { fr: 'Smartphones',  ar: 'الهواتف',        slug: 'smartphones',  emoji: '📱' },
  { fr: 'Coques',       ar: 'الأغطية',        slug: 'coques',       emoji: '🛡️' },
  { fr: 'Chargeurs',    ar: 'الشواحن',        slug: 'chargeurs',    emoji: '⚡' },
  { fr: 'Écouteurs',    ar: 'السماعات',       slug: 'audio',        emoji: '🎧' },
  { fr: 'Gaming',       ar: 'الألعاب',        slug: 'gaming',       emoji: '🎮' },
] as const;

const STATS: { to: number; suffix: string; fr: string; ar: string; static?: string }[] = [
  { to: 0, suffix: '', fr: 'Livraison',     ar: 'التوصيل',         static: '2–4j'  },
  { to: 0, suffix: '', fr: 'Paiement',      ar: 'طريقة الدفع',     static: 'COD'   },
  { to: 0, suffix: '', fr: 'Retour garanti',ar: 'ضمان الإرجاع',    static: '7j'    },
  { to: 0, suffix: '', fr: 'Couverture',    ar: 'التغطية',          static: '🇲🇦'  },
];

const SHOWCASE_CARDS = [
  {
    nameFr: 'Samsung Galaxy S25',    nameAr: 'سامسونج Galaxy S25',
    price: '7 990 DH',               original: '8 999 DH', discount: '−11%',
    emoji: '📱',                      bg: 'linear-gradient(135deg,#0c1a2e,#162840)',
    rating: 4.9, reviews: 248,
  },
  {
    nameFr: 'Coque MagSafe iPhone 16', nameAr: 'غطاء ماجسيف آيفون 16',
    price: '249 DH',                   original: '349 DH',  discount: '−29%',
    emoji: '🛡️',                        bg: 'linear-gradient(135deg,#1a0c2e,#2c1650)',
    rating: 4.8, reviews: 186,
  },
  {
    nameFr: 'Écouteurs Sony WH-1000', nameAr: 'سماعات سوني WH-1000',
    price: '1 790 DH',                original: '2 199 DH', discount: '−19%',
    emoji: '🎧',                       bg: 'linear-gradient(135deg,#0c1e1a,#122e28)',
    rating: 4.7, reviews: 312,
  },
] as const;

const PLACEHOLDERS_FR = [
  'Chercher une coque iPhone 16…',
  'Trouver un chargeur Samsung…',
  'Chercher des écouteurs Bluetooth…',
  'Trouver un verre trempé…',
  'Chercher un smartphone Xiaomi…',
];
const PLACEHOLDERS_AR = [
  'ابحث عن غطاء آيفون 16…',
  'ابحث عن شاحن سامسونج…',
  'ابحث عن سماعات بلوتوث…',
  'ابحث عن زجاج مقوّى…',
  'ابحث عن هاتف شاومي…',
];

// ─── Component ───────────────────────────────────────────────────────────────

export default function HeroSection() {
  const locale  = useLocale();
  const isRTL   = locale === 'ar';
  const router  = useRouter();

  const [query,  setQuery]  = useState('');
  const [phIdx,  setPhIdx]  = useState(0);

  const placeholders = isRTL ? PLACEHOLDERS_AR : PLACEHOLDERS_FR;
  useEffect(() => {
    const id = setInterval(() => setPhIdx(i => (i + 1) % placeholders.length), 3500);
    return () => clearInterval(id);
  }, [placeholders.length]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (q) router.push(`/${locale}/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <section
      dir={isRTL ? 'rtl' : 'ltr'}
      aria-label={isRTL ? 'القسم الرئيسي' : 'Section principale'}
      className="relative flex items-center overflow-hidden bg-[var(--color-surface-ink)]"
      style={{ minHeight: 'clamp(680px, 100svh, 1000px)' }}
    >

      {/* ════════════════════════════════
          BACKGROUND — CSS keyframe orbs (zero JS, GPU-composited)
      ════════════════════════════════ */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none select-none"
        aria-hidden="true"
      >
        {/* Orb 1 — CSS animation, no JS timer */}
        <div
          className="absolute rounded-full hero-orb-1"
          style={{
            left: '-18%', top: '5%',
            width: '60vmax', height: '60vmax',
            background: 'radial-gradient(circle,rgba(29,53,87,.50) 0%,transparent 68%)',
          }}
        />
        {/* Orb 2 */}
        <div
          className="absolute rounded-full hero-orb-2"
          style={{
            right: '-12%', top: '-8%',
            width: '50vmax', height: '50vmax',
            background: 'radial-gradient(circle,rgba(230,57,70,.08) 0%,transparent 65%)',
          }}
        />
        {/* Orb 3 */}
        <div
          className="absolute rounded-full hero-orb-3"
          style={{
            right: '15%', bottom: '-12%',
            width: '44vmax', height: '44vmax',
            background: 'radial-gradient(circle,rgba(69,123,157,.14) 0%,transparent 65%)',
          }}
        />
        {/* Dot grid */}
        <div
          className="absolute inset-0 opacity-[0.022]"
          style={{
            backgroundImage:  'radial-gradient(circle,rgba(255,255,255,.9) 1px,transparent 1px)',
            backgroundSize: '30px 30px',
          }}
        />
      </div>

      {/* ════════════════════════════════
          CONTENT
      ════════════════════════════════ */}
      <div
        className="relative z-10 w-full container-remo"
        style={{ paddingTop: 'clamp(80px, 10vh, 140px)', paddingBottom: 'clamp(72px, 9vh, 120px)' }}
      >
        <div className={cn(
          'grid gap-16 xl:gap-24 items-center',
          'lg:grid-cols-[1fr_460px] xl:grid-cols-[1fr_500px]',
        )}>

          {/* ── Left column ── */}
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="max-w-[600px]"
          >

            {/* Trust badge */}
            <motion.div variants={fadeUp} className="mb-7">
              <span className={cn(
                'inline-flex items-center gap-2.5 px-4 py-[7px]',
                'rounded-full border border-white/[0.11] bg-white/[0.05]',
                'text-[12.5px] font-medium text-white/60 tracking-[0.15px]',
              )}>
                <span className="w-[7px] h-[7px] rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,.8)] flex-shrink-0" />
                {isRTL
                  ? '🇲🇦 توصيل سريع في جميع أنحاء المغرب'
                  : '🇲🇦 Livraison rapide partout au Maroc'
                }
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              id="hero-headline"
              data-speakable="true"
              variants={fadeUp}
              className="font-black leading-[1.02] tracking-[-0.036em] text-white mb-6"
              style={{ fontSize: 'clamp(2.5rem, 6.5vw, 4.2rem)' }}
            >
              {isRTL ? (
                <>
                  كل ما يحتاجه هاتفك،
                  <br />
                  <span className="text-white/65">سامسونج، آبل، شاومي —</span>
                  <br />
                  <span className="text-[var(--color-primary)]">الدفع عند الاستلام.</span>
                </>
              ) : (
                <>
                  Coques, chargeurs,
                  <br />
                  <span className="text-white/65">écouteurs, smartphones —</span>
                  <br />
                  <span className="text-[var(--color-primary)]">paiement à la livraison.</span>
                </>
              )}
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              variants={fadeUp}
              className="text-[16px] md:text-[17.5px] text-white/42 leading-[1.75] mb-10 max-w-[490px]"
            >
              {isRTL
                ? 'Samsung · Apple · Xiaomi · Huawei — توصيل 2 إلى 4 أيام في جميع أنحاء المغرب.'
                : 'Samsung · Apple · Xiaomi · Huawei — livrés en 2–4 jours partout au Maroc.'
              }
            </motion.p>

            {/* Search bar */}
            <motion.form variants={fadeUp} onSubmit={handleSearch} className="mb-5">
              <div className={cn(
                'relative flex items-center h-[54px] gap-2 pl-4 pr-2',
                'bg-white/[0.07] border border-white/[0.11]',
                'rounded-[var(--radius-lg)]',
                'transition-all duration-200',
                'focus-within:bg-white/[0.105] focus-within:border-white/[0.23]',
                'focus-within:shadow-[0_0_0_3px_rgba(230,57,70,0.12)]',
              )}>
                <Search
                  size={17}
                  className="flex-shrink-0 text-white/32 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder={placeholders[phIdx]}
                  aria-label={isRTL ? 'بحث عن المنتجات' : 'Rechercher des produits'}
                  className={cn(
                    'flex-1 min-w-0 bg-transparent',
                    'text-white text-[14.5px] placeholder:text-white/28',
                    'outline-none border-none',
                  )}
                />
                <button
                  type="submit"
                  className={cn(
                    'flex-shrink-0 h-[40px] px-5',
                    'bg-[var(--color-primary)] text-white',
                    'text-[13px] font-bold rounded-[var(--radius-md)]',
                    'hover:bg-[var(--color-primary-dark)] active:scale-[0.97]',
                    'transition-all duration-150',
                    'cursor-pointer',
                  )}
                >
                  {isRTL ? 'بحث' : 'Chercher'}
                </button>
              </div>
            </motion.form>

            {/* Category quick-links */}
            <motion.nav
              variants={fadeUp}
              aria-label={isRTL ? 'فئات سريعة' : 'Catégories rapides'}
              className="flex flex-wrap items-center gap-2 mb-11"
            >
              <span className="text-[11.5px] text-white/24 font-medium shrink-0 select-none">
                {isRTL ? 'الأكثر بحثاً:' : 'Tendances :'}
              </span>
              {QUICK_CATS.map(cat => (
                <Link
                  key={cat.slug}
                  href={`/${locale}/category/${cat.slug}`}
                  className={cn(
                    'inline-flex items-center gap-[7px] px-[13px] py-[7px]',
                    'rounded-full text-[12px] font-medium text-white/52',
                    'border border-white/[0.09]',
                    'hover:border-white/[0.24] hover:text-white/86 hover:bg-white/[0.05]',
                    'transition-all duration-200',
                  )}
                >
                  <span className="text-[13px]">{cat.emoji}</span>
                  {isRTL ? cat.ar : cat.fr}
                </Link>
              ))}
            </motion.nav>

            {/* CTAs */}
            <motion.div variants={fadeUp} className="flex items-center gap-3 flex-wrap mb-12">
              <Link href={`/${locale}/deals`}>
                <span
                  className={cn(
                    'inline-flex items-center gap-2',
                    'h-12 px-7 rounded-[var(--radius-md)] cursor-pointer select-none',
                    'bg-[var(--color-primary)] text-white text-[14px] font-bold',
                    'shadow-[0_4px_22px_rgba(230,57,70,0.35)]',
                    'hover:bg-[var(--color-primary-dark)] active:scale-[0.97]',
                    'transition-all duration-150',
                  )}
                >
                  {isRTL ? 'اكتشف المتجر' : 'Découvrir'}
                  <ArrowRight size={15} className={cn(isRTL && 'rotate-180')} />
                </span>
              </Link>
              <Link href={`/${locale}/deals`}>
                <span
                  className={cn(
                    'inline-flex items-center gap-2',
                    'h-12 px-7 rounded-[var(--radius-md)] cursor-pointer select-none',
                    'border border-white/[0.14] text-white/62 text-[14px] font-semibold',
                    'hover:border-white/[0.28] hover:text-white/88 hover:bg-white/[0.04]',
                    'transition-all duration-200',
                  )}
                >
                  {isRTL ? 'عروض اليوم' : 'Voir les offres'}
                </span>
              </Link>
            </motion.div>

            {/* Stats strip */}
            <motion.div variants={fadeUp} className="pt-8 border-t border-white/[0.065]">
              <div className="grid grid-cols-4 gap-2 sm:flex sm:gap-8">
                {STATS.map(s => (
                  <div key={s.fr} className="min-w-0">
                    <p className="text-[19px] sm:text-[var(--text-section-lg)] font-black text-white tracking-tight tabular-nums">
                      {s.static ? s.static : (
                        <AnimatedCounter
                          to={s.to}
                          suffix={s.suffix}
                          duration={1800}
                          format={s.to >= 1000}
                        />
                      )}
                    </p>
                    <p className="text-[10.5px] text-white/28 mt-0.5 leading-tight truncate">
                      {isRTL ? s.ar : s.fr}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>

          {/* ── Right column — floating showcase cards (desktop only, no TiltCard on mobile) ── */}
          <div
            className="hidden lg:block relative h-[560px] xl:h-[620px]"
            aria-hidden="true"
          >
            <ShowcaseCards isRTL={isRTL} />
          </div>

        </div>
      </div>

      {/* Scroll indicator */}
      <div
        className="absolute bottom-7 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none select-none animate-fade-in-delayed"
        aria-hidden="true"
      >
        <span className="text-[9px] text-white/20 tracking-[2.5px] uppercase font-medium">
          {isRTL ? 'تمرير' : 'Défiler'}
        </span>
        <span
          className="block w-px h-7 origin-top hero-scroll-line"
          style={{ background: 'linear-gradient(to bottom,rgba(255,255,255,.22),transparent)' }}
        />
      </div>
    </section>
  );
}

// ─── Showcase Cards — desktop only ───────────────────────────────────────────

type ShowcaseCard = (typeof SHOWCASE_CARDS)[number];

const ROTATIONS = [-4, 3, -1.5] as const;
const POSITIONS: Array<{ top: string; left: string }> = [
  { top: '0px',    left: '60px'  },
  { top: '140px',  left: '0px'   },
  { top: '280px',  left: '80px'  },
];

function ShowcaseCards({ isRTL }: { isRTL: boolean }) {
  return (
    <>
      {SHOWCASE_CARDS.map((card, i) => (
        <ShowcaseCard key={card.nameFr} card={card} index={i} isRTL={isRTL} />
      ))}
    </>
  );
}

function ShowcaseCard({
  card,
  index,
  isRTL,
}: {
  card: ShowcaseCard;
  index: number;
  isRTL: boolean;
}) {
  return (
    <motion.div
      className="absolute w-[268px] xl:w-[290px]"
      style={{
        ...POSITIONS[index],
        zIndex: SHOWCASE_CARDS.length - index,
      }}
      initial={{ opacity: 0, y: 40, rotate: ROTATIONS[index] }}
      animate={{ opacity: 1, y: 0,  rotate: ROTATIONS[index] }}
      transition={{ delay: 0.45 + index * 0.16, duration: 0.65, ease: EASING }}
      whileHover={{
        y: -8,
        rotate: 0,
        zIndex: 20,
        transition: { duration: 0.25, ease: 'easeOut' },
      }}
    >
      <div
        className="rounded-[var(--radius-lg)] overflow-hidden"
        style={{
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.09)',
          boxShadow: '0 20px 56px rgba(0,0,0,.40), inset 0 1px 0 rgba(255,255,255,.06)',
        }}
      >
        {/* Image area */}
        <div
          className="relative h-[148px] xl:h-[164px] flex items-center justify-center overflow-hidden"
          style={{ background: card.bg }}
        >
          <span
            className="text-[54px]"
            style={{ filter: 'drop-shadow(0 6px 16px rgba(0,0,0,.4))' }}
          >
            {card.emoji}
          </span>
          <span className={cn(
            'absolute top-3 text-[11px] font-bold px-2 py-[3px] rounded-[7px]',
            'bg-[var(--color-primary)] text-white',
            isRTL ? 'left-3' : 'right-3',
          )}>
            {card.discount}
          </span>
        </div>

        {/* Info */}
        <div className="p-4">
          <p className="text-white/88 text-[13.5px] font-semibold leading-tight mb-1.5">
            {isRTL ? card.nameAr : card.nameFr}
          </p>

          <div className="flex items-center gap-1.5 mb-3">
            <div className="flex gap-px" aria-hidden="true">
              {Array.from({ length: 5 }, (_, i) => (
                <Star
                  key={i}
                  size={9}
                  className={
                    i < Math.floor(card.rating)
                      ? 'fill-amber-400 text-amber-400'
                      : 'fill-white/10 text-white/10'
                  }
                />
              ))}
            </div>
            <span className="text-[10.5px] text-white/32 tabular-nums">
              {card.rating} ({card.reviews})
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-white font-black text-[16.5px] tracking-tight">
              {card.price}
            </span>
            <span className="text-white/24 text-[11.5px] line-through">
              {card.original}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
