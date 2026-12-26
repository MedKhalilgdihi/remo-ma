import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from '@/components/ui/ShopLink';
import { BookOpen } from 'lucide-react';
import { getAllGuides } from '@/lib/eeat/guides';
import { GuideCard } from '@/components/eeat';
import JsonLd from '@/components/seo/JsonLd';
import { buildGuideListSchema } from '@/lib/seo/eeat-schemas';
import { SITE_URL } from '@/lib/seo/schemas';

export const revalidate = 86400; // 24h — guides updated infrequently

// ── Metadata ──────────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';

  return {
    title: {
      absolute: isAr
        ? 'أدلة الشراء — خبراء Remo.ma'
        : "Guides d'achat — Experts Remo.ma",
    },
    description: isAr
      ? 'أدلة شراء مفصّلة بقلم خبراء مغاربة: أفضل هاتف، لابتوب، سماعات في المغرب 2025'
      : "Guides d'achat détaillés par nos experts marocains : meilleur smartphone, laptop, écouteurs au Maroc 2025",
    alternates: {
      canonical: `https://remo.ma/${locale}/guide`,
      languages: { fr: '/fr/guide', ar: '/ar/guide' },
    },
    openGraph: {
      title: isAr ? 'أدلة الشراء — Remo.ma' : "Guides d'achat — Remo.ma",
      type:  'website',
      url:   `${SITE_URL}/${locale}/guide`,
    },
  };
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function GuidesIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isAr  = locale === 'ar';
  const guides = getAllGuides();
  // No published guide (lib/eeat/guides.ts): an empty hub is a thin page —
  // answer 404 so Google drops the URL instead of indexing an empty list.
  if (!guides.length) notFound();

  const listSchema = buildGuideListSchema(guides, locale);

  const breadcrumbItems = [
    { label: isAr ? 'الرئيسية' : 'Accueil', href: `/${locale}` },
    { label: isAr ? 'أدلة الشراء' : "Guides d'achat" },
  ];

  return (
    <>
      <JsonLd id="schema-guide-list" schema={listSchema} />

      <div className="bg-white min-h-screen">
        <div className="container-remo py-8 sm:py-12">

          {/* Breadcrumb */}
          <nav aria-label="breadcrumb" className="mb-6 text-[12px] text-[var(--color-text-subtle)]" dir={isAr ? 'rtl' : 'ltr'}>
            {breadcrumbItems.map((item, i) => (
              <span key={i}>
                {i > 0 && <span className="mx-1.5">/</span>}
                {item.href ? (
                  <Link href={item.href} className="hover:text-[var(--color-primary)]">{item.label}</Link>
                ) : (
                  <span className="text-[var(--color-text-primary)] font-semibold">{item.label}</span>
                )}
              </span>
            ))}
          </nav>

          {/* Hero header */}
          <div className="mb-10" dir={isAr ? 'rtl' : 'ltr'}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center">
                <BookOpen size={20} className="text-[var(--color-primary)]" />
              </div>
              <span className="text-[12px] font-bold text-[var(--color-primary)] uppercase tracking-wider">
                {isAr ? 'خبراء Remo.ma' : 'Experts Remo.ma'}
              </span>
            </div>
            <h1 className="text-[28px] sm:text-[36px] font-black text-[var(--color-text-primary)] mb-3">
              {isAr ? 'أدلة الشراء' : "Guides d'achat"}
            </h1>
            <p className="text-[16px] text-[var(--color-text-secondary)] max-w-[600px] leading-relaxed">
              {isAr
                ? 'اختاروا بثقة بفضل تحليلات خبرائنا المغاربة. كل دليل مُختبَر في ظروف حقيقية، مُحدَّث بانتظام، بالعربية والفرنسية.'
                : 'Choisissez en confiance grâce aux analyses de nos experts marocains. Chaque guide est testé en conditions réelles, mis à jour régulièrement, en français et arabe.'}
            </p>
          </div>

          {/* Guides grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {guides.map(guide => (
              <GuideCard key={guide.slug} guide={guide} locale={locale} />
            ))}
          </div>

          {/* Editorial note */}
          <div
            className="mt-12 p-5 rounded-[var(--radius-xl)] bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]"
            dir={isAr ? 'rtl' : 'ltr'}
          >
            <h2 className="text-[15px] font-bold text-[var(--color-text-primary)] mb-2">
              {isAr ? 'معايير تحريرنا' : 'Notre charte éditoriale'}
            </h2>
            <p className="text-[13px] text-[var(--color-text-secondary)] leading-relaxed">
              {isAr
                ? 'جميع أدلتنا مكتوبة بواسطة خبراء مغاربة متخصصين، مستقلة عن أي علاقة تجارية مع الشركات المصنعة. نختبر المنتجات بأموالنا الخاصة أو نشتريها بأسعار السوق. آراؤنا تعكس تجربة حقيقية في ظروف المغرب.'
                : "Tous nos guides sont rédigés par des experts marocains spécialisés, indépendants de toute relation commerciale avec les fabricants. Nous testons les produits avec nos fonds propres ou les achetons aux prix du marché. Nos avis reflètent une expérience réelle dans les conditions du Maroc."}
            </p>
          </div>

        </div>
      </div>
    </>
  );
}
