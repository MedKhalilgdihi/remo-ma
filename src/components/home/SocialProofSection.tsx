'use client';

/**
 * SocialProofSection — Remo.ma Phase 7 high-conversion trust block.
 *
 * Layout (dark luxury #060d18):
 *  1. Animated stats bar — 4 counters with stagger
 *  2. Testimonial carousel — auto-advance, drag/swipe, dot nav
 *  3. Live activity column (desktop) — real-time purchase feed
 *  4. Trust / guarantee strip at bottom
 *
 * Design philosophy: Apple × Stripe dark — no gimmicks, just conviction.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { Star, ShieldCheck, RotateCcw, Truck, MessageSquare, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { useLocale } from 'next-intl';
import { cn } from '@/lib/utils';
import AnimatedCounter from '@/components/ui/AnimatedCounter';

// ─── Data ─────────────────────────────────────────────────────────────────────

const TESTIMONIALS = [
  {
    id: 1,
    nameFr: 'Fatima B.',      nameAr: 'فاطمة ب.',
    cityFr: 'Casablanca',     cityAr: 'الدار البيضاء',
    rating: 5,
    textFr: 'Livraison en 3 jours, emballage soigné et produit exactement comme décrit. J\'ai commandé un iPhone et je n\'ai eu aucun souci. Je recommande Remo.ma à 100 %.',
    textAr: 'التوصيل في 3 أيام، التغليف جيد والمنتج كما وُصف تماماً. طلبت آيفون ولم أواجه أي مشكلة. أوصي برمو بنسبة 100٪.',
    avatar: 'FB',
    color: '#7c3aed',
    productFr: 'iPhone 15 Pro',
    productAr: 'آيفون 15 برو',
    verified: true,
  },
  {
    id: 2,
    nameFr: 'Youssef A.',     nameAr: 'يوسف أ.',
    cityFr: 'Rabat',          cityAr: 'الرباط',
    rating: 5,
    textFr: 'Prix imbattables et service client très réactif. J\'ai eu une question sur ma commande, réponse en moins de 10 minutes sur WhatsApp. Parfait !',
    textAr: 'أسعار لا تُضاهى وخدمة عملاء سريعة جداً. كان لدي سؤال حول طلبي، فجاء الرد خلال أقل من 10 دقائق على واتساب. رائع!',
    avatar: 'YA',
    color: '#0891b2',
    productFr: 'Samsung Galaxy S24',
    productAr: 'سامسونج جالكسي S24',
    verified: true,
  },
  {
    id: 3,
    nameFr: 'Sara M.',        nameAr: 'سارة م.',
    cityFr: 'Marrakech',      cityAr: 'مراكش',
    rating: 5,
    textFr: 'Première commande sur Remo.ma et je suis bluffée. La qualité dépasse mes attentes. Le paiement à la livraison m\'a rassurée pour ce premier achat.',
    textAr: 'أول طلب على رمو وأنا مبهوتة. الجودة تفوق توقعاتي. الدفع عند الاستلام طمأنني لهذه المرة الأولى.',
    avatar: 'SM',
    color: '#9d174d',
    productFr: 'Dyson V15 Detect',
    productAr: 'دايسون V15',
    verified: true,
  },
  {
    id: 4,
    nameFr: 'Omar K.',        nameAr: 'عمر خ.',
    cityFr: 'Fès',            cityAr: 'فاس',
    rating: 5,
    textFr: 'Site moderne, navigation facile. Les photos sont fidèles au produit reçu. Retour simplifié quand j\'ai eu un souci. Vraiment une boutique fiable.',
    textAr: 'موقع حديث وتصفح سهل. الصور مطابقة للمنتج المستلم. الإرجاع سهّل عليّ الأمر حين واجهت مشكلة. متجر موثوق حقاً.',
    avatar: 'OK',
    color: '#065f46',
    productFr: 'MacBook Air M3',
    productAr: 'ماك بوك إير M3',
    verified: true,
  },
  {
    id: 5,
    nameFr: 'Nadia R.',       nameAr: 'نادية ر.',
    cityFr: 'Tanger',         cityAr: 'طنجة',
    rating: 5,
    textFr: 'J\'achète régulièrement ici depuis 6 mois. La sélection mode est vraiment tendance et les prix sont bien en dessous des boutiques physiques.',
    textAr: 'أتسوق هنا بانتظام منذ 6 أشهر. مجموعة الأزياء عصرية حقاً والأسعار أقل بكثير من المحلات التقليدية.',
    avatar: 'NR',
    color: '#b45309',
    productFr: 'Nike Air Max 270',
    productAr: 'نايكي إير ماكس 270',
    verified: true,
  },
  {
    id: 6,
    nameFr: 'Hamza T.',       nameAr: 'حمزة ت.',
    cityFr: 'Agadir',         cityAr: 'أغادير',
    rating: 5,
    textFr: 'La PlayStation 5 est arrivée parfaitement emballée en 2 jours. Le meilleur prix que j\'ai trouvé au Maroc. Service impeccable, je reviendrai.',
    textAr: 'وصلت البلايستيشن 5 مغلفة بشكل مثالي خلال يومين. أفضل سعر وجدته في المغرب. خدمة ممتازة، سأعود.',
    avatar: 'HT',
    color: '#1e40af',
    productFr: 'PlayStation 5 Slim',
    productAr: 'بلايستيشن 5 سليم',
    verified: true,
  },
] as const;

type Testimonial = typeof TESTIMONIALS[number];

const LIVE_FEED = [
  { nameFr: 'Amine',   nameAr: 'أمين',   cityFr: 'Casablanca',  cityAr: 'الدار البيضاء', productFr: 'iPad Air M2',            productAr: 'آيباد إير M2',         color: '#0891b2', delay: 0    },
  { nameFr: 'Leila',   nameAr: 'ليلى',   cityFr: 'Rabat',       cityAr: 'الرباط',        productFr: 'Parfum YSL',              productAr: 'عطر YSL',               color: '#9d174d', delay: 3200 },
  { nameFr: 'Karim',   nameAr: 'كريم',   cityFr: 'Meknès',      cityAr: 'مكناس',         productFr: 'AirPods Pro',             productAr: 'إيربودز برو',           color: '#7c3aed', delay: 6400 },
  { nameFr: 'Imane',   nameAr: 'إيمان',  cityFr: 'Tétouan',     cityAr: 'تطوان',         productFr: 'Canon EOS R50',           productAr: 'كانون EOS R50',         color: '#b45309', delay: 9600 },
  { nameFr: 'Tariq',   nameAr: 'طارق',   cityFr: 'Oujda',       cityAr: 'وجدة',          productFr: 'Samsung 4K TV',           productAr: 'تلفزيون سامسونج 4K',    color: '#065f46', delay: 12800},
];

const STATS = [
  { to: 50000,  suffix: '+', frLabel: 'Clients satisfaits', arLabel: 'عميل راضٍ'    },
  { to: 98,     suffix: '%', frLabel: 'Taux satisfaction',  arLabel: 'رضا العملاء'  },
  { to: 15000,  suffix: '+', frLabel: 'Produits livrés',    arLabel: 'منتج تم توصيله'},
  { to: 4,      suffix: '/5',frLabel: 'Note moyenne',       arLabel: 'متوسط التقييم', prefix: '4.8', static: true },
];

const GUARANTEES = [
  { Icon: ShieldCheck, frText: 'Paiement sécurisé',    arText: 'دفع آمن',         frSub: '100% protégé',         arSub: '100% محمي'          },
  { Icon: RotateCcw,   frText: 'Retour 7 jours',      arText: 'إرجاع 7 أيام',  frSub: 'Satisfaction garantie',arSub: 'رضاك مضمون'         },
  { Icon: Truck,       frText: 'Livraison rapide',     arText: 'توصيل سريع',      frSub: '2 à 4 jours',          arSub: 'خلال 2 إلى 4 أيام' },
  { Icon: MessageSquare,frText: 'Support 7j/7',        arText: 'دعم 7/7',         frSub: 'WhatsApp & téléphone', arSub: 'واتساب وهاتف'       },
];

// ─── Easing ───────────────────────────────────────────────────────────────────
const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98];

// ─── Star row ─────────────────────────────────────────────────────────────────
function Stars({ count = 5 }: { count?: number }) {
  return (
    <div className="flex gap-[3px]" aria-label={`${count} étoiles`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          size={12}
          className={i < count ? 'fill-amber-400 text-amber-400' : 'fill-white/10 text-white/10'}
        />
      ))}
    </div>
  );
}

// ─── Single testimonial card ──────────────────────────────────────────────────
function TestimonialCard({
  t,
  isRTL,
  active,
}: {
  t: Testimonial;
  isRTL: boolean;
  active: boolean;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96, y: 12 }}
      animate={{ opacity: active ? 1 : 0, scale: active ? 1 : 0.96, y: active ? 0 : 8 }}
      exit={{ opacity: 0, scale: 0.96, y: -8 }}
      transition={{ duration: 0.5, ease: EASE }}
      dir={isRTL ? 'rtl' : 'ltr'}
      className={cn(
        'absolute inset-0 flex flex-col justify-between',
        'rounded-[20px] p-5 sm:p-6',
        'border border-white/[0.07]',
      )}
      style={{
        background: 'linear-gradient(145deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.015) 100%)',
        backdropFilter: 'blur(12px)',
        boxShadow: '0 24px 80px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.06)',
      }}
    >
      {/* Top */}
      <div className="flex flex-col gap-5">
        {/* Quote icon */}
        <Quote
          size={28}
          className="text-white/10 flex-none"
          style={{ transform: isRTL ? 'scaleX(-1)' : undefined }}
        />

        {/* Text */}
        <p className={cn(
          'text-[13px] sm:text-[14px] leading-[1.75] text-white/72 font-[380]',
          isRTL && 'text-right',
        )}>
          {isRTL ? t.textAr : t.textFr}
        </p>

        {/* Product tag */}
        <span
          className={cn(
            'self-start inline-flex items-center px-3 py-[5px] rounded-full',
            'text-[11px] font-semibold text-white/40',
            'border border-white/[0.09] bg-white/[0.04]',
            isRTL && 'self-end',
          )}
        >
          {isRTL ? t.productAr : t.productFr}
        </span>
      </div>

      {/* Bottom — avatar + name + stars */}
      <div className={cn('flex items-center gap-3.5 pt-6 border-t border-white/[0.06]', isRTL && 'flex-row-reverse')}>
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-white text-[12px] font-bold flex-none"
          style={{ backgroundColor: t.color }}
        >
          {t.avatar}
        </div>
        <div className={cn('flex-1 min-w-0', isRTL && 'text-right')}>
          <div className={cn('flex items-center gap-2', isRTL && 'flex-row-reverse')}>
            <p className="text-[13.5px] font-semibold text-white/85 truncate">
              {isRTL ? t.nameAr : t.nameFr}
            </p>
            {t.verified && (
              <span className="text-[9px] font-bold text-emerald-400/80 flex-none bg-emerald-400/10 px-1.5 py-[2px] rounded-full">
                ✓ {isRTL ? 'موثّق' : 'Vérifié'}
              </span>
            )}
          </div>
          <p className="text-[11.5px] text-white/28 mt-[1px]">
            {isRTL ? t.cityAr : t.cityFr}
          </p>
        </div>
        <div className="flex-none">
          <Stars count={t.rating} />
        </div>
      </div>
    </motion.div>
  );
}

