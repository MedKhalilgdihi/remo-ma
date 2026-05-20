'use client';

/**
 * MerchandisingBanner — Remo.ma editorial pause between product rails.
 *
 * A dark, confident full-width band. Acts as a visual chapter break
 * between merchandising zones. Contains:
 *  - A bold editorial statement
 *  - An optional row of 6 category shortcut tiles
 *  - A subtle CTA
 *
 * This is the equivalent of Amazon's "sponsored" break but premium and
 * editorial — it refreshes the eye and creates scroll rhythm.
 */

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLocale } from 'next-intl';
import { cn } from '@/lib/utils';

interface ShortcutTile {
  slug:  string;
  emoji: string;
  fr:    string;
  ar:    string;
}

const SHORTCUTS: ShortcutTile[] = [
  { slug: 'electronique', emoji: '📱', fr: 'Smartphones',   ar: 'الهواتف'    },
  { slug: 'informatique', emoji: '💻', fr: 'Informatique',  ar: 'الكمبيوتر'  },
  { slug: 'maison',       emoji: '🏠', fr: 'Maison & Déco', ar: 'المنزل'     },
  { slug: 'beaute',       emoji: '✨', fr: 'Beauté',        ar: 'الجمال'     },
  { slug: 'mode',         emoji: '👗', fr: 'Mode',          ar: 'الأزياء'    },
  { slug: 'sport',        emoji: '⚽', fr: 'Sport',         ar: 'الرياضة'    },
];

interface MerchandisingBannerProps {
  variant?: 'dark' | 'warm';
}

export default function MerchandisingBanner({ variant = 'dark' }: MerchandisingBannerProps) {
  const locale = useLocale();
  const isRTL  = locale === 'ar';
  const isDark = variant === 'dark';

  return (
    <section
      dir={isRTL ? 'rtl' : 'ltr'}
      className={cn(
        'section-pad',
        isDark ? 'bg-[#0d1117]' : 'bg-[#F3EDE2]',
      )}
    >
      <div className="container-remo">

        {/* Editorial statement — opacity:1 on initial, subtle y only */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55, ease: [0.21, 0.47, 0.32, 0.98] }}
          className={cn('mb-8 sm:mb-12', isRTL && 'text-right')}
        >
          <p className={cn(
            'text-[10px] font-bold uppercase tracking-[0.16em] mb-2',
            isDark ? 'text-white/35' : 'text-[#B08050]',
          )}>
            {isRTL ? 'اكتشف عالمنا' : 'Explorez nos univers'}
          </p>
          <h2 className={cn(
            'text-[24px] sm:text-[30px] font-black tracking-[-0.03em] leading-tight',
            isDark ? 'text-white' : 'text-[var(--color-text-primary)]',
          )}>
            {isRTL
              ? 'كل ما تحتاجه في مكان واحد'
              : 'Tout ce dont vous avez besoin'
            }
          </h2>
          <p className={cn(
            'text-[13px] mt-2 leading-snug',
            isDark ? 'text-white/40' : 'text-[var(--color-text-muted)]',
          )}>
            {isRTL
              ? 'توصيل سريع · جودة مضمونة · دفع عند الاستلام'
              : 'Livraison rapide · Qualité garantie · Paiement à la livraison'
            }
          </p>
        </motion.div>

        {/* Category shortcut tiles — 6 col grid */}
        <div className={cn('grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-4')}>
          {SHORTCUTS.map((tile, i) => (
            <motion.div
              key={tile.slug}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.4, delay: i * 0.06, ease: 'easeOut' }}
            >
              <Link
                href={`/${locale}/category/${tile.slug}`}
                className={cn(
                  'flex flex-col items-center gap-2.5 py-4 px-2 rounded-[14px]',
                  'transition-all duration-200 group',
                  isDark
                    ? 'bg-white/[0.05] border border-white/[0.08] hover:bg-white/[0.10] hover:border-white/[0.16]'
                    : 'bg-white border border-[#E8E4DC] hover:border-[#C8B89A] hover:shadow-sm',
                )}
              >
                <span className="text-[26px] group-hover:scale-110 transition-transform duration-200 leading-none">
                  {tile.emoji}
                </span>
                <span className={cn(
                  'text-[10.5px] font-semibold text-center leading-tight',
                  isDark ? 'text-white/65' : 'text-[var(--color-text-secondary)]',
                )}>
                  {isRTL ? tile.ar : tile.fr}
                </span>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className={cn('mt-8 flex', isRTL ? 'justify-end' : 'justify-start')}
        >
          <Link
            href={`/${locale}/categories`}
            className={cn(
              'inline-flex items-center gap-2',
              'text-[12px] font-semibold uppercase tracking-[0.08em]',
              'transition-opacity duration-200 hover:opacity-60',
              isDark ? 'text-white/50' : 'text-[var(--color-text-muted)]',
              isRTL && 'flex-row-reverse',
            )}
          >
            {isRTL ? 'عرض كل الأقسام' : 'Voir toutes les catégories'}
            <ArrowRight size={12} strokeWidth={2.5} className={cn(isRTL && 'rotate-180')} />
          </Link>
        </motion.div>

      </div>
    </section>
  );
}
