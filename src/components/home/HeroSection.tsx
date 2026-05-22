'use client';

import { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { Search, ArrowRight, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import AnimatedCounter from '@/components/ui/AnimatedCounter';
import TiltCard from '@/components/ui/TiltCard';
import MagneticButton from '@/components/ui/MagneticButton';

// ─── Animation config ────────────────────────────────────────────────────────

// Typed as mutable tuple — framer-motion's `ease` prop rejects `readonly` arrays
const EASING: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98];

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.11, delayChildren: 0.06 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASING } },
};

// ─── Static data ─────────────────────────────────────────────────────────────

const QUICK_CATS = [
  { fr: 'Smartphones', ar: 'الهواتف',     slug: 'electronique', emoji: '📱' },
  { fr: 'Mode',        ar: 'الأزياء',      slug: 'mode',         emoji: '👗' },
  { fr: 'Maison',      ar: 'المنزل',       slug: 'maison',       emoji: '🏠' },
  { fr: 'Beauté',      ar: 'الجمال',       slug: 'beaute',       emoji: '✨' },
  { fr: 'Sport',       ar: 'الرياضة',      slug: 'sport',        emoji: '⚽' },
] as const;

const STATS: { to: number; suffix: string; fr: string; ar: string; static?: string }[] = [
  { to: 50000, suffix: '+',   fr: 'Clients satisfaits', ar: 'عميل راضٍ'   },
  { to: 15000, suffix: '+',   fr: 'Produits',           ar: 'منتج متوفر'  },
  { to: 0,     suffix: '',    fr: 'Note moyenne',       ar: 'تقييم متوسط', static: '4.8★' },
  { to: 0,     suffix: '',    fr: 'Livraison max.',     ar: 'أيام توصيل',  static: '2–4j' },
];

const SHOWCASE_CARDS = [
  {
    nameFr: 'iPhone 15 Pro',    nameAr: 'آيفون 15 برو',
    price: '12 990 DH',         original: '14 990 DH', discount: '−13%',
    emoji: '📱',                 bg: 'linear-gradient(135deg,#0c1a2e,#162840)',
    rating: 4.9, reviews: 248,
  },
  {
    nameFr: 'Nike Air Max',     nameAr: 'نايكي إير ماكس',
    price: '1 490 DH',          original: '1 799 DH',  discount: '−17%',
    emoji: '👟',                 bg: 'linear-gradient(135deg,#1a0c1e,#2c1635)',
    rating: 4.8, reviews: 186,
  },
  {
    nameFr: 'Sérum Visage Pro', nameAr: 'سيروم الوجه',
    price: '349 DH',            original: '499 DH',    discount: '−30%',
    emoji: '✨',                 bg: 'linear-gradient(135deg,#0c1e1a,#122e28)',
    rating: 4.7, reviews: 312,
  },
] as const;

// ─── Search placeholder cycling ───────────────────────────────────────────────

const PLACEHOLDERS_FR = [
  'Rechercher parmi 15 000 produits…',
  'Chercher un smartphone…',
  'Trouver une robe…',
  'Explorer la maison…',
  'Découvrir nos offres…',
];
const PLACEHOLDERS_AR = [
  'ابحث في أكثر من 15 000 منتج…',
  'ابحث عن هاتف…',
  'ابحث عن ملابس…',
  'ابحث عن ديكور المنزل…',
  'اكتشف عروضنا…',
];

// ─── Component ───────────────────────────────────────────────────────────────

