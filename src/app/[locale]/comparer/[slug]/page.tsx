import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, Scale } from 'lucide-react';
import { getComparison, getAllComparisons } from '@/lib/eeat/comparisons';
import { getExpert } from '@/lib/eeat/experts';
import { ExpertCard, ComparisonTable, EditorialBadge } from '@/components/eeat';
import JsonLd from '@/components/seo/JsonLd';
import {
  buildComparisonArticleSchema,
  buildGuideBreadcrumbSchema,
} from '@/lib/seo/eeat-schemas';
import { SITE_URL } from '@/lib/seo/schemas';
import { buildBreadcrumbSchema } from '@/lib/seo/schemas';

// Rendered per request (like product pages): with no published entry,
// generateStaticParams is empty and an on-demand static render of the
// 404 failed on next-intl's request headers (HTTP 500 instead of 404).
export const revalidate = 0;

// ── Static params ─────────────────────────────────────────────────────────────

export function generateStaticParams() {
  return getAllComparisons().flatMap(c => [
    { locale: 'fr', slug: c.slug },
    { locale: 'ar', slug: c.slug },
  ]);
}

// ── Metadata ──────────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const comparison = getComparison(slug);
  if (!comparison) return { title: 'Comparatif introuvable' };

  const isAr  = locale === 'ar';
  const title = isAr ? comparison.metaTitle.ar : comparison.metaTitle.fr;
  const desc  = isAr ? comparison.metaDesc.ar  : comparison.metaDesc.fr;

  return {
    title,
    description: desc,
    openGraph: {
      title,
      description: desc,
      images:      [{ url: `${SITE_URL}${comparison.image}`, width: 1200, height: 630 }],
      type:        'article',
      publishedTime: comparison.publishedAt,
      modifiedTime:  comparison.updatedAt,
    },
    alternates: {
      canonical: `https://remo.ma/${locale}/comparer/${slug}`,
      languages: { fr: `/fr/comparer/${slug}`, ar: `/ar/comparer/${slug}` },
      // Markdown twin for AI agents (src/app/md/[locale]/[type]/[file]/route.ts)
      types: { 'text/markdown': `https://remo.ma/md/${locale}/comparer/${slug}.md` },
    },
  };
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function ComparisonPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const comparison = getComparison(slug);
  if (!comparison) notFound();

  const isAr  = locale === 'ar';
  const expert = getExpert(comparison.authorId);

  const titleLoc   = isAr ? comparison.title.ar   : comparison.title.fr;
  const subtitleLoc = isAr ? comparison.subtitle.ar : comparison.subtitle.fr;
  const introLoc   = isAr ? comparison.intro.ar   : comparison.intro.fr;
  const verdictLoc = isAr ? comparison.verdict.ar : comparison.verdict.fr;

  const articleSchema = expert
    ? buildComparisonArticleSchema(comparison, expert, locale)
    : null;

  const breadcrumbItems = [
    { name: isAr ? 'الرئيسية' : 'Accueil', url: `${SITE_URL}/${locale}` },
    { name: isAr ? 'المقارنات' : 'Comparatifs', url: `${SITE_URL}/${locale}/comparer` },
    { name: titleLoc },
  ];
  const breadcrumbSchema = buildBreadcrumbSchema(breadcrumbItems);
  void buildGuideBreadcrumbSchema; // imported but used via buildBreadcrumbSchema

  return (
    <>
      {articleSchema && <JsonLd id="schema-article"    schema={articleSchema} />}
      <JsonLd id="schema-breadcrumb" schema={breadcrumbSchema} />

      <div className="bg-white min-h-screen" dir={isAr ? 'rtl' : 'ltr'}>
        <div className="container-remo py-6 sm:py-10">

          {/* Breadcrumb */}
          <nav aria-label="breadcrumb" className="mb-6 text-[12px] text-[var(--color-text-subtle)]">
            {breadcrumbItems.map((item, i) => (
              <span key={i}>
                {i > 0 && <ChevronRight size={10} className={`inline mx-1 ${isAr ? 'rotate-180' : ''}`} />}
                {'url' in item && i < breadcrumbItems.length - 1 ? (
                  <Link href={(item as { url: string }).url} className="hover:text-[var(--color-primary)]">{item.name}</Link>
                ) : (
                  <span className="text-[var(--color-text-primary)] font-semibold">{item.name}</span>
                )}
              </span>
            ))}
          </nav>

          {/* Header */}
          <header className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <Scale size={16} className="text-[var(--color-primary)]" />
              <span className="text-[12px] font-bold text-[var(--color-primary)] uppercase tracking-wide">
                {isAr ? 'مقارنة خبراء' : 'Comparatif expert'}
              </span>
              <EditorialBadge type="top-rated" locale={locale} variant="pill" />
            </div>
            <h1 className="text-[24px] sm:text-[32px] font-black text-[var(--color-text-primary)] mb-3 leading-tight">
              {titleLoc}
            </h1>
            <p className="text-[16px] text-[var(--color-text-secondary)] mb-4">
              {subtitleLoc}
            </p>

            {/* Author + date */}
            {expert && (
              <div className="flex items-center gap-4 text-[12px] text-[var(--color-text-subtle)] border-y border-[var(--color-surface-border)] py-3">
                <ExpertCard expert={expert} locale={locale} variant="byline" />
                <span>
                  {isAr
                    ? `محدَّث ${new Date(comparison.updatedAt).toLocaleDateString('ar-MA')}`
                    : `Mis à jour le ${new Date(comparison.updatedAt).toLocaleDateString('fr-FR')}`}
                </span>
              </div>
            )}
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-10">
            {/* ── Main content ─────────────────────────────────────────── */}
            <main>
              {/* Intro */}
              <p className="text-[15px] leading-relaxed text-[var(--color-text-primary)] mb-8">
                {introLoc}
              </p>

              {/* Comparison table */}
              <ComparisonTable comparison={comparison} locale={locale} className="mb-8" />

              {/* Verdict */}
              <section
                className="p-5 rounded-[var(--radius-xl)] bg-[var(--color-primary)]/5 border border-[var(--color-primary)]/20 mb-8"
                aria-labelledby="verdict-heading"
              >
                <h2
                  id="verdict-heading"
                  className="text-[17px] font-bold text-[var(--color-text-primary)] mb-3 flex items-center gap-2"
                >
                  <span>⚖️</span>
                  {isAr ? 'حكم خبيرنا' : 'Notre verdict'}
                </h2>
                <p className="text-[14px] text-[var(--color-text-primary)] leading-relaxed">
                  {verdictLoc}
                </p>
              </section>

              {/* CTA to product pages */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {comparison.products.map(product => {
                  const pName = isAr ? product.nameAr : product.nameFr;
                  return (
                    <Link
                      key={product.productSlug}
                      href={`/${locale}/product/${product.productSlug}`}
                      className="flex items-center justify-between gap-3 p-4 rounded-[var(--radius-lg)] bg-[var(--color-primary)] text-white font-bold hover:opacity-90 transition-opacity"
                    >
                      <span className="text-[13px]">
                        {isAr ? `اشترِ ${pName}` : `Acheter ${pName}`}
                      </span>
                      <span className="text-[14px] font-black">
                        {product.priceMad.toLocaleString()} MAD
                      </span>
                    </Link>
                  );
                })}
              </div>
            </main>

            {/* ── Sidebar ──────────────────────────────────────────────── */}
            <aside className="space-y-6 lg:sticky lg:top-[88px] lg:self-start">
              {expert && (
                <div>
                  <p className="text-[11px] font-bold text-[var(--color-text-subtle)] uppercase tracking-wide mb-2">
                    {isAr ? 'كتبه' : 'Rédigé par'}
                  </p>
                  <ExpertCard expert={expert} locale={locale} variant="mini" />
                </div>
              )}

              {/* Quick summary */}
              <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]">
                <p className="text-[11px] font-bold text-[var(--color-text-subtle)] uppercase tracking-wide mb-3">
                  {isAr ? 'ملخص المقارنة' : 'Résumé'}
                </p>
                {comparison.winners.map(w => {
                  const wp = comparison.products.find(p => p.productSlug === w.productSlug);
                  const wName = wp ? (isAr ? wp.nameAr : wp.nameFr) : '';
                  return (
                    <div key={isAr ? w.useCase.ar : w.useCase.fr} className="flex items-start gap-2 mb-2">
                      <span className="text-[10px] font-bold text-[var(--color-text-subtle)] mt-0.5">
                        {isAr ? w.useCase.ar : w.useCase.fr}:
                      </span>
                      <span className="text-[11px] font-bold text-[var(--color-primary)]">
                        {wName}
                      </span>
                    </div>
                  );
                })}
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
