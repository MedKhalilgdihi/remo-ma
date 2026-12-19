/**
 * Global 404 — any URL that matches no page (/fr/xyz, /xyz, /wp-admin…).
 *
 * Answers a real 404 with a page of its own. It used to call redirect('/ar'):
 * the response carried "Location: /ar" and a client-side redirect, so a
 * browser or a rendering agent landed on the Arabic homepage (200) instead of
 * a 404, and French visitors were sent to Arabic. Hostinger's AI visibility
 * check failed on it (Dec 2026: "A non-existent URL did not return a 404").
 *
 * Rendered inside the root layout only (no header/footer: those belong to
 * app/[locale]/layout.tsx). Language: the x-next-intl-locale header that the
 * middleware sets for /fr/… and /ar/…; French otherwise. Next adds
 * <meta name="robots" content="noindex"> itself.
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import { headers } from 'next/headers';

const COPY = {
  fr: {
    title:   'Page introuvable', // + " | Remo.ma" (root layout template)
    heading: 'Page introuvable',
    text:    'Cette page n’existe pas ou a été déplacée. Vérifiez l’adresse, ou continuez depuis l’une des pages ci-dessous.',
    home:    'Accueil',
    search:  'Rechercher un produit',
    phones:  'Coques par téléphone',
    contact: 'Nous contacter',
    other:   { href: '/ar', label: 'العربية' },
  },
  ar: {
    title:   'الصفحة غير موجودة',
    heading: 'الصفحة غير موجودة',
    text:    'هذه الصفحة غير موجودة أو تم نقلها. تحقق من الرابط، أو تابع من إحدى الصفحات أدناه.',
    home:    'الرئيسية',
    search:  'البحث عن منتج',
    phones:  'أغطية حسب الهاتف',
    contact: 'اتصل بنا',
    other:   { href: '/fr', label: 'Français' },
  },
} as const;

async function requestLocale(): Promise<'fr' | 'ar'> {
  return (await headers()).get('x-next-intl-locale') === 'ar' ? 'ar' : 'fr';
}

export async function generateMetadata(): Promise<Metadata> {
  return { title: COPY[await requestLocale()].title };
}

export default async function GlobalNotFound() {
  const locale = await requestLocale();
  const t = COPY[locale];

  const links = [
    { href: `/${locale}/search`,        label: t.search },
    { href: `/${locale}/compatibilite`, label: t.phones },
    { href: `/${locale}/contact`,       label: t.contact },
  ];

  return (
    <main
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      className="flex flex-1 flex-col items-center justify-center px-6 py-20 text-center"
    >
      <Link
        href={`/${locale}`}
        className="mb-10 text-[20px] font-black tracking-[-0.02em] text-[var(--color-text-primary)]"
      >
        Remo<span className="text-[var(--color-primary)]">.ma</span>
      </Link>

      <p
        aria-hidden="true"
        className="text-[96px] sm:text-[128px] font-black leading-none select-none text-[var(--color-surface-border)]"
      >
        404
      </p>

      <h1 className="mt-2 text-[26px] sm:text-[32px] font-black tracking-[-0.02em] text-[var(--color-text-primary)]">
        {t.heading}
      </h1>
      <p className="mt-3 max-w-[420px] text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
        {t.text}
      </p>

      <Link
        href={`/${locale}`}
        className="mt-8 inline-flex h-11 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--color-primary)] px-6 text-[14px] font-semibold text-white transition-opacity hover:opacity-90"
      >
        {t.home}
      </Link>

      <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[14px]">
        {links.map(link => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="font-medium text-[var(--color-text-secondary)] underline-offset-4 hover:text-[var(--color-primary)] hover:underline"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>

      <Link
        href={t.other.href}
        lang={locale === 'ar' ? 'fr' : 'ar'}
        className="mt-10 text-[13px] text-[var(--color-text-subtle)] hover:text-[var(--color-text-primary)]"
      >
        {t.other.label}
      </Link>
    </main>
  );
}
