/**
 * lib/seo/eeat-schemas.ts
 * JSON-LD structured data builders for E-E-A-T signals.
 *
 * Covers: Article + Author, BuyingGuide (HowTo variant), FAQPage,
 * ProductComparison (Article), Organization with credentials,
 * and WebPage with speakable for AI search readiness.
 */

import { SITE_URL, SITE_NAME_FR, SITE_LOGO, buildOrganizationSchema } from './schemas';
import type { BuyingGuide, ProductComparison, Expert } from '@/lib/eeat/types';

// ── Author / Person Schema ────────────────────────────────────────────────────

export function buildAuthorSchema(expert: Expert, locale: string) {
  const isAr = locale === 'ar';
  const name = isAr ? expert.nameAr : expert.nameFr;
  const title = isAr ? expert.titleAr : expert.titleFr;
  const bio = isAr ? expert.bioAr : expert.bioFr;

  return {
    '@type':      'Person',
    '@id':        `${SITE_URL}/equipe/${expert.slug}#author`,
    name,
    jobTitle:     title,
    description:  bio,
    image: {
      '@type': 'ImageObject',
      url:     `${SITE_URL}${expert.avatar}`,
      width:   200,
      height:  200,
    },
    worksFor: {
      '@type': 'Organization',
      '@id':   `${SITE_URL}/#organization`,
      name:    SITE_NAME_FR,
    },
    knowsAbout: expert.domains,
    ...(expert.social?.linkedin && {
      sameAs: [expert.social.linkedin],
    }),
  };
}

// ── Buying Guide Article Schema ───────────────────────────────────────────────

