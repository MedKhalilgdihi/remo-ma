/**
 * lib/retrieval/chunks.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Build concise semantic chunks from products and buying guides.
 *
 * Each chunk is a short, self-contained paragraph optimised for:
 *  - Vector similarity search
 *  - Keyword retrieval
 *  - LLM context injection (ChatGPT, Gemini, Perplexity)
 *
 * Rules:
 *  - No HTML in output — strip tags before chunking
 *  - Max ~120 words per chunk
 *  - Each chunk covers exactly one ChunkTopic
 *  - Bilingual output (FR + AR)
 */

import type { Product }       from '@/types';
import type { BuyingGuide }   from '@/lib/eeat/types';
import type { SemanticChunk } from './types';
import { deliverySentence, returnsSentence, paymentSentence } from '@/lib/geo/facts';

// ── Utilities ─────────────────────────────────────────────────────────────────

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncate(text: string, maxWords = 80): string {
  const words = text.split(' ');
  if (words.length <= maxWords) return text;
  return words.slice(0, maxWords).join(' ') + '…';
}

// ── Product chunker ────────────────────────────────────────────────────────────

/**
 * Build semantic chunks for a single product.
 * Returns 4–6 focused chunks covering the product from different angles.
 */
export function buildProductChunks(product: Product): SemanticChunk[] {
  const chunks: SemanticChunk[] = [];
  const base = product.slug;
  const signals = {
    brand:    product.brand,
    category: product.category?.slug,
    price:    product.price,
    currency: 'MAD' as const,
  };

  const nameFr = product.name.fr;
  const nameAr = product.name.ar;

  // ── Chunk 1: Product identity ─────────────────────────────────────────────
  const descFr  = truncate(stripHtml(product.description.fr), 60);
  const descAr  = truncate(stripHtml(product.description.ar), 60);
  const brandTxt = product.brand ? `${product.brand} ` : '';

  chunks.push({
    id:         `${base}__identity`,
    topic:      'product_identity',
    sourceId:   product.id,
    sourceType: 'product',
    textFr: `${brandTxt}${nameFr} est disponible sur Remo.ma. ${descFr}`,
    textAr: `${nameAr} متاح على Remo.ma. ${descAr}`,
    signals,
  });

  // ── Chunk 2: Price & value ────────────────────────────────────────────────
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const savingsFr   = hasDiscount
    ? ` (économisez ${product.originalPrice! - product.price} MAD par rapport au prix habituel de ${product.originalPrice} MAD)`
    : '';
  const savingsAr   = hasDiscount
    ? ` (وفّر ${product.originalPrice! - product.price} درهم مقارنة بالسعر المعتاد ${product.originalPrice} درهم)`
    : '';

  chunks.push({
    id:         `${base}__price`,
    topic:      'price_value',
    sourceId:   product.id,
    sourceType: 'product',
    textFr: `Le ${nameFr} est proposé à ${product.price} MAD sur Remo.ma au Maroc${savingsFr}. Livraison disponible partout au Maroc avec paiement à la livraison (COD).`,
    textAr: `${nameAr} متاح بسعر ${product.price} درهم على Remo.ma في المغرب${savingsAr}. التوصيل متاح في جميع أنحاء المغرب مع الدفع عند الاستلام.`,
    signals,
  });

  // ── Chunk 3: Key features (from tags) ────────────────────────────────────
  if (product.tags && product.tags.length > 0) {
    const tagsFr = product.tags.slice(0, 6).join(', ');
    chunks.push({
      id:         `${base}__features`,
      topic:      'key_features',
      sourceId:   product.id,
      sourceType: 'product',
      textFr: `Caractéristiques du ${nameFr} : ${tagsFr}. ${product.brand ? `Produit de marque ${product.brand}` : ''}.`,
      textAr: `مميزات ${nameAr}: ${tagsFr}. ${product.brand ? `منتج من علامة ${product.brand} التجارية` : ''}.`,
      signals,
    });
  }

  // ── Chunk 4: Delivery & availability (policies from lib/geo/facts.ts) ────
  // Same availability rule as the Product JSON-LD (status, not stock count —
  // unmanaged-stock products report stock 0 while being purchasable).
  const inStock = product.status !== 'out_of_stock';
  const availFr = inStock ? 'En stock' : 'Temporairement indisponible';
  const availAr = inStock ? 'متوفر في المخزون' : 'غير متوفر مؤقتاً';

  chunks.push({
    id:         `${base}__delivery`,
    topic:      'delivery_trust',
    sourceId:   product.id,
    sourceType: 'product',
    textFr: `${availFr}. ${nameFr} : ${deliverySentence('fr')} ${returnsSentence('fr')} ${paymentSentence('fr')}`,
    textAr: `${availAr}. ${nameAr}: ${deliverySentence('ar')} ${returnsSentence('ar')} ${paymentSentence('ar')}`,
    signals,
  });

  // ── Chunk 5: Use-case (category-based) ───────────────────────────────────
  const catSlug = product.category?.slug ?? '';
  const useCaseFr = getUseCaseFr(catSlug, nameFr, product.brand);
  const useCaseAr = getUseCaseAr(catSlug, nameAr, product.brand);

  if (useCaseFr) {
    chunks.push({
      id:         `${base}__usecase`,
      topic:      'use_case',
      sourceId:   product.id,
      sourceType: 'product',
      textFr: useCaseFr,
      textAr: useCaseAr,
      signals,
    });
  }

  return chunks;
}

