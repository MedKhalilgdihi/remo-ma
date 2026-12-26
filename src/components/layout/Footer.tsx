/**
 * Footer (server part) — the brand links and the year, then FooterView.
 *
 * Every link points to a route that exists: the previous footer linked to /new,
 * /shipping, /returns, /faq, /contact, /privacy, /terms and Mode/Maison/Beauté,
 * all 404. No newsletter form (it did nothing) and no social icons unless real
 * profile URLs exist (STORE_CONTACTS in lib/geo/facts.ts).
 */

import FooterView, { type FooterBrand } from '@/components/layout/FooterView';
import { phoneCategoryLabel } from '@/lib/catalog/phone-brands';
import type { Category } from '@/types';

interface FooterProps {
  locale: string;
  /** Phone-brand categories that hold products (from the layout), biggest first */
  brandCategories?: Category[];
}

/** Used when WooCommerce is unreachable — slugs verified Dec 2026 */
const FALLBACK_BRANDS = [
  { slug: 'coques-iphone',   fr: 'Coques iPhone',   ar: 'أغطية آيفون' },
  { slug: 'coques-samsung',  fr: 'Coques Samsung',  ar: 'أغطية سامسونج' },
  { slug: 'pochette-xiaomi', fr: 'Pochette Xiaomi', ar: 'حافظات شاومي' },
];

export default function Footer({ locale, brandCategories = [] }: FooterProps) {
  const brands: FooterBrand[] = brandCategories.length
    ? brandCategories.slice(0, 16).map(cat => ({ slug: cat.slug, label: phoneCategoryLabel(cat, locale).title }))
    : FALLBACK_BRANDS.map(b => ({ slug: b.slug, label: locale === 'ar' ? b.ar : b.fr }));

  return <FooterView locale={locale} brands={brands} year={new Date().getFullYear()} />;
}