export function buildGuideArticleSchema(
  guide: BuyingGuide,
  expert: Expert,
  locale: string,
) {
  const isAr = locale === 'ar';
  const loc  = isAr ? 'ar' : 'fr';
  const url  = `${SITE_URL}/${locale}/guide/${guide.slug}`;

  return {
    '@context':   'https://schema.org',
    '@type':      'Article',
    '@id':        `${url}#article`,
    headline:     guide.title[loc],
    description:  guide.metaDesc[loc],
    image: {
      '@type':  'ImageObject',
      url:      `${SITE_URL}${guide.image}`,
      width:    1200,
      height:   630,
    },
    datePublished: guide.publishedAt,
    dateModified:  guide.updatedAt,
    author:        buildAuthorSchema(expert, locale),
    publisher: {
      '@type': 'Organization',
      '@id':   `${SITE_URL}/#organization`,
      name:    SITE_NAME_FR,
      logo: {
        '@type': 'ImageObject',
        url:     SITE_LOGO,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id':   url,
    },
    inLanguage: isAr ? 'ar-MA' : 'fr-MA',
    about: {
      '@type': 'Thing',
      name:    guide.title[loc],
    },
    // E-E-A-T signal: expertise credentials
    reviewedBy: {
      '@type': 'Person',
      '@id':   `${SITE_URL}/equipe/${expert.slug}#author`,
      name:    isAr ? expert.nameAr : expert.nameFr,
    },
  };
}

// ── Guide FAQ Schema ───────────────────────────────────────────────────────────

export function buildGuideFAQSchema(guide: BuyingGuide, locale: string) {
  const isAr = locale === 'ar';

  return {
    '@context': 'https://schema.org',
    '@type':    'FAQPage',
    mainEntity: guide.faqs.map(faq => ({
      '@type': 'Question',
      name:    isAr ? faq.questionAr : faq.questionFr,
      acceptedAnswer: {
        '@type': 'Answer',
        text:    isAr ? faq.answerAr  : faq.answerFr,
      },
    })),
  };
}

// ── Guide BreadcrumbList ──────────────────────────────────────────────────────

export function buildGuideBreadcrumbSchema(guide: BuyingGuide, locale: string) {
  const isAr = locale === 'ar';
  const title = isAr ? guide.title.ar : guide.title.fr;

  return {
    '@context': 'https://schema.org',
    '@type':    'BreadcrumbList',
    itemListElement: [
      {
        '@type':    'ListItem',
        position:   1,
        name:       isAr ? 'الرئيسية' : 'Accueil',
        item:       `${SITE_URL}/${locale}`,
      },
      {
        '@type':    'ListItem',
        position:   2,
        name:       isAr ? 'أدلة الشراء' : 'Guides d\'achat',
        item:       `${SITE_URL}/${locale}/guide`,
      },
      {
        '@type':    'ListItem',
        position:   3,
        name:       title,
        item:       `${SITE_URL}/${locale}/guide/${guide.slug}`,
      },
    ],
  };
}

// ── Comparison Article Schema ─────────────────────────────────────────────────

export function buildComparisonArticleSchema(
  comparison: ProductComparison,
  expert: Expert,
  locale: string,
) {
  const isAr = locale === 'ar';
  const loc  = isAr ? 'ar' : 'fr';
  const url  = `${SITE_URL}/${locale}/comparer/${comparison.slug}`;

  return {
    '@context':   'https://schema.org',
    '@type':      'Article',
    '@id':        `${url}#article`,
    headline:     comparison.title[loc],
    description:  comparison.metaDesc[loc],
    image: {
      '@type':  'ImageObject',
      url:      `${SITE_URL}${comparison.image}`,
      width:    1200,
      height:   630,
    },
    datePublished: comparison.publishedAt,
    dateModified:  comparison.updatedAt,
    author:        buildAuthorSchema(expert, locale),
    publisher: {
      '@type': 'Organization',
      '@id':   `${SITE_URL}/#organization`,
      name:    SITE_NAME_FR,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id':   url,
    },
    inLanguage: isAr ? 'ar-MA' : 'fr-MA',
  };
}

// ── Enhanced Organization Schema (with E-E-A-T credentials) ──────────────────

/**
 * Same entity as the site-wide Organization (@id …/#organization) — it MUST
 * carry identical facts, because AI engines merge every node sharing an @id.
 *
 * Removed on purpose (GEO trust audit, Dec 2026): a self-declared award, an
 * unverified 4.9★/2,847 aggregateRating, a placeholder phone, TollFree /
 * HearingImpaired claims, and a founding date (2023) that contradicted the
 * main entity (2024). Fabricated ratings in markup violate Google's
 * structured-data spam policy and get repeated by LLMs as facts.
 */
export function buildEnhancedOrganizationSchema(locale: string) {
  // publishingPrinciples removed Dec 2026: it pointed to an "editorial
  // charter" on /a-propos that the owner never wrote (section deleted).
  return buildOrganizationSchema(locale);
}

// ── ItemList Schema for guide index page ─────────────────────────────────────

export function buildGuideListSchema(
  guides: Array<{ slug: string; title: { fr: string; ar: string }; metaDesc: { fr: string; ar: string } }>,
  locale: string,
) {
  const isAr = locale === 'ar';

  return {
    '@context': 'https://schema.org',
    '@type':    'ItemList',
    name:       isAr ? 'أدلة الشراء — Remo.ma' : "Guides d'achat — Remo.ma",
    description: isAr
      ? 'أدلة شراء خبراء للسوق المغربي — هواتف ذكية، حواسيب، إكسسوارات'
      : "Guides d'achat rédigés par nos experts pour le marché marocain",
    numberOfItems: guides.length,
    itemListElement: guides.map((g, i) => ({
      '@type':    'ListItem',
      position:   i + 1,
      name:       isAr ? g.title.ar : g.title.fr,
      description: isAr ? g.metaDesc.ar : g.metaDesc.fr,
      url:        `${SITE_URL}/${locale}/guide/${g.slug}`,
    })),
  };
}

// ── About Page Schema ─────────────────────────────────────────────────────────

export function buildAboutPageSchema(locale: string) {
  const isAr = locale === 'ar';
  const url  = `${SITE_URL}/${locale}/a-propos`;

  return {
    '@context':   'https://schema.org',
    '@type':      'AboutPage',
    '@id':        `${url}#webpage`,
    name:         isAr ? 'من نحن — Remo.ma' : 'À propos — Remo.ma',
    description:  isAr
      ? 'ريمو.ما متجر مغربي على الإنترنت لأغطية وإكسسوارات الهواتف والأجهزة اللوحية، مع التوصيل إلى جميع أنحاء المغرب والدفع عند الاستلام.'
      : 'Remo.ma, boutique en ligne marocaine de coques et accessoires pour téléphones et tablettes, livrés partout au Maroc avec paiement à la livraison.',
    url,
    inLanguage:   isAr ? 'ar-MA' : 'fr-MA',
    isPartOf: {
      '@type': 'WebSite',
      '@id':   `${SITE_URL}/#website`,
      name:    'Remo.ma',
    },
    about: {
      '@type': 'Organization',
      '@id':   `${SITE_URL}/#organization`,
    },
    // Speakable for AI/voice search
    speakable: {
      '@type':         'SpeakableSpecification',
      cssSelector:     ['h1', '.about-intro'],
    },
  };
}
