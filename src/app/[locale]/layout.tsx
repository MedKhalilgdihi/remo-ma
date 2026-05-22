import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { locales, localeConfig, type Locale } from '@/i18n/config';
import { Header, Footer, MobileBottomNav, TrustBar } from '@/components/layout';
import FloatingCartButton from '@/components/layout/FloatingCartButton';
import { MoroccoTrustBar } from '@/components/trust';
import SiteSchemas from '@/components/seo/SiteSchemas';
import { getCategories } from '@/lib/woocommerce.server';
import type { Category } from '@/types';

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

// Fallback nav categories — used server-side when WooCommerce is unreachable.
// Keeping fallback on the SERVER ensures SSR HTML and RSC payload always agree.
const FALLBACK_NAV: Category[] = [
  { id: 'f1', slug: 'electronique',  name: { fr: 'Électronique',   ar: 'الإلكترونيات' }, imageUrl: '' },
  { id: 'f2', slug: 'mode',          name: { fr: 'Mode',           ar: 'الأزياء'       }, imageUrl: '' },
  { id: 'f3', slug: 'maison',        name: { fr: 'Maison & Déco',  ar: 'المنزل'        }, imageUrl: '' },
  { id: 'f4', slug: 'beaute',        name: { fr: 'Beauté',         ar: 'الجمال'        }, imageUrl: '' },
  { id: 'f5', slug: 'sport',         name: { fr: 'Sport',          ar: 'الرياضة'       }, imageUrl: '' },
  { id: 'f6', slug: 'enfants',       name: { fr: 'Enfants',        ar: 'الأطفال'       }, imageUrl: '' },
  { id: 'f7', slug: 'informatique',  name: { fr: 'Informatique',   ar: 'الكمبيوتر'     }, imageUrl: '' },
];

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;

  if (!locales.includes(locale as Locale)) {
    notFound();
  }

  const messages = await getMessages();
  const { dir } = localeConfig[locale as Locale];

  // Fetch nav categories from WooCommerce (top-level only, cached 1h).
  // Fallback resolved HERE on the server so SSR HTML == RSC payload → no hydration mismatch.
  const raw = await getCategories(
    { per_page: 20, parent: 0, orderby: 'id', order: 'asc', hide_empty: false } as Parameters<typeof getCategories>[0],
    { revalidate: 3600 },
  ).catch(() => [] as Category[]);

  const navCategories: Category[] = raw.length > 0 ? raw : FALLBACK_NAV;

  return (
    <NextIntlClientProvider messages={messages}>
      <SiteSchemas locale={locale} />
      <div dir={dir} lang={locale} className="flex flex-col min-h-screen">
        <TrustBar />
        <Header locale={locale} navCategories={navCategories} />
        <MoroccoTrustBar />
        <main className="flex-1 pb-[72px] md:pb-0">{children}</main>
        <Footer locale={locale} />
        <MobileBottomNav />
        <FloatingCartButton />
      </div>
    </NextIntlClientProvider>
  );
}
