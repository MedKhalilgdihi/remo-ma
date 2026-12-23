/**
 * Footer — light, honest footer.
 *
 * RSC (no client JS). Every link points to a route that exists:
 * the previous footer linked to /new, /shipping, /returns, /faq,
 * /contact, /privacy, /terms and Mode/Maison/Beauté — all 404.
 * No newsletter form (it did nothing) and no social icons unless real
 * profile URLs are configured (NEXT_PUBLIC_INSTAGRAM_URL / _FACEBOOK_URL).
 */

import Link from 'next/link';
import { Instagram, Facebook } from 'lucide-react';
import {
  STORE_IDENTITY,
  DELIVERY_DAYS_TYPICAL,
  RETURN_WINDOW_DAYS,
  getPublicWhatsAppNumber,
  daysFr,
  withinDaysAr,
} from '@/lib/geo/facts';
import { phoneCategoryLabel } from '@/lib/catalog/phone-brands';
import type { Category } from '@/types';

interface FooterProps {
  locale: string;
  /** Phone-brand categories that hold products (from the layout), biggest first */
  brandCategories?: Category[];
}

interface FooterLink {
  href: string;
  fr:   string;
  ar:   string;
  /** HTML link type (WHATWG): lets agents recognise legal pages in any language */
  rel?: 'privacy-policy' | 'terms-of-service';
}

// Category slugs verified against WooCommerce (Dec 2026).
const SHOP_LINKS: FooterLink[] = [
  { href: '/category/protection',          fr: 'Toutes les protections', ar: 'كل منتجات الحماية' },
  { href: '/category/coques-tablette',     fr: 'Coques Tablette',        ar: 'أغطية الأجهزة اللوحية' },
  { href: '/deals',                        fr: 'Promotions',             ar: 'العروض' },
  { href: '/plan-du-site',                 fr: 'Plan du site',           ar: 'خريطة الموقع' },
];

/** Used when WooCommerce is unreachable — slugs verified Dec 2026 */
const FALLBACK_BRANDS: FooterLink[] = [
  { href: '/category/coques-iphone',   fr: 'Coques iPhone',    ar: 'أغطية آيفون' },
  { href: '/category/coques-samsung',  fr: 'Coques Samsung',   ar: 'أغطية سامسونج' },
  { href: '/category/pochette-xiaomi', fr: 'Pochette Xiaomi',  ar: 'حافظات شاومي' },
];

// "#about" and "#terms" point at the top of those pages (ids there). Agents
// that look for an about / terms link by English keywords in the URL found
// neither the French slugs nor rel="terms-of-service" (Hostinger "Visibilité
// de l'IA", Dec 2026: "No link found for: about, terms"); a fragment adds the
// word without a new URL, a redirect or a slug change.
const HELP_LINKS: FooterLink[] = [
  { href: '/livraison',    fr: 'Livraison et frais',     ar: 'التوصيل والرسوم' },
  { href: '/track-order',  fr: 'Suivi de commande',      ar: 'تتبع طلبي' },
  { href: '#faq',          fr: 'Questions fréquentes',   ar: 'الأسئلة الشائعة' }, // → /fr#faq (homepage FAQ)
  { href: '/compatibilite', fr: 'Coques par téléphone',  ar: 'أغطية حسب الهاتف' },
  { href: '/a-propos#about', fr: 'À propos de Remo.ma',  ar: 'من نحن' },
  { href: '/confidentialite', fr: 'Confidentialité',     ar: 'سياسة الخصوصية', rel: 'privacy-policy' },
  { href: '/conditions-generales#terms', fr: 'Conditions générales de vente', ar: 'شروط البيع', rel: 'terms-of-service' },
];

function validUrl(value: string | undefined): string | null {
  if (!value) return null;
  return /^https:\/\/(www\.)?(instagram|facebook)\.com\/[^/\s]+/i.test(value) ? value : null;
}

