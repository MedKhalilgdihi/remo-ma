import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { locales, localeConfig, type Locale } from '@/i18n/config';
import { Header, Footer, MobileBottomNav, TrustBar } from '@/components/layout';
import FloatingCartButton from '@/components/layout/FloatingCartButton';
import { MoroccoTrustBar } from '@/components/trust';
import SiteSchemas from '@/components/seo/SiteSchemas';

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;

  if (!locales.includes(locale as Locale)) {
    notFound();
  }

  const messages = await getMessages();
  const { dir } = localeConfig[locale as Locale];

  return (
    <NextIntlClientProvider messages={messages}>
      <SiteSchemas locale={locale} />
      <div dir={dir} lang={locale} className="flex flex-col min-h-screen">
        <TrustBar />
        <Header locale={locale} />
        {/* Scrolling trust signals: brand, rating, COD, CMI cert */}
        <MoroccoTrustBar />
        {/*
          pb-[72px] on mobile keeps content clear of the sticky bottom nav.
          Additional 8px breathing room for the FloatingCartButton.
        */}
        <main className="flex-1 pb-[72px] md:pb-0">{children}</main>
        <Footer locale={locale} />
        <MobileBottomNav />
        <FloatingCartButton />
      </div>
    </NextIntlClientProvider>
  );
}
