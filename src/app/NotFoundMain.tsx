'use client';

/**
 * NotFoundMain — the content of the global 404 (app/not-found.tsx), in both
 * languages. A client component without hooks: Next.js puts not-found.tsx in
 * the payload of EVERY page, 5 KB each time; this way it only names this file.
 */

import Link from '@/components/ui/ShopLink';

const COPY = [
  {
    locale:  'fr',
    heading: 'Page introuvable',
    text:    'Cette page n’existe pas ou a été déplacée. Vérifiez l’adresse, ou continuez depuis l’une des pages ci-dessous.',
    home:    'Accueil',
    links:   [['search', 'Rechercher un produit'], ['compatibilite', 'Coques par téléphone'], ['contact', 'Nous contacter']],
    other:   { locale: 'ar', label: 'العربية' },
  },
  {
    locale:  'ar',
    heading: 'الصفحة غير موجودة',
    text:    'هذه الصفحة غير موجودة أو تم نقلها. تحقق من الرابط، أو تابع من إحدى الصفحات أدناه.',
    home:    'الرئيسية',
    links:   [['search', 'البحث عن منتج'], ['compatibilite', 'أغطية حسب الهاتف'], ['contact', 'اتصل بنا']],
    other:   { locale: 'fr', label: 'Français' },
  },
] as const;

export default function NotFoundMain() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-20 text-center">
      <p
        aria-hidden="true"
        className="text-[96px] sm:text-[128px] font-black leading-none select-none text-[var(--color-surface-border)]"
      >
        404
      </p>

      {COPY.map(t => (
        <div key={t.locale} data-only={t.locale} lang={t.locale} dir={t.locale === 'ar' ? 'rtl' : 'ltr'}>
          <h1 className="mt-2 text-[26px] sm:text-[32px] font-black tracking-[-0.02em] text-[var(--color-text-primary)]">
            {t.heading}
          </h1>
          <p className="mx-auto mt-3 max-w-[420px] text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
            {t.text}
          </p>
          <Link
            href={`/${t.locale}`}
            className="mt-8 inline-flex h-11 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--color-primary)] px-6 text-[14px] font-semibold text-white transition-opacity hover:opacity-90"
          >
            {t.home}
          </Link>
          <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[14px]">
            {t.links.map(([path, label]) => (
              <li key={path}>
                <Link
                  href={`/${t.locale}/${path}`}
                  className="font-medium text-[var(--color-text-secondary)] underline-offset-4 hover:text-[var(--color-primary)] hover:underline"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={`/${t.other.locale}`}
            lang={t.other.locale}
            className="mt-10 inline-block text-[13px] text-[var(--color-text-subtle)] hover:text-[var(--color-text-primary)]"
          >
            {t.other.label}
          </Link>
        </div>
      ))}
    </main>
  );
}