// ── Use-case text helpers ─────────────────────────────────────────────────────

function getUseCaseFr(catSlug: string, name: string, brand?: string): string {
  if (catSlug.includes('coque') || catSlug.includes('protection'))
    return `${name} protège votre téléphone contre les chutes et les rayures. Idéal pour un usage quotidien au Maroc.`;
  if (catSlug.includes('chargeur') || catSlug.includes('cable'))
    return `${name} assure une charge rapide et sécurisée. Compatible avec les prises et tensions au Maroc (220V).`;
  if (catSlug.includes('ecouteur') || catSlug.includes('casque'))
    return `${name} offre une qualité audio pour la musique, les appels et les vidéos. ${brand ? `Conçu par ${brand}.` : ''}`;
  if (catSlug.includes('smartphone') || catSlug.includes('telephone'))
    return `${name} est un smartphone adapté au réseau 4G marocain (Maroc Telecom, Orange, Inwi). ${brand ? `Marque : ${brand}.` : ''}`;
  if (catSlug.includes('laptop') || catSlug.includes('ordinateur'))
    return `${name} est un ordinateur portable adapté au travail, aux études et au divertissement au Maroc.`;
  return '';
}

function getUseCaseAr(catSlug: string, name: string, brand?: string): string {
  if (catSlug.includes('coque') || catSlug.includes('protection'))
    return `${name} يحمي هاتفك من السقوط والخدوش. مثالي للاستخدام اليومي في المغرب.`;
  if (catSlug.includes('chargeur') || catSlug.includes('cable'))
    return `${name} يوفر شحناً سريعاً وآمناً. متوافق مع مآخذ الكهرباء والجهد في المغرب (220 فولت).`;
  if (catSlug.includes('ecouteur') || catSlug.includes('casque'))
    return `${name} يوفر جودة صوتية رائعة للموسيقى والمكالمات والفيديوهات. ${brand ? `من تصميم ${brand}.` : ''}`;
  if (catSlug.includes('smartphone') || catSlug.includes('telephone'))
    return `${name} هاتف ذكي متوافق مع شبكة 4G المغربية (اتصالات المغرب، أورنج، إنوي). ${brand ? `العلامة التجارية: ${brand}.` : ''}`;
  if (catSlug.includes('laptop') || catSlug.includes('ordinateur'))
    return `${name} حاسوب محمول مناسب للعمل والدراسة والترفيه في المغرب.`;
  return '';
}

// ── Guide chunker ─────────────────────────────────────────────────────────────

/**
 * Build semantic chunks from a buying guide.
 * Extracts key criteria and FAQ as independent retrievable units.
 */
export function buildGuideChunks(guide: BuyingGuide): SemanticChunk[] {
  const chunks: SemanticChunk[] = [];
  const base    = guide.slug;
  const signals = { category: guide.category };

  // ── Chunk 1: Guide intro ──────────────────────────────────────────────────
  chunks.push({
    id:         `${base}__intro`,
    topic:      'buying_advice',
    sourceId:   guide.slug,
    sourceType: 'guide',
    textFr: truncate(stripHtml(guide.intro.fr), 80),
    textAr: truncate(stripHtml(guide.intro.ar), 80),
    signals,
  });

  // ── Chunks 2–N: One per criterion ─────────────────────────────────────────
  for (const criterion of guide.criteria.slice(0, 5)) {
    chunks.push({
      id:         `${base}__crit__${criterion.id}`,
      topic:      'buying_advice',
      sourceId:   guide.slug,
      sourceType: 'guide',
      textFr: `${criterion.titleFr} : ${truncate(criterion.contentFr, 60)}`,
      textAr: `${criterion.titleAr} : ${truncate(criterion.contentAr, 60)}`,
      signals,
    });
  }

  // ── Chunks from FAQ ───────────────────────────────────────────────────────
  if (guide.faqs) {
    guide.faqs.slice(0, 5).forEach((item, idx) => {
      chunks.push({
        id:         `${base}__faq__${idx}`,
        topic:      'buying_advice',
        sourceId:   guide.slug,
        sourceType: 'guide',
        textFr: `${item.questionFr} ${truncate(item.answerFr, 60)}`,
        textAr: `${item.questionAr} ${truncate(item.answerAr, 60)}`,
        signals,
      });
    });
  }

  return chunks;
}