export default function HeroSection() {
  const locale  = useLocale();
  const isRTL   = locale === 'ar';
  const router  = useRouter();

  const [query,  setQuery]  = useState('');
  const [phIdx,  setPhIdx]  = useState(0);

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const contentY     = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const indicatorOp  = useTransform(scrollYProgress, [0, 0.35], [1, 0]);

  // Cycle search placeholder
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
      ref={heroRef}
      dir={isRTL ? 'rtl' : 'ltr'}
      aria-label={isRTL ? 'القسم الرئيسي' : 'Section principale'}
      className="relative flex items-center overflow-hidden bg-[#030e1a]"
      style={{ minHeight: 'clamp(720px, 100svh, 1060px)' }}
    >

      {/* ════════════════════════════════
          BACKGROUND SYSTEM
      ════════════════════════════════ */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none select-none"
        aria-hidden="true"
      >
        {/* Orb 1 — deep blue, left */}
        <motion.div
          className="absolute rounded-full"
          style={{
            left: '-18%', top: '5%',
            width: '60vmax', height: '60vmax',
            background: 'radial-gradient(circle,rgba(29,53,87,.55) 0%,transparent 68%)',
          }}
          animate={{ x: [0, 26, -18, 0], y: [0, -36, 22, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        />
        {/* Orb 2 — red accent, top-right */}
        <motion.div
          className="absolute rounded-full"
          style={{
            right: '-12%', top: '-8%',
            width: '50vmax', height: '50vmax',
            background: 'radial-gradient(circle,rgba(230,57,70,.09) 0%,transparent 65%)',
          }}
          animate={{ x: [0, -30, 16, 0], y: [0, 28, -16, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
        />
        {/* Orb 3 — teal, bottom-right */}
        <motion.div
          className="absolute rounded-full"
          style={{
            right: '15%', bottom: '-12%',
            width: '44vmax', height: '44vmax',
            background: 'radial-gradient(circle,rgba(69,123,157,.16) 0%,transparent 65%)',
          }}
          animate={{ x: [0, 20, -28, 0], y: [0, -22, 12, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut', delay: 6 }}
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
      <motion.div
        style={{ y: contentY, paddingTop: 'clamp(80px, 10vh, 140px)', paddingBottom: 'clamp(72px, 9vh, 120px)' }}
        className="relative z-10 w-full container-remo"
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
                'rounded-full border border-white/[0.11] bg-white/[0.05] backdrop-blur-sm',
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
                  كل ما تحتاجه،
                  <br />
                  <span className="text-white/65">في كل مكان بالمغرب،</span>
                  <br />
                  <span className="text-[var(--color-primary)]">يصلك إلى بيتك.</span>
                </>
              ) : (
                <>
                  Tout ce dont
                  <br />
                  <span className="text-white/65">vous avez besoin,</span>
                  <br />
                  <span className="text-[var(--color-primary)]">livré chez vous.</span>
                </>
              )}
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              variants={fadeUp}
              className="text-[16px] md:text-[17.5px] text-white/42 leading-[1.75] mb-10 max-w-[490px]"
            >
              {isRTL
                ? 'آلاف المنتجات — إلكترونيات، أزياء، منزل والمزيد — توصيل في 2 إلى 4 أيام.'
                : 'Des milliers de produits — électronique, mode, maison et plus — livrés en 2 à 4 jours.'
              }
            </motion.p>

            {/* Search bar */}
            <motion.form variants={fadeUp} onSubmit={handleSearch} className="mb-5">
              <div className={cn(
                'relative flex items-center h-[54px] gap-2 pl-4 pr-2',
                'bg-white/[0.07] border border-white/[0.11]',
                'rounded-2xl backdrop-blur-sm',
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
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.96 }}
                  className={cn(
                    'flex-shrink-0 h-[40px] px-5',
                    'bg-[var(--color-primary)] text-white',
                    'text-[13px] font-bold rounded-xl',
                    'hover:bg-[var(--color-primary-dark)]',
                    'transition-colors duration-150',
                    'cursor-pointer',
                  )}
                >
                  {isRTL ? 'بحث' : 'Chercher'}
                </motion.button>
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
              <Link href={`/${locale}/categories`}>
                <MagneticButton strength={0.25}>
                <motion.span
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  className={cn(
                    'inline-flex items-center gap-2',
                    'h-12 px-7 rounded-xl cursor-pointer select-none',
                    'bg-[var(--color-primary)] text-white text-[14px] font-bold',
                    'shadow-[0_4px_22px_rgba(230,57,70,0.38)]',
                    'hover:bg-[var(--color-primary-dark)]',
                    'transition-colors duration-150',
                  )}
                >
                  {isRTL ? 'اكتشف المتجر' : 'Découvrir'}
                  <ArrowRight size={15} className={cn(isRTL && 'rotate-180')} />
                </motion.span>
                </MagneticButton>
              </Link>
              <Link href={`/${locale}/deals`}>
                <motion.span
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  className={cn(
                    'inline-flex items-center gap-2',
                    'h-12 px-7 rounded-xl cursor-pointer select-none',
                    'border border-white/[0.14] text-white/62 text-[14px] font-semibold',
                    'hover:border-white/[0.28] hover:text-white/88 hover:bg-white/[0.04]',
                    'transition-all duration-200',
                  )}
                >
                  {isRTL ? 'عروض اليوم' : 'Voir les offres'}
                </motion.span>
              </Link>
            </motion.div>

            {/* Stats strip */}
            <motion.div variants={fadeUp} className="pt-8 border-t border-white/[0.065]">
              <div className="grid grid-cols-4 gap-2 sm:flex sm:gap-8">
                {STATS.map(s => (
                  <div key={s.fr} className="min-w-0">
                    <p className="text-[19px] sm:text-[21px] font-black text-white tracking-tight tabular-nums">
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

          {/* ── Right column — floating showcase cards (desktop only) ── */}
          <div
            className="hidden lg:block relative h-[560px] xl:h-[620px]"
            aria-hidden="true"
          >
            <ShowcaseCards isRTL={isRTL} />
          </div>

        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        style={{ opacity: indicatorOp }}
        className="absolute bottom-7 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none select-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.2, duration: 0.7 }}
        aria-hidden="true"
      >
        <span className="text-[9px] text-white/20 tracking-[2.5px] uppercase font-medium">
          {isRTL ? 'تمرير' : 'Défiler'}
        </span>
        <motion.span
          className="block w-px h-7 origin-top"
          style={{ background: 'linear-gradient(to bottom,rgba(255,255,255,.22),transparent)' }}
          animate={{ scaleY: [0.4, 1, 0.4] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>
    </section>
  );
}

// ─── Showcase Cards ──────────────────────────────────────────────────────────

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
      initial={{ opacity: 0, y: 44, rotate: ROTATIONS[index] }}
      animate={{ opacity: 1, y: 0,  rotate: ROTATIONS[index] }}
      transition={{ delay: 0.5 + index * 0.18, duration: 0.72, ease: EASING }}
      whileHover={{
        y: -10,
        rotate: 0,
        zIndex: 20,
        transition: { duration: 0.28, ease: 'easeOut' },
      }}
    >
      <TiltCard
        maxTilt={8}
        glowColor="rgba(255,255,255,0.08)"
        className="rounded-[18px]"
      >
      <div
        className="rounded-[18px] overflow-hidden"
        style={{
          background: 'rgba(255,255,255,0.04)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.09)',
          boxShadow: '0 24px 64px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.06)',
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
          {/* Discount chip */}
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

          {/* Stars */}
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

          {/* Price */}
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
      </TiltCard>
    </motion.div>
  );
}
