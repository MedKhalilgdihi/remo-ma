/**
 * CommerceUniverses v3 -- Immersive category universe cards.
 *
 * Design philosophy: every category is a world, not just a link.
 * Each card has a unique color identity, vivid ambient lighting,
 * an emotional tagline, and a clear CTA that rewards the tap.
 *
 * Changes from v2:
 *  - Taller portrait cards (260px), wider (172px)
 *  - Much more vivid accent orbs (visible without hover)
 *  - Dual-orb lighting for cinematic depth
 *  - Emotional category taglines (unique per universe)
 *  - Subtle noise texture overlay for premium feel
 *  - Hover: border glow intensifies, arrow appears, image reveals
 *  - Category image at 35% opacity (up from 25%)
 */


import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Category } from '@/types';

interface CommerceUniversesProps {
  locale:      string;
  categories: Category[];
  className?: string;
}

// Category visual identity + emotional taglines
const THEMES: Record<string, {
  from:    string;
  to:      string;
  accent:  string;
  tagFr:   string;
  tagAr:   string;
}> = {
  electron:  { from: '#07163a', to: '#0f2d6e', accent: '#60a5fa', tagFr: 'Tech de pointe',       tagAr: 'أحدث التقنيات' },
  telephon:  { from: '#071a3d', to: '#0e306a', accent: '#38bdf8', tagFr: 'Connecte-toi',          tagAr: 'ابقَ على تواصل' },
  mobile:    { from: '#071a3d', to: '#0e306a', accent: '#38bdf8', tagFr: 'Smartphones premium',   tagAr: 'هواتف متميزة' },
  informati: { from: '#002a3f', to: '#003f5e', accent: '#34d399', tagFr: 'Ton setup, ton style',  tagAr: 'إعدادك بأسلوبك' },
  reseaux:   { from: '#001f30', to: '#003048', accent: '#06b6d4', tagFr: 'Reste connecte',        tagAr: 'ابقَ متصلاً' },
  tablette:  { from: '#120a3e', to: '#1e1568', accent: '#818cf8', tagFr: 'Grand ecran, grand vie', tagAr: 'شاشة كبيرة' },
  accessoir: { from: '#130d2e', to: '#201848', accent: '#a78bfa', tagFr: 'Les essentiels',        tagAr: 'الأساسيات' },
  mode:      { from: '#250535', to: '#3a0a55', accent: '#d946ef', tagFr: 'Express ton style',     tagAr: 'عبّر عن أسلوبك' },
  vetement:  { from: '#250535', to: '#3a0a55', accent: '#e879f9', tagFr: 'Tendances du moment',   tagAr: 'أحدث الصيحات' },
  beaute:    { from: '#300012', to: '#500020', accent: '#f472b6', tagFr: 'Brille de mille feux',  tagAr: 'أشرقي بجمالك' },
  cosmetiq:  { from: '#300012', to: '#500020', accent: '#fb7185', tagFr: 'Prends soin de toi',    tagAr: 'اعتنِ بنفسك' },
  maison:    { from: '#2a1500', to: '#442400', accent: '#fbbf24', tagFr: 'Un chez-soi parfait',   tagAr: 'منزل مثالي' },
  deco:      { from: '#2a1500', to: '#442400', accent: '#f59e0b', tagFr: 'Ambiance & design',     tagAr: 'ديكور وأناقة' },
  sport:     { from: '#002e14', to: '#004820', accent: '#4ade80', tagFr: 'Depasse tes limites',   tagAr: 'تخطَّ حدودك' },
  fitness:   { from: '#002e14', to: '#004820', accent: '#86efac', tagFr: 'Corps & performance',   tagAr: 'جسم وأداء' },
  enfant:    { from: '#2e0a00', to: '#4a1200', accent: '#fb923c', tagFr: 'Jeux & decouverte',     tagAr: 'ألعاب واكتشاف' },
  jeux:      { from: '#1a0028', to: '#2e0048', accent: '#c084fc', tagFr: 'Play. Win. Repeat.',    tagAr: 'العب وانتصر' },
  gaming:    { from: '#1a0028', to: '#2e0048', accent: '#a855f7', tagFr: 'Level up ton setup',    tagAr: 'ارتقِ بإعدادك' },
  cuisine:   { from: '#2a1900', to: '#442c00', accent: '#fca5a5', tagFr: 'Saveurs & creat.',      tagAr: 'نكهة وإبداع' },
  jardin:    { from: '#002e14', to: '#00461e', accent: '#86efac', tagFr: 'Nature & harmonie',     tagAr: 'طبيعة وانسجام' },
};

function getTheme(slug: string) {
  const s = slug.toLowerCase();
  for (const [key, theme] of Object.entries(THEMES)) {
    if (s.includes(key)) return theme;
  }
  return {
    from:   '#101828',
    to:     '#1e2d45',
    accent: '#E63946',
    tagFr:  'Decouvrir',
    tagAr:  'اكتشف',
  };
}

