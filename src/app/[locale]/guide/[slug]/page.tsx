import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Clock, Calendar, ChevronRight, Star } from 'lucide-react';
import { getGuide, getAllGuides, getRelatedGuides } from '@/lib/eeat/guides';
import { getExpert } from '@/lib/eeat/experts';
import { ExpertCard, GuideCard, EditorialBadge } from '@/components/eeat';
import JsonLd from '@/components/seo/JsonLd';
import {
  buildGuideArticleSchema,
  buildGuideFAQSchema,
  buildGuideBreadcrumbSchema,
} from '@/lib/seo/eeat-schemas';
import { SITE_URL } from '@/lib/seo/schemas';
import GuideKeyFacts from '@/components/retrieval/GuideKeyFacts';

// Rendered per request (like product pages): with no published entry,
// generateStaticParams is empty and an on-demand static render of the
// 404 failed on next-intl's request headers (HTTP 500 instead of 404).
export const revalidate = 0;

// ── Static params ────────────────────────────────────────────────────────────

export function generateStaticParams() {
  const guides = getAllGuides();
  return guides.flatMap(g => [
    { locale: 'fr', slug: g.slug },
    { locale: 'ar', slug: g.slug },
  ]);
}

// ── Metadata ─────────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return { title: 'Guide introuvable' };

  const isAr   = locale === 'ar';
  const title  = isAr ? guide.metaTitle.ar : guide.metaTitle.fr;
  const desc   = isAr ? guide.metaDesc.ar  : guide.metaDesc.fr;
  const expert = getExpert(guide.authorId);

  return {
    title,
    description: desc,
    authors:     expert ? [{ name: isAr ? expert.nameAr : expert.nameFr }] : undefined,
    openGraph: {
      title,
      description: desc,
      images:      [{ url: `${SITE_URL}${guide.image}`, width: 1200, height: 630 }],
      type:        'article',
      authors:     expert ? [isAr ? expert.nameAr : expert.nameFr] : undefined,
      publishedTime: guide.publishedAt,
      modifiedTime:  guide.updatedAt,
    },
    alternates: {
      canonical: `https://remo.ma/${locale}/guide/${slug}`,
      languages:  { fr: `/fr/guide/${slug}`, ar: `/ar/guide/${slug}` },
      // Markdown twin for AI agents (src/app/md/[locale]/[type]/[file]/route.ts)
      types: { 'text/markdown': `https://remo.ma/md/${locale}/guide/${slug}.md` },
    },
  };
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default async function GuidePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const guide  = getGuide(slug);
  if (!guide) notFound();

  const isAr   = locale === 'ar';
  const expert = getExpert(guide.authorId);
  const related = getRelatedGuides(slug);

  const title    = isAr ? guide.title.fr    : guide.title.fr;
  const titleLoc = isAr ? guide.title.ar    : guide.title.fr;
  const intro    = isAr ? guide.intro.ar    : guide.intro.fr;
  void title;

  const articleSchema    = expert ? buildGuideArticleSchema(guide, expert, locale) : null;
  const faqSchema        = buildGuideFAQSchema(guide, locale);
  const breadcrumbSchema = buildGuideBreadcrumbSchema(guide, locale);

  const breadcrumbItems = [
    { label: isAr ? 'الرئيسية' : 'Accueil', href: `/${locale}` },
    { label: isAr ? 'أدلة الشراء' : "Guides d'achat", href: `/${locale}/guide` },
    { label: titleLoc },
  ];

  return (
    <>
      {articleSchema && <JsonLd id="schema-article"    schema={articleSchema} />}
      {/* One FAQPage per page — the guide FAQ (no duplicate retrieval FAQPage) */}
      <JsonLd id="schema-faq"        schema={faqSchema} />
      <JsonLd id="schema-breadcrumb" schema={breadcrumbSchema} />

      <div className="bg-white min-h-screen" dir={isAr ? 'rtl' : 'ltr'}>
        <div className="container-remo py-6 sm:py-10">

          {/* Breadcrumb */}
          <nav aria-label="breadcrumb" className="mb-6 text-[12px] text-[var(--color-text-subtle)]">
            {breadcrumbItems.map((item, i) => (
              <span key={i}>
                {i > 0 && <ChevronRight size={10} className={`inline mx-1 ${isAr ? 'rotate-180' : ''}`} />}
                {item.href ? (
                  <Link href={item.href} className="hover:text-[var(--color-primary)]">{item.label}</Link>
                ) : (
                  <span className="text-[var(--color-text-primary)] font-semibold">{item.label}</span>
                )}
              </span>
            ))}
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-10">
            {/* ── Main content ─────────────────────────────────────────── */}
            <main>
              {/* Hero image */}
              <div className="relative aspect-[16/7] rounded-[var(--radius-xl)] overflow-hidden mb-6 bg-[var(--color-surface-elevated)]">
                <Image
              unoptimized
                  src={guide.image}
                  alt={titleLoc}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 767px) 100vw, (max-width: 1280px) 80vw, 720px"
                  quality={75}
                />
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <EditorialBadge type="editors-choice" locale={locale} variant="pill" />
                </div>
              </div>

              {/* Title + meta */}
              <header className="mb-6">
                <h1 className="text-[24px] sm:text-[32px] font-black text-[var(--color-text-primary)] leading-tight mb-3">
                  {titleLoc}
                </h1>
                <p className="text-[16px] text-[var(--color-text-secondary)] mb-4 leading-relaxed">
                  {isAr ? guide.subtitle.ar : guide.subtitle.fr}
                </p>

                {/* Meta bar */}
                <div className="flex flex-wrap items-center gap-4 text-[12px] text-[var(--color-text-subtle)] border-y border-[var(--color-surface-border)] py-3">
                  {expert && (
                    <ExpertCard expert={expert} locale={locale} variant="byline" />
                  )}
                  <div className="flex items-center gap-1">
                    <Calendar size={12} />
                    <time dateTime={guide.updatedAt}>
                      {isAr
                        ? `محدَّث ${new Date(guide.updatedAt).toLocaleDateString('ar-MA')}`
                        : `Mis à jour le ${new Date(guide.updatedAt).toLocaleDateString('fr-FR')}`}
                    </time>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={12} />
                    <span>{guide.readingTime} min {isAr ? 'قراءة' : 'de lecture'}</span>
                  </div>
                </div>
              </header>

              {/* Intro */}
              <div className="prose prose-sm max-w-none mb-6">
                <p className="text-[15px] leading-relaxed text-[var(--color-text-primary)]">
                  {intro}
                </p>
              </div>

              {/* ── En bref — answer-first summary (GEO: top-of-page facts) ── */}
              <GuideKeyFacts
                guide={guide}
                locale={locale}
                authorName={expert ? (isAr ? expert.nameAr : expert.nameFr) : undefined}
                className="mb-10"
              />

              {/* ── Buying criteria ────────────────────────────────────── */}
              <section className="mb-10" aria-labelledby="criteria-heading">
                <h2
                  id="criteria-heading"
                  className="text-[20px] font-bold text-[var(--color-text-primary)] mb-5"
                >
                  {isAr ? 'معايير الاختيار الأساسية' : 'Les critères essentiels'}
                </h2>
                <div className="space-y-4">
                  {guide.criteria.map(criterion => (
                    <div
                      key={criterion.id}
                      className="flex gap-4 p-4 rounded-[var(--radius-lg)] bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]"
                    >
                      <span className="text-[24px] flex-none">{criterion.icon}</span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-[14px] font-bold text-[var(--color-text-primary)]">
                            {isAr ? criterion.titleAr : criterion.titleFr}
                          </h3>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                            criterion.importance === 'essential'
                              ? 'bg-red-100 text-red-700'
                              : criterion.importance === 'important'
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-gray-100 text-gray-600'
                          }`}>
                            {criterion.importance === 'essential'
                              ? (isAr ? 'أساسي' : 'Essentiel')
                              : criterion.importance === 'important'
                                ? (isAr ? 'مهم' : 'Important')
                                : (isAr ? 'إضافي' : 'Optionnel')}
                          </span>
                        </div>
                        <p className="text-[13px] text-[var(--color-text-secondary)] leading-relaxed">
                          {isAr ? criterion.contentAr : criterion.contentFr}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* ── Budget tiers ───────────────────────────────────────── */}
              <section className="mb-10" aria-labelledby="budget-heading">
                <h2
                  id="budget-heading"
                  className="text-[20px] font-bold text-[var(--color-text-primary)] mb-5"
                >
                  {isAr ? 'حسب الميزانية' : 'Par budget'}
                </h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {guide.budgets.map(budget => (
                    <div
                      key={budget.id}
                      className="p-4 rounded-[var(--radius-lg)] bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-[13px] font-bold text-[var(--color-text-primary)]">
                          {isAr ? budget.labelAr : budget.labelFr}
                        </h3>
                        <span className="text-[11px] font-bold text-[var(--color-primary)]">
                          {budget.minMad.toLocaleString()}
                          {budget.maxMad
                            ? ` – ${budget.maxMad.toLocaleString()} MAD`
                            : `+ MAD`}
                        </span>
                      </div>
                      <p className="text-[12px] text-[var(--color-text-secondary)] leading-relaxed">
                        {isAr ? budget.summaryAr : budget.summaryFr}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* ── Editor picks ───────────────────────────────────────── */}
              <section className="mb-10" aria-labelledby="picks-heading">
                <h2
                  id="picks-heading"
                  className="text-[20px] font-bold text-[var(--color-text-primary)] mb-5"
                >
                  {isAr ? 'اختيارات التحرير' : 'Sélection de la rédaction'}
                </h2>
                <div className="space-y-3">
                  {guide.picks.map(pick => (
                    <div
                      key={pick.rank}
                      className="flex items-start gap-4 p-4 rounded-[var(--radius-lg)] bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]"
                    >
                      {/* Rank */}
                      <div className="w-9 h-9 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center flex-none">
                        {pick.rank === 1 ? (
                          <Star size={16} className="text-[var(--color-primary)] fill-[var(--color-primary)]" />
                        ) : (
                          <span className="text-[14px] font-black text-[var(--color-text-subtle)]">{pick.rank}</span>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <Link
                            href={`/${locale}/product/${pick.productSlug}`}
                            className="text-[14px] font-bold text-[var(--color-primary)] hover:underline"
                          >
                            {pick.productSlug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                          </Link>
                          {pick.badge && (
                            <EditorialBadge type={pick.badge as Parameters<typeof EditorialBadge>[0]['type']} locale={locale} variant="pill" />
                          )}
                        </div>
                        <p className="text-[12px] text-[var(--color-text-secondary)] leading-relaxed">
                          {isAr ? pick.reasonAr : pick.reasonFr}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* ── FAQ ───────────────────────────────────────────────── */}
              <section aria-labelledby="faq-heading">
                <h2
                  id="faq-heading"
                  className="text-[20px] font-bold text-[var(--color-text-primary)] mb-5"
                >
                  {isAr ? 'أسئلة شائعة' : 'Questions fréquentes'}
                </h2>
                <div className="space-y-3">
                  {guide.faqs.map((faq, i) => (
                    <details
                      key={i}
                      className="group rounded-[var(--radius-lg)] bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]"
                    >
                      <summary className="flex items-center justify-between gap-3 px-4 py-3.5 cursor-pointer list-none">
                        <span className="text-[13px] font-bold text-[var(--color-text-primary)]">
                          {isAr ? faq.questionAr : faq.questionFr}
                        </span>
                        <ChevronRight size={14} className="flex-none text-[var(--color-text-subtle)] group-open:rotate-90 transition-transform" />
                      </summary>
                      <div className="px-4 pb-4">
                        <p className="text-[13px] text-[var(--color-text-secondary)] leading-relaxed">
                          {isAr ? faq.answerAr : faq.answerFr}
                        </p>
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            </main>

            {/* ── Sidebar ──────────────────────────────────────────────── */}
            <aside className="space-y-6 lg:sticky lg:top-[88px] lg:self-start">

              {/* Expert bio */}
              {expert && (
                <div>
                  <p className="text-[11px] font-bold text-[var(--color-text-subtle)] uppercase tracking-wide mb-2">
                    {isAr ? 'كتبه' : 'Rédigé par'}
                  </p>
                  <ExpertCard expert={expert} locale={locale} variant="mini" />
                </div>
              )}

              {/* Related guides */}
              {related.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold text-[var(--color-text-subtle)] uppercase tracking-wide mb-2">
                    {isAr ? 'أدلة ذات صلة' : 'Guides associés'}
                  </p>
                  <div className="space-y-2">
                    {related.map(g => (
                      <GuideCard key={g.slug} guide={g} locale={locale} compact />
                    ))}
                  </div>
                </div>
              )}

              {/* Quick picks CTA */}
              {guide.picks.length > 0 && (
                <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--color-primary)]/5 border border-[var(--color-primary)]/20">
                  <p className="text-[12px] font-bold text-[var(--color-primary)] mb-2">
                    {isAr ? '🏆 التوصية الأولى' : '🏆 Recommandation #1'}
                  </p>
                  <Link
                    href={`/${locale}/product/${guide.picks[0].productSlug}`}
                    className="block text-[13px] font-bold text-[var(--color-text-primary)] hover:text-[var(--color-primary)] transition-colors"
                  >
                    {guide.picks[0].productSlug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                  </Link>
                  <p className="text-[11px] text-[var(--color-text-secondary)] mt-1">
                    {isAr ? guide.picks[0].reasonAr : guide.picks[0].reasonFr}
                  </p>
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
