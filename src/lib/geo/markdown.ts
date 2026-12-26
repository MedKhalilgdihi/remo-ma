/**
 * lib/geo/markdown.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Clean Markdown renderings of Remo.ma pages for AI agents.
 *
 * Agents (ChatGPT/Claude "user" fetchers, coding agents, shopping agents)
 * increasingly request Markdown instead of HTML (cf. Cloudflare "Markdown
 * for Agents", Feb 2026): ~5–10× fewer tokens, no layout noise, facts first.
 * Served at /md/{locale}/{product|guide|comparer}/{slug}.md (categories:
 * category-markdown.server.ts) and aggregated
 * into /llms-full.txt. Content mirrors the HTML page — same facts, same
 * sources (WooCommerce data, lib/eeat, lib/geo/facts) — never extra claims.
 */

import type { Product } from '@/types';
import type { BuyingGuide, ProductComparison } from '@/lib/eeat/types';
import { buildProductAnswerSurface } from '@/lib/retrieval';
import {
  deliverySentence,
  shippingFeeSentence,
  paymentSentence,
  returnsSentence,
} from './facts';
import { detectNamedDevice, isAccessoryProduct } from './devices';
import { secondItemFact } from '@/lib/offers/second-item';

export const SITE_URL = 'https://remo.ma';
export type MdLocale = 'fr' | 'ar';

// ── Text helpers ──────────────────────────────────────────────────────────────

const ENTITIES: Record<string, string> = {
  '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#039;': "'",
  '&#39;': "'", '&apos;': "'", '&nbsp;': ' ', '&rsquo;': "'", '&lsquo;': "'",
  '&ldquo;': '"', '&rdquo;': '"', '&hellip;': '…', '&ndash;': '–', '&mdash;': '—',
};