export default function Footer({ locale, brandCategories = [] }: FooterProps) {
  const isAr = locale === 'ar';
  const year = new Date().getFullYear();
  const t    = DELIVERY_DAYS_TYPICAL;

  const brandLinks: FooterLink[] = brandCategories.length
    ? brandCategories.slice(0, 16).map(cat => ({
        href: `/category/${cat.slug}`,
        fr:   phoneCategoryLabel(cat, 'fr').title,
        ar:   phoneCategoryLabel(cat, 'ar').title,
      }))
    : FALLBACK_BRANDS;

  const whatsapp  = getPublicWhatsAppNumber();
  const instagram = validUrl(process.env.NEXT_PUBLIC_INSTAGRAM_URL);
  const facebook  = validUrl(process.env.NEXT_PUBLIC_FACEBOOK_URL);

  const linkClass = 'text-[13.5px] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors duration-150';
  const headClass = 'mb-4 text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--color-text-primary)]';

  return (
    <footer
      dir={isAr ? 'rtl' : 'ltr'}
      className="mt-auto border-t border-[var(--color-surface-border)] bg-[var(--color-surface-warm)]"
    >
      <div className="container-remo pb-10 pt-12 sm:pt-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.2fr_1.5fr_1fr_1fr_1fr] lg:gap-10">

          {/* Brand + promise */}
          <div className="max-w-[340px]">
            <Link href={`/${locale}`} className="inline-block" aria-label="Remo.ma">
              <span className="text-[26px] font-black leading-none tracking-[-0.04em] text-[var(--color-text-primary)]">
                remo<span className="text-[var(--color-accent)]">.ma</span>
              </span>
            </Link>
            <p className="mt-4 text-[13.5px] leading-[1.7] text-[var(--color-text-secondary)]">
              {isAr
                ? `أغطية وحافظات وإكسسوارات للهواتف، توصيل لكل المدن المغربية خلال ${t.min} إلى ${t.max} أيام والدفع عند الاستلام.`
                : `Coques, pochettes et accessoires pour smartphone, livrés partout au Maroc en ${t.min} à ${t.max} jours, paiement à la livraison.`}
            </p>
          </div>

          {/* Brands — one link per phone-brand category that holds products */}
          <nav aria-label={isAr ? 'حسب الماركة' : 'Par marque'}>
            <p className={headClass}>{isAr ? 'حسب الماركة' : 'Par marque'}</p>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-3">
              {brandLinks.map(link => (
                <li key={link.href}>
                  <Link href={`/${locale}${link.href}`} className={linkClass}>
                    {isAr ? link.ar : link.fr}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Shop */}
          <nav aria-label={isAr ? 'المتجر' : 'Boutique'}>
            <p className={headClass}>{isAr ? 'المتجر' : 'Boutique'}</p>
            <ul className="flex flex-col gap-3">
              {SHOP_LINKS.map(link => (
                <li key={link.href}>
                  <Link href={`/${locale}${link.href}`} className={linkClass}>
                    {isAr ? link.ar : link.fr}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Help */}
          <nav aria-label={isAr ? 'المساعدة' : 'Aide'}>
            <p className={headClass}>{isAr ? 'المساعدة' : 'Aide'}</p>
            <ul className="flex flex-col gap-3">
              {HELP_LINKS.map(link => (
                <li key={link.href}>
                  <Link href={`/${locale}${link.href}`} rel={link.rel} className={linkClass}>
                    {isAr ? link.ar : link.fr}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact + guarantees */}
          <div>
            <p className={headClass}>{isAr ? 'تواصل معنا' : 'Contact'}</p>
            <ul className="flex flex-col gap-3">
              <li>
                <Link href={`/${locale}/contact`} className={linkClass}>
                  {isAr ? 'اتصل بنا' : 'Nous contacter'}
                </Link>
              </li>
              <li>
                <a href={`mailto:${STORE_IDENTITY.email}`} className={linkClass}>
                  {STORE_IDENTITY.email}
                </a>
              </li>
              {whatsapp && (
                <li>
                  <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    WhatsApp
                  </a>
                </li>
              )}
              <li className="text-[13px] leading-relaxed text-[var(--color-text-muted)]">
                {isAr
                  ? `الدفع عند الاستلام · إرجاع مجاني ${withinDaysAr(RETURN_WINDOW_DAYS)}`
                  : `Paiement à la livraison · Retour gratuit sous ${daysFr(RETURN_WINDOW_DAYS)}`}
              </li>
            </ul>

            {(instagram || facebook) && (
              <div className="mt-5 flex items-center gap-3">
                {instagram && (
                  <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"
                     className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-surface-border)] bg-white text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
                    <Instagram size={16} strokeWidth={1.75} />
                  </a>
                )}
                {facebook && (
                  <a href={facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook"
                     className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-surface-border)] bg-white text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
                    <Facebook size={16} strokeWidth={1.75} />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[var(--color-surface-border)] pt-6 text-[12.5px] text-[var(--color-text-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {STORE_IDENTITY.name} · {isAr ? 'جميع الحقوق محفوظة' : 'Tous droits réservés'}</p>
          <p>{isAr ? 'متجر مغربي على الإنترنت' : 'Boutique en ligne au Maroc'}</p>
        </div>
      </div>
    </footer>
  );
}