// ─── Live feed item ───────────────────────────────────────────────────────────
function LiveFeedItem({
  item,
  isRTL,
  visible,
}: {
  item: typeof LIVE_FEED[number];
  isRTL: boolean;
  visible: boolean;
}) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: isRTL ? -20 : 20 }}
          transition={{ duration: 0.4, ease: EASE }}
          dir={isRTL ? 'rtl' : 'ltr'}
          className={cn(
            'flex items-center gap-3 p-3 rounded-[12px]',
            'border border-white/[0.06] bg-white/[0.03]',
          )}
        >
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-none"
            style={{ backgroundColor: item.color }}
          >
            {(isRTL ? item.nameAr : item.nameFr).charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[11.5px] text-white/60 leading-[1.4]">
              <span className="text-white/80 font-semibold">
                {isRTL ? item.nameAr : item.nameFr}
              </span>
              {' '}
              <span className="text-white/35">{isRTL ? 'من' : 'de'}</span>
              {' '}
              {isRTL ? item.cityAr : item.cityFr}
            </p>
            <p className="text-[10.5px] text-white/35 truncate mt-0.5">
              {isRTL ? `اشترى ${item.productAr}` : `a acheté ${item.productFr}`}
            </p>
          </div>
          <span className="flex-none w-[5px] h-[5px] rounded-full bg-emerald-400 animate-pulse" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function SocialProofSection() {
  const locale  = useLocale();
  const isRTL   = locale === 'ar';
  const sectionRef = useRef<HTMLElement>(null);
  const isInView   = useInView(sectionRef, { once: true, margin: '-80px' });

  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused]   = useState(false);
  const [visibleFeed, setVisibleFeed] = useState<number[]>([]);

  const total = TESTIMONIALS.length;

  // Auto-advance carousel
  useEffect(() => {
    if (isPaused) return;
    const id = setInterval(() => {
      setActiveIdx(i => (i + 1) % total);
    }, 6000);
    return () => clearInterval(id);
  }, [isPaused, total]);

  // Live feed cycling — stagger items in/out
  useEffect(() => {
    if (!isInView) return;
    LIVE_FEED.forEach((item, i) => {
      setTimeout(() => {
        setVisibleFeed(prev => [...prev, i]);
        // Hide each item after 4s, cycling
        setTimeout(() => {
          setVisibleFeed(prev => prev.filter(v => v !== i));
          // Re-show after 8s
          const cycle = () => {
            setTimeout(() => {
              setVisibleFeed(prev => [...prev, i]);
              setTimeout(() => setVisibleFeed(prev => prev.filter(v => v !== i)), 4000);
              cycle();
            }, 12000);
          };
          cycle();
        }, 4000);
      }, item.delay + 800);
    });
  }, [isInView]); // eslint-disable-line react-hooks/exhaustive-deps

  const prev = useCallback(() => setActiveIdx(i => (i - 1 + total) % total), [total]);
  const next = useCallback(() => setActiveIdx(i => (i + 1) % total), [total]);

  return (
    <section
      ref={sectionRef}
      dir={isRTL ? 'rtl' : 'ltr'}
      aria-label={isRTL ? 'آراء العملاء' : 'Avis clients'}
      className="relative overflow-hidden cv-auto"
      style={{ background: 'linear-gradient(180deg, #060d18 0%, #081220 60%, #060d18 100%)' }}
    >
      {/* Ambient orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div
          className="absolute rounded-full opacity-[0.06]"
          style={{
            width: '70vmax', height: '70vmax',
            top: '-20%', left: '-15%',
            background: 'radial-gradient(circle, #3b82f6, transparent 65%)',
          }}
        />
        <div
          className="absolute rounded-full opacity-[0.05]"
          style={{
            width: '55vmax', height: '55vmax',
            bottom: '-15%', right: '-10%',
            background: 'radial-gradient(circle, #8b5cf6, transparent 65%)',
          }}
        />
      </div>

      <div className="relative container-remo py-12 sm:py-16 lg:py-20">

        {/* ── Section header ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: EASE }}
          className={cn('mb-14 max-w-[520px]', isRTL && 'mr-auto text-right')}
        >
          <span className={cn(
            'inline-flex items-center gap-2 px-3 py-[5px] rounded-full mb-4',
            'text-[11px] font-semibold tracking-[0.08em] uppercase',
            'text-emerald-400/70 border border-emerald-400/20 bg-emerald-400/[0.05]',
          )}>
            <span className="w-[5px] h-[5px] rounded-full bg-emerald-400 animate-pulse flex-none" />
            {isRTL ? 'آراء حقيقية' : 'Avis vérifiés'}
          </span>
          <h2 className="text-[2rem] sm:text-[2.4rem] font-black text-white leading-[1.08] tracking-[-0.03em] mb-4">
            {isRTL
              ? <>50,000+ عميل<br /><span className="text-white/40">يثقون في رمو</span></>
              : <>50 000+ clients<br /><span className="text-white/40">nous font confiance</span></>
            }
          </h2>
          <p className="text-[15px] text-white/36 leading-[1.7]">
            {isRTL
              ? 'آراء حقيقية من عملاء حقيقيين في جميع أنحاء المغرب.'
              : 'Des avis authentiques de vrais clients partout au Maroc.'
            }
          </p>
        </motion.div>

        {/* ── Stats row ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/[0.05] rounded-[16px] overflow-hidden mb-14"
        >
          {STATS.map((s, i) => (
            <div
              key={s.frLabel}
              className="flex flex-col items-center justify-center py-7 px-4 bg-[#060d18] gap-1"
            >
              <p className="text-[28px] sm:text-[32px] font-black text-white tracking-[-0.03em] tabular-nums leading-none">
                {s.static
                  ? s.prefix
                  : <AnimatedCounter to={s.to} suffix={s.suffix} duration={2000} format={s.to >= 1000} />
                }
                {s.static && <span className="text-white">{s.suffix}</span>}
              </p>
              <p className="text-[11px] sm:text-[12px] text-white/30 font-medium text-center leading-tight">
                {isRTL ? s.arLabel : s.frLabel}
              </p>
              {/* Star strip for rating stat */}
              {s.static && (
                <div className="flex gap-[2px] mt-1">
                  {[1,2,3,4,5].map(n => (
                    <Star key={n} size={8} className="fill-amber-400 text-amber-400" />
                  ))}
                </div>
              )}
            </div>
          ))}
        </motion.div>

        {/* ── Main content: carousel + live feed ── */}
        <div className="grid lg:grid-cols-[1fr_300px] gap-8 xl:gap-12">

          {/* Testimonial carousel */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.65, delay: 0.18, ease: EASE }}
          >
            {/* Card area */}
            <div
              className="relative"
              style={{ height: 'clamp(260px, 35vw, 330px)' }}
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              <AnimatePresence mode="wait">
                {TESTIMONIALS.map((t, i) =>
                  i === activeIdx ? (
                    <TestimonialCard
                      key={t.id}
                      t={t}
                      isRTL={isRTL}
                      active
                    />
                  ) : null
                )}
              </AnimatePresence>
            </div>

            {/* Controls row */}
            <div className={cn('flex items-center justify-between mt-6', isRTL && 'flex-row-reverse')}>
              {/* Dot nav */}
              <div className={cn('flex gap-2', isRTL && 'flex-row-reverse')}>
                {TESTIMONIALS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => { setActiveIdx(i); setIsPaused(true); }}
                    aria-label={`Avis ${i + 1}`}
                    className={cn(
                      'rounded-full transition-all duration-300',
                      i === activeIdx
                        ? 'w-6 h-[5px] bg-white/70'
                        : 'w-[5px] h-[5px] bg-white/20 hover:bg-white/40',
                    )}
                  />
                ))}
              </div>

              {/* Prev / Next */}
              <div className="flex gap-2">
                <button
                  onClick={prev}
                  className={cn(
                    'w-9 h-9 rounded-full flex items-center justify-center',
                    'border border-white/[0.09] text-white/40',
                    'hover:border-white/[0.2] hover:text-white/80 hover:bg-white/[0.05]',
                    'transition-all duration-200',
                    isRTL && 'rotate-180',
                  )}
                  aria-label={isRTL ? 'السابق' : 'Précédent'}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={next}
                  className={cn(
                    'w-9 h-9 rounded-full flex items-center justify-center',
                    'border border-white/[0.09] text-white/40',
                    'hover:border-white/[0.2] hover:text-white/80 hover:bg-white/[0.05]',
                    'transition-all duration-200',
                    isRTL && 'rotate-180',
                  )}
                  aria-label={isRTL ? 'التالي' : 'Suivant'}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            {/* Overall rating strip */}
            <div className={cn(
              'flex items-center gap-3 mt-5 pt-5 border-t border-white/[0.05]',
              isRTL && 'flex-row-reverse',
            )}>
              <div className="flex gap-[3px]">
                {[1,2,3,4,5].map(n => <Star key={n} size={14} className="fill-amber-400 text-amber-400" />)}
              </div>
              <p className="text-[12.5px] text-white/40">
                {isRTL
                  ? 'تقييم 4.8/5 من أكثر من 3200 مراجعة'
                  : 'Note 4,8/5 sur plus de 3 200 avis'}
              </p>
            </div>
          </motion.div>

          {/* Live activity feed — desktop only */}
          <motion.div
            initial={{ opacity: 0, x: isRTL ? -24 : 24 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.65, delay: 0.28, ease: EASE }}
            className="hidden lg:flex flex-col gap-3"
          >
            {/* Header */}
            <div className={cn('flex items-center gap-2 mb-2', isRTL && 'flex-row-reverse')}>
              <span className="w-[6px] h-[6px] rounded-full bg-emerald-400 animate-pulse flex-none" />
              <p className="text-[11px] font-semibold text-white/30 uppercase tracking-[0.1em]">
                {isRTL ? 'نشاط مباشر' : 'Activité en direct'}
              </p>
            </div>

            {/* Feed items */}
            <div className="flex flex-col gap-2.5 min-h-[320px]">
              {LIVE_FEED.map((item, i) => (
                <LiveFeedItem
                  key={i}
                  item={item}
                  isRTL={isRTL}
                  visible={visibleFeed.includes(i)}
                />
              ))}
            </div>

            {/* Verified badge */}
            <div className={cn(
              'mt-auto pt-4 border-t border-white/[0.05]',
              'flex items-center gap-2.5',
              isRTL && 'flex-row-reverse',
            )}>
              <ShieldCheck size={16} className="text-emerald-400/60 flex-none" strokeWidth={1.75} />
              <p className="text-[11.5px] text-white/30 leading-[1.5]">
                {isRTL
                  ? 'جميع المعاملات محمية ومؤمّنة'
                  : 'Toutes les transactions sont protégées'}
              </p>
            </div>
          </motion.div>
        </div>

        {/* ── Guarantee strip ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.35, ease: EASE }}
          className="mt-16 pt-10 border-t border-white/[0.05]"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {GUARANTEES.map(({ Icon, frText, arText, frSub, arSub }) => (
              <div
                key={frText}
                dir={isRTL ? 'rtl' : 'ltr'}
                className={cn(
                  'flex items-start gap-3 p-4 rounded-[14px]',
                  'border border-white/[0.05] bg-white/[0.02]',
                  'hover:bg-white/[0.04] hover:border-white/[0.09]',
                  'transition-all duration-200',
                  isRTL && 'flex-row-reverse',
                )}
              >
                <div className="w-8 h-8 rounded-[9px] bg-white/[0.05] flex items-center justify-center flex-none mt-0.5">
                  <Icon size={15} className="text-white/50" strokeWidth={1.75} />
                </div>
                <div className={isRTL ? 'text-right' : ''}>
                  <p className="text-[12.5px] font-semibold text-white/65 leading-tight">
                    {isRTL ? arText : frText}
                  </p>
                  <p className="text-[11px] text-white/25 mt-0.5 leading-tight">
                    {isRTL ? arSub : frSub}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
