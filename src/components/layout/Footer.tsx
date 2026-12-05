"use client";

/**
 * Footer — Remo.ma editorial footer.
 *
 * Design philosophy (Aesop / Nothing / Celine standard):
 *  • Dark warm background — signals end of journey, not another CTA zone.
 *  • Brand mark is large, confident, typographic — not a logo soup.
 *  • Three clean zones: brand + ethos left, navigation center, contact right.
 *  • No red newsletter strip. No payment method icon clutter.
 *  • Newsletter as a single quiet line — not a campaign banner.
 *  • Typography: small, generous tracking, unhurried.
 *  • Bottom bar: bare minimum legal links. One rule. Done.
 */

import Link from 'next/link';
import { Instagram, Facebook } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FooterProps {
  locale: string;
}

const NAV: Record<string, { fr: string; ar: string; href: string }[]> = {
  shop: [
    { href: '/new',               fr: 'Nouveautés',         ar: 'وصل حديثاً' },
    { href: '/deals',             fr: 'Offres du moment',   ar: 'العروض' },
    { href: '/category/mode',     fr: 'Mode',               ar: 'الأزياء' },
    { href: '/category/maison',   fr: 'Maison',             ar: 'المنزل' },
    { href: '/category/beaute',   fr: 'Beauté & Soin',      ar: 'الجمال' },
  ],
  help: [
    { href: '/shipping',          fr: 'Livraison',          ar: 'التوصيل' },
    { href: '/returns',           fr: 'Retours',            ar: 'الإرجاع' },
    { href: '/track',             fr: 'Suivi de commande',  ar: 'تتبع طلبي' },
    { href: '/faq',               fr: 'FAQ',                ar: 'الأسئلة الشائعة' },
    { href: '/contact',           fr: 'Contact',            ar: 'اتصل بنا' },
  ],
};

export default function Footer({ locale }: FooterProps) {
  const isRTL = locale === 'ar';
  const year  = new Date().getFullYear();

  return (
    <footer
      dir={isRTL ? 'rtl' : 'ltr'}
      className="bg-[var(--color-surface-dark)] text-white/70"
    >
      {/* ── Main zone ─────────────────────────────────────────────── */}
      <div className="container-remo pt-16 pb-12 sm:pt-20 sm:pb-14">
        <div className={cn(
          'grid grid-cols-1 gap-12',
          'sm:grid-cols-[1fr_minmax(140px,auto)_minmax(140px,auto)]',
          'sm:gap-10 lg:gap-20',
        )}>

          {/* Brand + ethos */}
          <div className="flex flex-col gap-6 max-w-[320px]">
            <Link href={`/${locale}`} className="block">
              <span className="text-[var(--text-section-xl)] sm:text-[2rem] font-black text-white tracking-[-0.04em] leading-none">
                remo<span className="text-[var(--color-accent)]">.ma</span>
              </span>
            </Link>

            <p className={cn(
              'text-[13px] leading-[1.65] text-white/50',
              'max-w-[260px]',
              isRTL && 'text-right',
            )}>
              {isRTL
                ? 'تسوق راقٍ، سريع وموثوق. نجلب لك أفضل المنتجات مباشرة إلى باب منزلك في المغرب.'
                : 'Commerce élégant, rapide et fiable. Les meilleurs produits livrés directement chez vous au Maroc.'
              }
            </p>

            {/* Newsletter — minimal */}
            <div>
              <p className="text-[11px] uppercase tracking-[0.1em] font-semibold text-white/35 mb-3">
                {isRTL ? 'نشرة إخبارية' : 'Newsletter'}
              </p>
              <form
                onSubmit={e => e.preventDefault()}
                className={cn('flex gap-2', isRTL && 'flex-row-reverse')}
              >
                <input
                  type="email"
                  placeholder={isRTL ? 'بريدك الإلكتروني' : 'Votre e-mail'}
                  className={cn(
                    'flex-1 min-w-0 h-10 px-3.5',
                    'bg-white/6 border border-white/10 rounded-[var(--radius-sm)]',
                    'text-[12.5px] text-white placeholder:text-white/30',
                    'outline-none focus:border-white/25 transition-colors duration-200',
                    isRTL && 'text-right',
                  )}
                />
                <button
                  type="submit"
                  className="h-10 px-4 rounded-[var(--radius-sm)] bg-white/10 hover:bg-white/18 transition-colors duration-200 text-[12px] font-semibold text-white/80 whitespace-nowrap"
                >
                  {isRTL ? 'اشتراك' : 'S\'abonner'}
                </button>
              </form>
            </div>
          </div>

          {/* Shop nav */}
          <div>
            <p className="text-[10.5px] uppercase tracking-[0.1em] font-semibold text-white/35 mb-5">
              {isRTL ? 'المتجر' : 'Boutique'}
            </p>
            <ul className="flex flex-col gap-3.5">
              {NAV.shop.map(link => (
                <li key={link.href}>
                  <Link
                    href={`/${locale}${link.href}`}
                    className="text-[13px] text-white/55 hover:text-white/90 transition-colors duration-200"
                  >
                    {isRTL ? link.ar : link.fr}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help nav */}
          <div>
            <p className="text-[10.5px] uppercase tracking-[0.1em] font-semibold text-white/35 mb-5">
              {isRTL ? 'المساعدة' : 'Aide'}
            </p>
            <ul className="flex flex-col gap-3.5">
              {NAV.help.map(link => (
                <li key={link.href}>
                  <Link
                    href={`/${locale}${link.href}`}
                    className="text-[13px] text-white/55 hover:text-white/90 transition-colors duration-200"
                  >
                    {isRTL ? link.ar : link.fr}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* ── Bottom bar ────────────────────────────────────────────── */}
      <div className="border-t border-white/8">
        <div className={cn(
          'container-remo py-5',
          'flex flex-col sm:flex-row items-center justify-between gap-4',
        )}>
          <p className="text-[11px] text-white/28 tracking-[0.01em]">
            © {year} remo.ma
            {' · '}
            {isRTL ? 'جميع الحقوق محفوظة' : 'Tous droits réservés'}
          </p>

          <div className={cn('flex items-center gap-6', isRTL && 'flex-row-reverse')}>
            <Link href="/privacy" className="text-[11px] text-white/28 hover:text-white/60 transition-colors duration-200">
              {isRTL ? 'الخصوصية' : 'Confidentialité'}
            </Link>
            <Link href="/terms" className="text-[11px] text-white/28 hover:text-white/60 transition-colors duration-200">
              {isRTL ? 'الشروط' : 'Conditions'}
            </Link>

            <div className={cn('flex items-center gap-3.5', isRTL && 'flex-row-reverse')}>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="text-white/28 hover:text-white/70 transition-colors duration-200"
              >
                <Instagram size={15} strokeWidth={1.75} />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="text-white/28 hover:text-white/70 transition-colors duration-200"
              >
                <Facebook size={15} strokeWidth={1.75} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
