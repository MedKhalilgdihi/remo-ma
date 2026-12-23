import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { locales, localeConfig, type Locale } from '@/i18n/config';
import { Header, Footer, MobileBottomNav, TrustBar } from '@/components/layout';
import FloatingCartButton from '@/components/layout/FloatingCartButton';
import CompareBar          from '@/components/product/CompareBarLoader';
import WhatsAppFloat       from '@/components/trust/WhatsAppFloat';
import Analytics           from '@/components/analytics/Analytics';
import SiteSchemas from '@/components/seo/SiteSchemas';
import ToastContainer from '@/components/ui/ToastContainer';
import WebVitalsReporter from './web-vitals';
import WebMcpTools from '@/components/agents/WebMcpTools';
import { getCategories, getNavCategories } from '@/lib/woocommerce.server';
import { phoneCategoryLabel, withProducts } from '@/lib/catalog/phone-brands';
import { searchQuickCategories } from '@/lib/search/quick-categories';
import { FALLBACK_QUICK_CATEGORIES } from '@/lib/search/config';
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
// Slugs below EXIST in WooCommerce (checked Dec 2026) — the previous list
// pointed to categories that do not exist (smartphones, coques, audio…).
const FALLBACK_NAV: Category[] = [
  { id: 'f1', slug: 'protection',          name: { fr: 'Protection',             ar: 'الحماية'          }, imageUrl: '' },
  { id: 'f2', slug: 'coques-iphone',       name: { fr: 'Coques iPhone',          ar: 'أغطية آيفون'      }, imageUrl: '' },
  { id: 'f3', slug: 'coques-samsung',      name: { fr: 'Coques Samsung',         ar: 'أغطية سامسونج'    }, imageUrl: '' },
  { id: 'f4', slug: 'pochette-xiaomi',     name: { fr: 'Pochettes Xiaomi',       ar: 'حافظات شاومي'     }, imageUrl: '' },
  { id: 'f5', slug: 'coques-tablette',     name: { fr: 'Coques Tablette',        ar: 'أغطية الأجهزة اللوحية' }, imageUrl: '' },
];

/** Top navigation shows only categories that hold products (WC counts include sub-categories). */
function withStock(categories: Category[]): Category[] {
  return categories.filter(c => c.productCount === undefined || c.productCount > 0);
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;

  if (!locales.includes(locale as Locale)) {
    notFound();
  }

  const messages = await getMessages();
  const { dir } = localeConfig[locale as Locale];

  // Fetch nav categories — two-step: parent:0 first, slug fallback if insufficient.
  // Fallback resolved HERE on the server so SSR HTML == RSC payload → no hydration mismatch.
  const [navCategories, allCategories] = await Promise.all([
    getNavCategories(undefined, { revalidate: 3600 })
      .then((cats) => withStock(cats))
      .then((cats) => cats.length > 0 ? cats : FALLBACK_NAV)
      .catch(() => FALLBACK_NAV),
    getCategories({ per_page: 100 }, { revalidate: 3600 }).catch(() => [] as Category[]),
  ]);

  // Footer "Par marque": every phone-brand category that holds products —
  // a link to each brand hub from every page of the site
  const brandCategories = withProducts(allCategories)
    .filter(cat => phoneCategoryLabel(cat, 'fr').isPhoneBrand);

  // Search dropdown "Catégories" chips: the biggest categories that hold
  // products, from the same WooCommerce list (fallback if it is unreachable)
  const liveSearchCategories = searchQuickCategories(allCategories);
  const searchCategories = liveSearchCategories.length > 0
    ? liveSearchCategories
    : [...FALLBACK_QUICK_CATEGORIES];

  return (
    <NextIntlClientProvider messages={messages}>
      {/* Set lang on <html> dynamically per locale — critical for screen readers + SEO */}
      <script
        dangerouslySetInnerHTML={{
          __html: `document.documentElement.lang="${locale}";document.documentElement.dir="${dir}";`,
        }}
      />
      {/* Read-only WebMCP search tool for in-browser AI agents (inline, before hydration) */}
      <WebMcpTools />
      <Analytics />
      <SiteSchemas locale={locale} />
      <div dir={dir} lang={locale} className="flex flex-col min-h-screen overflow-x-hidden">
        {/* Skip-to-content — WCAG 2.4.1 bypass block */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[9999] focus:px-4 focus:py-2 focus:rounded-[var(--radius-md)] focus:bg-[var(--color-cta)] focus:text-white focus:text-sm focus:font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--color-primary)]"
        >
          {locale === 'ar' ? 'انتقل إلى المحتوى الرئيسي' : 'Aller au contenu principal'}
        </a>
        <TrustBar />
        <Header locale={locale} navCategories={navCategories} searchCategories={searchCategories} />
        <main id="main-content" className="flex-1 pb-[72px] md:pb-0">{children}</main>
        <Footer locale={locale} brandCategories={brandCategories} />
        <MobileBottomNav />
        <FloatingCartButton />
        {/* Hidden until NEXT_PUBLIC_WHATSAPP_NUMBER is set */}
        <WhatsAppFloat />
        <CompareBar />
        <ToastContainer />
        <WebVitalsReporter />
      </div>
    </NextIntlClientProvider>
  );
}
