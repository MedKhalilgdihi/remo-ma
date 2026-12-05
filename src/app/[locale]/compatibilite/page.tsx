/**
 * /[locale]/compatibilite
 * ─────────────────────────────────────────────────────────────────────────────
 * Compatibility hub — lists all devices with links to their landing pages.
 *
 * SEO purpose: internal linking hub that distributes PageRank to all
 * device-specific compatibility pages. Also indexed as a CollectionPage
 * by Google, Perplexity, and Bing for generic queries like:
 *   "accessoires téléphone maroc"
 *   "guide compatibilité coques maroc"
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DEVICE_ENTITIES, ECOSYSTEMS } from '@/lib/knowledge/EntityGraph';
import JsonLd from '@/components/seo/JsonLd';
import Breadcrumb from '@/components/ui/Breadcrumb';
import { SITE_URL } from '@/lib/seo/schemas';

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';

  const titleFr = 'Guide de compatibilité téléphone — Remo.ma';
  const titleAr = 'دليل توافق الهواتف — ريمو.ما';
  const descFr  = "Trouvez les meilleures coques, chargeurs et accessoires compatibles avec votre téléphone au Maroc. Guide complet pour Samsung Galaxy, iPhone, Xiaomi et plus.";
  const descAr  = "اعثر على أفضل الأغطية والشواحن والإكسسوارات المتوافقة مع هاتفك في المغرب. دليل شامل لأجهزة سامسونغ وآيفون وشاومي والمزيد.";

  return {
    title:       isAr ? titleAr : titleFr,
    description: isAr ? descAr  : descFr,
    alternates: {
      canonical: `${SITE_URL}/${locale}/compatibilite`,
      languages: {
        fr: `${SITE_URL}/fr/compatibilite`,
        ar: `${SITE_URL}/ar/compatibilite`,
      },
    },
  };
}

// ── Schema ────────────────────────────────────────────────────────────────────

function buildHubSchema(locale: string) {
  const isAr = locale === 'ar';
  return {
    '@context': 'https://schema.org',
    '@type':    'CollectionPage',
    '@id':      `${SITE_URL}/${locale}/compatibilite#page`,
    name: isAr
      ? 'دليل توافق الهواتف — ريمو.ما'
      : 'Guide de compatibilité téléphone — Remo.ma',
    url:    `${SITE_URL}/${locale}/compatibilite`,
    hasPart: DEVICE_ENTITIES.map(d => ({
      '@type': 'WebPage',
      name:    isAr ? d.nameAr : d.nameFr,
      url:     `${SITE_URL}/${locale}/compatibilite/${d.id}`,
    })),
  };
}

// ── Brand icons ───────────────────────────────────────────────────────────────

const BRAND_ICONS: Record<string, string> = {
  samsung: '🌌',
  apple:   '🍎',
  xiaomi:  '🔴',
  huawei:  '🔷',
  oppo:    '🟢',
  google:  '🔵',
};

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function CompatibiliteHubPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isAr = locale === 'ar';

  // Group devices by ecosystem/brand
  const ecosystemGroups = ECOSYSTEMS.map(eco => ({
    eco,
    devices: DEVICE_ENTITIES.filter(d => d.ecosystem === eco.id),
  })).filter(g => g.devices.length > 0);

  const breadcrumbs = [
    { label: isAr ? 'الرئيسية'     : 'Accueil',         href: `/${locale}` },
    { label: isAr ? 'دليل التوافق' : 'Compatibilité' },
  ];

  return (
    <>
      <JsonLd id="schema-compat-hub" schema={buildHubSchema(locale)} />

      <div className="bg-white min-h-screen">
        <div className="container-remo py-6 sm:py-10" dir={isAr ? 'rtl' : 'ltr'}>

          <Breadcrumb items={breadcrumbs} isRTL={isAr} className="mb-6" />

          {/* Header */}
          <div className={cn('mb-8', isAr && 'text-right')}>
            <h1 className="text-[24px] sm:text-[30px] font-extrabold text-[var(--color-text-primary)] leading-[1.2] mb-3">
              {isAr
                ? 'دليل التوافق — إكسسوارات حسب الهاتف'
                : 'Guide de compatibilité — Accessoires par téléphone'}
            </h1>
            <p className="text-[14px] text-[var(--color-text-muted)] leading-[1.7] max-w-[600px]">
              {isAr
                ? 'اختر هاتفك لاكتشاف جميع الإكسسوارات المتوافقة معه — أغطية وشواحن وسماعات وأكثر، مع توصيل سريع في المغرب.'
                : 'Choisissez votre téléphone pour découvrir tous les accessoires compatibles — coques, chargeurs, écouteurs et plus, avec livraison rapide au Maroc.'}
            </p>
          </div>

          {/* Grouped by ecosystem */}
          <div className="space-y-10">
            {ecosystemGroups.map(({ eco, devices }) => (
              <section key={eco.id}>
                {/* Ecosystem header */}
                <div className={cn('flex items-center gap-3 mb-4', isAr && 'flex-row-reverse')}>
                  <span
                    className="text-2xl"
                    aria-hidden="true"
                  >
                    {BRAND_ICONS[eco.brandSlug] ?? '📱'}
                  </span>
                  <div className={isAr ? 'text-right' : ''}>
                    <h2 className="text-[16px] font-bold text-[var(--color-text-primary)]">
                      {isAr ? eco.nameAr : eco.nameFr}
                    </h2>
                    <p className="text-[11.5px] text-[var(--color-text-muted)]">
                      {isAr ? eco.taglineAr : eco.taglineFr}
                    </p>
                  </div>
                </div>

                {/* Device cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {devices.map(device => {
                    const dName = isAr ? device.nameAr : device.nameFr;
                    const href  = `/${locale}/compatibilite/${device.id}`;
                    return (
                      <Link
                        key={device.id}
                        href={href}
                        className={cn(
                          'group flex items-center gap-3',
                          'rounded-[var(--radius-lg)] border border-[var(--color-surface-border)]',
                          'bg-[var(--color-surface-warm)] hover:bg-white hover:shadow-md',
                          'hover:border-[var(--color-text-primary)]',
                          'transition-all duration-200 p-4',
                          isAr && 'flex-row-reverse',
                        )}
                      >
                        {/* Device icon */}
                        <div
                          className={cn(
                            'w-11 h-11 rounded-xl flex-none',
                            'bg-white border border-[var(--color-surface-border)]',
                            'flex items-center justify-center text-xl',
                          )}
                          aria-hidden="true"
                        >
                          📱
                        </div>

                        {/* Name + meta */}
                        <div className={cn('flex-1 min-w-0', isAr && 'text-right')}>
                          <p className="text-[13px] font-bold text-[var(--color-text-primary)] leading-[1.3]">
                            {dName}
                          </p>
                          {device.priceRange && (
                            <p className="text-[11px] text-[var(--color-text-subtle)] mt-0.5 capitalize">
                              {device.priceRange}
                            </p>
                          )}
                        </div>

                        <ChevronRight
                          size={15}
                          className={cn(
                            'text-[var(--color-text-muted)] flex-none',
                            'group-hover:text-[var(--color-text-primary)] transition-colors',
                            isAr && 'rotate-180',
                          )}
                          aria-hidden="true"
                        />
                      </Link>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

        </div>
      </div>
    </>
  );
}