export default function CommerceUniverses({ locale, categories, className }: CommerceUniversesProps) {
  const isRTL  = locale === 'ar';

  if (!categories || categories.length === 0) {
    return (
      <section className={cn('bg-[#f5f4f2]', className)} style={{ padding: '32px 0' }}>
        <div className="container-remo">
          <div className="flex gap-3 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex-none rounded-[20px] skeleton"
                style={{ width: '172px', height: '260px' }} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      dir={isRTL ? 'rtl' : 'ltr'}
      className={cn('bg-[#f5f4f2]', className)}
      style={{ paddingTop: '28px', paddingBottom: '28px' }}
      aria-label={isRTL ? 'اكتشف عوالمنا' : 'Nos univers'}
    >
      {/* Header */}
      <div className={cn(
        'container-remo flex items-baseline gap-3 mb-5',
        isRTL && 'flex-row-reverse',
      )}>
        <h2 className="text-[12px] font-black uppercase tracking-[0.14em] text-[#0F0F0F]">
          {isRTL ? 'اكتشف عوالمنا' : 'Nos univers'}
        </h2>
        <span className="text-[11px] text-[#8C8680] font-medium">
          {isRTL ? 'تصفح حسب الفئة' : 'Explorer par catégorie'}
        </span>
      </div>

      {/* Scrollable strip */}
      <div className="overflow-x-auto scroll-hide">
        <div
          className={cn('flex gap-3', isRTL ? 'flex-row-reverse' : 'flex-row')}
          style={{
            paddingLeft:  'max(1.25rem, calc((100vw - 1280px) / 2 + 1.25rem))',
            paddingRight: 'max(1.25rem, calc((100vw - 1280px) / 2 + 1.25rem))',
            minWidth: 'max-content',
          }}
        >
          {categories.map((cat) => (
            <UniverseCard
              key={cat.id}
              name={isRTL ? cat.name.ar : cat.name.fr}
              href={`/${locale}/category/${cat.slug}`}
              imageUrl={cat.imageUrl}
              theme={getTheme(cat.slug)}
              count={cat.productCount}
              isRTL={isRTL}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

// ── UniverseCard ──────────────────────────────────────────────────────────────

interface CardProps {
  name:     string;
  href:     string;
  imageUrl: string;
  theme:    ReturnType<typeof getTheme>;
  count?:   number;
  isRTL:    boolean;
}

function UniverseCard({ name, href, imageUrl, theme, count, isRTL }: CardProps) {
  return (
    <Link
      href={href}
      className="group flex-none relative overflow-hidden cursor-pointer"
      style={{
        width:        '172px',
        height:       '260px',
        borderRadius: '20px',
        background:   `linear-gradient(155deg, ${theme.from} 0%, ${theme.to} 100%)`,
      }}
    >
      {/* Category image atmosphere */}
      {imageUrl && (
        <div className="absolute inset-0 transition-opacity duration-500"
          style={{ opacity: 0.35 }}>
          <Image
            src={imageUrl}
            alt={name}
            fill
            sizes="172px"
            className="object-cover group-hover:scale-[1.08] transition-transform duration-700 ease-out"
          />
        </div>
      )}

      {/* Primary accent orb -- top-right, always visible */}
      <div
        className="absolute -top-8 -right-8 w-44 h-44 rounded-full pointer-events-none
                   group-hover:scale-110 transition-transform duration-500"
        style={{ background: `radial-gradient(circle, ${theme.accent}70 0%, ${theme.accent}00 65%)` }}
      />

      {/* Secondary orb -- bottom-left, depth layer */}
      <div
        className="absolute -bottom-12 -left-12 w-40 h-40 rounded-full pointer-events-none"
        style={{ background: `radial-gradient(circle, ${theme.accent}35 0%, ${theme.accent}00 60%)` }}
      />

      {/* Center ambient glow -- on hover intensifies */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none
                   opacity-0 group-hover:opacity-100 transition-opacity duration-400"
      >
        <div
          className="w-28 h-28 rounded-full"
          style={{ background: `radial-gradient(circle, ${theme.accent}28 0%, transparent 70%)` }}
        />
      </div>

      {/* Bottom scrim for text legibility */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.30) 50%, transparent 100%)',
        }}
      />

      {/* Top-right accent dot */}
      <div
        className="absolute top-3 right-3 w-[7px] h-[7px] rounded-full"
        style={{ background: theme.accent }}
      />

      {/* Arrow button -- appears on hover */}
      <div
        className={cn(
          'absolute top-3 z-10 w-7 h-7 rounded-full flex items-center justify-center',
          'opacity-0 group-hover:opacity-100',
          '-translate-y-1 group-hover:translate-y-0',
          'transition-all duration-300',
          isRTL ? 'left-3' : 'left-3',
        )}
        style={{ background: theme.accent }}
      >
        <ArrowUpRight
          size={13}
          strokeWidth={2.5}
          className="text-white"
          style={{ transform: isRTL ? 'scaleX(-1)' : undefined }}
        />
      </div>

      {/* Text -- bottom */}
      <div className={cn('absolute bottom-0 left-0 right-0 p-3.5', isRTL && 'text-right')}>
        {/* Emotional tagline */}
        <p
          className="text-[9.5px] font-semibold uppercase tracking-[0.1em] mb-[5px] leading-none"
          style={{ color: theme.accent }}
        >
          {isRTL ? theme.tagAr : theme.tagFr}
        </p>

        {/* Category name */}
        <h3 className="text-[14px] font-black text-white leading-[1.2] tracking-[-0.01em] line-clamp-2 mb-2">
          {name}
        </h3>

        {/* Product count chip */}
        {count !== undefined && count > 0 && (
          <span
            className="inline-flex items-center h-[18px] px-[7px] rounded-full
                       text-[9px] font-bold tracking-[0.02em] leading-none"
            style={{
              background: `${theme.accent}22`,
              color:      theme.accent,
              border:     `1px solid ${theme.accent}40`,
            }}
          >
            {count}+ {isRTL ? 'منتج' : 'produits'}
          </span>
        )}
      </div>

      {/* Border glow on hover */}
      <div
        className="absolute inset-0 rounded-[20px] pointer-events-none
                   opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ boxShadow: `inset 0 0 0 1.5px ${theme.accent}60` }}
      />
    </Link>
  );
}
