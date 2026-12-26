'use client';

/**
 * FooterView — light, honest footer.
 *
 * 'use client' only to keep pages light: a server component is sent twice
 * (HTML and React data), this one only as HTML. Its code is small and cached
 * for the whole site. The year comes from the server: a page stored on 31
 * December must match what the browser draws on 1 January.
 */

import Link from '@/components/ui/ShopLink';
import { Instagram, Facebook } from 'lucide-react';
import {
  STORE_IDENTITY,
  DELIVERY_DAYS_TYPICAL,
  RETURN_WINDOW_DAYS,
  getPublicWhatsAppNumber,
  getSocialLinks,
  daysFr,
  withinDaysAr,
} from '@/lib/geo/facts';
import RemoLogo from '@/components/ui/RemoLogo';

export interface FooterBrand { slug: string; label: string }

interface FooterLink {
  href: string;
  fr:   string;
  ar:   string;
  /** HTML link type (WHATWG): lets agents recognise legal pages in any language */
  rel?: 'privacy-policy' | 'terms-of-service';
}

// After the departments (live WooCommerce categories, from Footer.tsx)
const SHOP_LINKS: FooterLink[] = [
  { href: '/deals',                        fr: 'Promotions',             ar: 'العروض' },
  { href: '/plan-du-site',                 fr: 'Plan du site',           ar: 'خريطة الموقع' },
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

export default function FooterView({ locale, brands, departments, year }: {
  locale: string;
  brands: FooterBrand[];
  /** Top-level categories that hold products */
  departments: FooterBrand[];
  year:   number;
}) {
  const isAr = locale === 'ar';
  const t    = DELIVERY_DAYS_TYPICAL;

  const whatsapp  = getPublicWhatsAppNumber();
  const { instagram, facebook } = getSocialLinks();

  return (
    <footer
      dir={isAr ? 'rtl' : 'ltr'}
      className="mt-auto border-t border-[var(--color-surface-border)] bg-[var(--color-surface-warm)]"
    >
      <div className="container-remo pb-10 pt-12 sm:pt-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.2fr_1.5fr_1fr_1fr_1fr] lg:gap-10">

          {/* Brand + promise */}
          <div className="max-w-[340px]">
            <Link href={`/${locale}`} className="inline-block" aria-label={isAr ? 'ريمو.ما' : 'Remo.ma'}>
              <RemoLogo locale={locale} size="footer" reuse />
            </Link>
            <p className="mt-4 text-[13.5px] leading-[1.7] text-[var(--color-text-secondary)]">
              {isAr
                ? `إكسسوارات للهاتف والحاسوب والصوت والألعاب والسيارة، توصيل لكل المدن المغربية خلال ${t.min} إلى ${t.max} أيام والدفع عند الاستلام.`
                : `Accessoires pour téléphone, PC, audio, gaming et voiture, livrés partout au Maroc en ${t.min} à ${t.max} jours, paiement à la livraison.`}
            </p>
          </div>

          {/* Brands — one link per phone-brand category that holds products */}
          <nav aria-label={isAr ? 'حسب الماركة' : 'Par marque'}>
            <p className="ft-title">{isAr ? 'حسب الماركة' : 'Par marque'}</p>
            <ul className="ft-links grid grid-cols-2 gap-x-4 gap-y-3">
              {brands.map(brand => (
                <li key={brand.slug}>
                  <Link href={`/${locale}/category/${brand.slug}`}>{brand.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Shop */}
          <nav aria-label={isAr ? 'المتجر' : 'Boutique'}>
            <p className="ft-title">{isAr ? 'المتجر' : 'Boutique'}</p>
            <ul className="ft-links flex flex-col gap-3">
              {departments.map(department => (
                <li key={department.slug}>
                  <Link href={`/${locale}/category/${department.slug}`}>{department.label}</Link>
                </li>
              ))}
              {SHOP_LINKS.map(link => (
                <li key={link.href}>
                  <Link href={`/${locale}${link.href}`}>
                    {isAr ? link.ar : link.fr}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Help */}
          <nav aria-label={isAr ? 'المساعدة' : 'Aide'}>
            <p className="ft-title">{isAr ? 'المساعدة' : 'Aide'}</p>
            <ul className="ft-links flex flex-col gap-3">
              {HELP_LINKS.map(link => (
                <li key={link.href}>
                  <Link href={`/${locale}${link.href}`} rel={link.rel}>
                    {isAr ? link.ar : link.fr}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact + guarantees */}
          <div>
            <p className="ft-title">{isAr ? 'تواصل معنا' : 'Contact'}</p>
            <ul className="ft-links flex flex-col gap-3">
              <li>
                <Link href={`/${locale}/contact`}>
                  {isAr ? 'اتصل بنا' : 'Nous contacter'}
                </Link>
              </li>
              <li>
                <a href={`mailto:${STORE_IDENTITY.email}`}>
                  {STORE_IDENTITY.email}
                </a>
              </li>
              {whatsapp && (
                <li>
                  <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">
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
