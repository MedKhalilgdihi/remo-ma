/**
 * MerchandisingBanner — Editorial chapter break between product rails.
 * RSC — no 'use client', no Framer Motion. CSS stagger animation.
 */

import Link from '@/components/ui/ShopLink';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DS } from '@/lib/ds';
import { SectionShell, CommerceHeading } from '@/components/ui/commerce';

interface ShortcutTile {
  slug:  string;
  emoji: string;
  fr:    string;
  ar:    string;
}

const SHORTCUTS: ShortcutTile[] = [
  { slug: 'electronique', emoji: '📱', fr: 'Smartphones',   ar: 'الهواتف'   },
  { slug: 'informatique', emoji: '💻', fr: 'Informatique',  ar: 'الكمبيوتر' },
  { slug: 'maison',       emoji: '🏠', fr: 'Maison & Déco', ar: 'المنزل'    },
  { slug: 'beaute',       emoji: '✨', fr: 'Beauté',        ar: 'الجمال'    },
  { slug: 'mode',         emoji: '👗', fr: 'Mode',          ar: 'الأزياء'   },
  { slug: 'sport',        emoji: '⚽', fr: 'Sport',         ar: 'الرياضة'   },
];

interface MerchandisingBannerProps {
  locale:   string;
  variant?: 'dark' | 'warm';
}

export default function MerchandisingBanner({ locale, variant = 'dark' }: MerchandisingBannerProps) {
  const isRTL = locale === 'ar';
  const isDark = variant === 'dark';

  return (
    <SectionShell
      tier="base"
      bg={isDark ? 'ink' : 'deal'}
      label={isRTL ? 'أقسام المتجر' : 'Nos catégories'}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <CommerceHeading
        titleFr="Tout pour votre mobile"
        titleAr="كل ما تحتاجه في مكان واحد"
        eyebrowFr="Explorez nos univers"
        eyebrowAr="اكتشف عالمنا"
        subFr="Livraison rapide · Qualité garantie · Paiement à la livraison"
        subAr="توصيل سريع · جودة مضمونة · دفع عند الاستلام"
        href="/deals"
        viewAllFr="Tout voir"
        viewAllAr="عرض الكل"
        locale={locale}
        isRTL={isRTL}
        surface={isDark ? 'dark' : 'light'}
      />

      {/* Shortcut tiles — CSS stagger replaces motion.div whileInView */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-4">
        {SHORTCUTS.map((tile, i) => (
          <Link
            key={tile.slug}
            href={`/${locale}/category/${tile.slug}`}
            className={cn(
              'flex flex-col items-center gap-2.5 py-4 px-2 rounded-[var(--radius-card)]',
              'transition-all duration-200 group',
              'animate-fade-up',
              isDark
                ? 'bg-white/[0.05] border border-white/[0.08] hover:bg-white/[0.11] hover:border-white/[0.18]'
                : 'bg-white border border-[var(--color-surface-border)] hover:border-[var(--color-surface-hover)] hover:shadow-sm',
            )}
            style={{ animationDelay: `${(i * 0.06).toFixed(2)}s`, animationFillMode: 'both' }}
          >
            <span className="text-[length:var(--text-section-xl)] group-hover:scale-110 transition-transform duration-200 leading-none">
              {tile.emoji}
            </span>
            <span className={cn(
              'text-[10.5px] font-semibold text-center leading-tight',
              isDark ? 'text-white/60' : 'text-[var(--color-text-secondary)]',
            )}>
              {isRTL ? tile.ar : tile.fr}
            </span>
          </Link>
        ))}
      </div>

      <div className={cn('mt-8 flex', isRTL ? 'justify-end' : 'justify-start')}>
        <Link
          href={`/${locale}`}
          className={cn(
            'inline-flex items-center gap-2',
            isDark ? DS.type.viewAllDark : DS.type.viewAll,
            isRTL && 'flex-row-reverse',
          )}
        >
          {isRTL ? 'عرض كل الأقسام' : 'Voir toutes les catégories'}
          <ArrowRight size={12} strokeWidth={2.5} className={cn(isRTL && 'rotate-180')} />
        </Link>
      </div>
    </SectionShell>
  );
}