/** WooCommerce HTML description → readable Markdown-ish plain text. */
export function htmlToText(html: string): string {
  return html
    .replace(/<\s*(script|style)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*li[^>]*>/gi, '\n- ')
    .replace(/<\s*br\s*\/?>/gi, '\n')
    .replace(/<\s*\/\s*(p|div|h[1-6]|ul|ol|tr)\s*>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&[a-z#0-9]+;/gi, m => ENTITIES[m.toLowerCase()] ?? ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function mad(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

function isoDay(value?: string): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
}

export function pageUrl(locale: MdLocale, type: string, slug: string): string {
  return `${SITE_URL}/${locale}/${type}/${slug}`;
}

export function markdownUrl(locale: MdLocale, type: string, slug: string): string {
  return `${SITE_URL}/md/${locale}/${type}/${slug}.md`;
}

/** Store policies block — identical wording to the FAQ and JSON-LD. */
export function storeFactsMarkdown(locale: MdLocale): string {
  const title = locale === 'ar' ? '## التوصيل والدفع والإرجاع' : '## Livraison, paiement et retours';
  const offer = secondItemFact(locale);
  return [
    title,
    `- ${deliverySentence(locale)}`,
    `- ${shippingFeeSentence(locale)}`,
    `- ${paymentSentence(locale)}`,
    `- ${returnsSentence(locale)}`,
    ...(offer ? [`- ${locale === 'ar' ? 'العرض' : 'Offre'} : ${offer}`] : []),
  ].join('\n');
}

// ── Product ───────────────────────────────────────────────────────────────────

export function productToMarkdown(product: Product, locale: MdLocale): string {
  const isAr    = locale === 'ar';
  const name    = isAr ? product.name.ar : product.name.fr;
  const url     = pageUrl(locale, 'product', product.slug);
  const inStock = product.status !== 'out_of_stock';
  const updated = isoDay(product.updatedAt);
  const device  = isAccessoryProduct(product.name.fr, product.category?.slug)
    ? detectNamedDevice(product.name.fr)
    : undefined;
  const discounted = typeof product.originalPrice === 'number' && product.originalPrice > product.price;

  const L = isAr
    ? { price: 'السعر', instead: 'بدلاً من', stock: 'التوفر', yes: 'متوفر', no: 'غير متوفر حالياً',
        brand: 'العلامة', cat: 'الفئة', sku: 'المرجع', fit: 'متوافق مع', page: 'صفحة المنتج',
        upd: 'آخر تحديث', desc: '## الوصف', faq: '## أسئلة شائعة', cur: 'درهم',
        seller: 'يبيعه ويشحنه Remo.ma (المغرب)' }
    : { price: 'Prix', instead: 'au lieu de', stock: 'Disponibilité', yes: 'En stock', no: 'Rupture de stock',
        brand: 'Marque', cat: 'Catégorie', sku: 'Référence', fit: 'Compatible avec', page: 'Page produit',
        upd: 'Dernière mise à jour', desc: '## Description', faq: '## Questions fréquentes', cur: 'MAD',
        seller: 'Vendu et expédié par Remo.ma (Maroc)' };

  const priceLine = product.price > 0
    ? `- ${L.price} : ${mad(product.price)} ${L.cur}${discounted ? ` (${L.instead} ${mad(product.originalPrice as number)} ${L.cur})` : ''}`
    : null;

  const facts = [
    priceLine,
    `- ${L.stock} : ${inStock ? L.yes : L.no}`,
    product.brand ? `- ${L.brand} : ${product.brand}` : null,
    product.category ? `- ${L.cat} : ${isAr ? product.category.name.ar : product.category.name.fr}` : null,
    product.sku ? `- ${L.sku} : ${product.sku}` : null,
    device ? `- ${L.fit} : ${isAr ? device.nameAr : device.nameFr}` : null,
    `- ${L.page} : ${url}`,
    updated ? `- ${L.upd} : ${updated}` : null,
  ].filter((line): line is string => Boolean(line));

  const description = htmlToText(isAr ? product.description.ar : product.description.fr);
  const surface     = buildProductAnswerSurface(product, locale);
  const faq = surface.nodes.map(n =>
    `### ${isAr ? n.questionAr : n.questionFr}\n${isAr ? n.answerAr : n.answerFr}`,
  );

  return [
    `# ${name}`,
    `> ${L.seller}`,
    facts.join('\n'),
    description ? `${L.desc}\n${description}` : null,
    storeFactsMarkdown(locale),
    faq.length ? `${L.faq}\n\n${faq.join('\n\n')}` : null,
  ].filter((block): block is string => Boolean(block)).join('\n\n') + '\n';
}

// ── Buying guide ──────────────────────────────────────────────────────────────

const IMPORTANCE: Record<string, { fr: string; ar: string }> = {
  'essential':    { fr: 'essentiel', ar: 'أساسي' },
  'important':    { fr: 'important', ar: 'مهم' },
  'nice-to-have': { fr: 'bonus',     ar: 'إضافي' },
};

export function guideToMarkdown(guide: BuyingGuide, locale: MdLocale, authorName?: string): string {
  const isAr = locale === 'ar';
  const t    = (b: { fr: string; ar: string }) => (isAr ? b.ar : b.fr);
  const cur  = isAr ? 'درهم' : 'MAD';
  const updated = isoDay(guide.updatedAt);

  const byline = isAr
    ? `${authorName ? `بقلم ${authorName} — ` : ''}${updated ? `آخر تحديث ${updated} — ` : ''}${guide.readingTime} دقائق قراءة`
    : `${authorName ? `Par ${authorName} — ` : ''}${updated ? `mis à jour le ${updated} — ` : ''}${guide.readingTime} min de lecture`;

  const criteria = guide.criteria.map(c =>
    `### ${isAr ? c.titleAr : c.titleFr} (${t(IMPORTANCE[c.importance] ?? { fr: c.importance, ar: c.importance })})\n${isAr ? c.contentAr : c.contentFr}`,
  );

  const budgets = guide.budgets.map(b => {
    const range = b.maxMad === null
      ? (isAr ? `${b.minMad} ${cur} فأكثر` : `${b.minMad} ${cur} et plus`)
      : `${b.minMad}–${b.maxMad} ${cur}`;
    return `- **${isAr ? b.labelAr : b.labelFr}** (${range}) : ${isAr ? b.summaryAr : b.summaryFr}`;
  });

  const picks = [...guide.picks]
    .sort((a, b) => a.rank - b.rank)
    .map(p => `${p.rank}. ${pageUrl(locale, 'product', p.productSlug)} — ${isAr ? p.reasonAr : p.reasonFr}`);

  const faqs = guide.faqs.map(f =>
    `### ${isAr ? f.questionAr : f.questionFr}\n${isAr ? f.answerAr : f.answerFr}`,
  );

  return [
    `# ${t(guide.title)}`,
    `> ${t(guide.subtitle)}`,
    byline,
    t(guide.intro),
    criteria.length ? `${isAr ? '## معايير الاختيار' : '## Critères de choix'}\n\n${criteria.join('\n\n')}` : null,
    budgets.length ? `${isAr ? '## الميزانيات' : '## Budgets'}\n${budgets.join('\n')}` : null,
    picks.length ? `${isAr ? '## اختيارات التحرير' : '## Sélection de la rédaction'}\n${picks.join('\n')}` : null,
    faqs.length ? `${isAr ? '## أسئلة شائعة' : '## Questions fréquentes'}\n\n${faqs.join('\n\n')}` : null,
    `${isAr ? 'المصدر' : 'Source'} : ${pageUrl(locale, 'guide', guide.slug)}`,
  ].filter((block): block is string => Boolean(block)).join('\n\n') + '\n';
}

// ── Comparison ────────────────────────────────────────────────────────────────

export function comparisonToMarkdown(comp: ProductComparison, locale: MdLocale): string {
  const isAr = locale === 'ar';
  const t    = (b: { fr: string; ar: string }) => (isAr ? b.ar : b.fr);
  const cur  = isAr ? 'درهم' : 'MAD';
  const updated = isoDay(comp.updatedAt);
  const priceNote = isAr
    ? `سعر إرشادي${updated ? ` بتاريخ ${updated}` : ''}`
    : `prix indicatif${updated ? ` au ${updated}` : ''}`;

  const nameOf = (slug: string) => {
    const p = comp.products.find(x => x.productSlug === slug);
    return p ? (isAr ? p.nameAr : p.nameFr) : slug;
  };

  const products = comp.products.map(p => {
    const specs = Object.entries(p.specs).map(([k, v]) => `${k}: ${v}`).join(' ; ');
    return [
      `### ${isAr ? p.nameAr : p.nameFr} — ${p.overallScore}/10 — ${p.priceMad} ${cur} (${priceNote})`,
      `- ${isAr ? 'نقاط القوة' : 'Points forts'} : ${(isAr ? p.prosAr : p.prosFr).join(' ; ')}`,
      `- ${isAr ? 'نقاط الضعف' : 'Points faibles'} : ${(isAr ? p.consAr : p.consFr).join(' ; ')}`,
      specs ? `- ${isAr ? 'المواصفات' : 'Caractéristiques'} : ${specs}` : null,
      `- ${isAr ? 'صفحة المنتج' : 'Page produit'} : ${pageUrl(locale, 'product', p.productSlug)}`,
    ].filter((line): line is string => Boolean(line)).join('\n');
  });

  const winners = comp.winners.map(w =>
    `- **${t(w.useCase)}** : ${nameOf(w.productSlug)} — ${isAr ? w.reasonAr : w.reasonFr}`,
  );

  return [
    `# ${t(comp.title)}`,
    `> ${t(comp.subtitle)}`,
    t(comp.intro),
    `${isAr ? '## الخلاصة' : '## Verdict'}\n${t(comp.verdict)}`,
    products.length ? `${isAr ? '## المنتجات المقارنة' : '## Produits comparés'}\n\n${products.join('\n\n')}` : null,
    winners.length ? `${isAr ? '## الأفضل حسب الاستخدام' : '## Meilleur choix par usage'}\n${winners.join('\n')}` : null,
    `${isAr ? 'المصدر' : 'Source'} : ${pageUrl(locale, 'comparer', comp.slug)}`,
  ].filter((block): block is string => Boolean(block)).join('\n\n') + '\n';
}
