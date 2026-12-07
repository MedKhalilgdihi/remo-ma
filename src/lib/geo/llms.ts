/**
 * lib/geo/llms.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Builders for /llms.txt and /llms-full.txt (llmstxt.org format).
 *
 * Reality check (Dec 2026): no major AI search engine has committed to
 * reading llms.txt, and most published files get few AI requests. It is still
 * cheap, useful for agents/tools that do read it, and — crucially here — it
 * is generated from the SAME sources as the pages (WooCommerce + lib/eeat +
 * lib/geo/facts), so it can never contradict them. Treat it as a bonus
 * surface, not a ranking lever: crawlable HTML + structured data come first.
 */

import 'server-only';
import { getBestSellers, getCategories } from '@/lib/woocommerce.server';
import { getAllGuides } from '@/lib/eeat/guides';
import { getAllComparisons } from '@/lib/eeat/comparisons';
import { getExpert } from '@/lib/eeat/experts';
import { DEVICE_ENTITIES } from '@/lib/knowledge/EntityGraph';
import { getCitiesSortedByRank, formatDeliveryTime, getCityShippingFee } from '@/lib/lso/cities';
import type { Product, Category } from '@/types';
import {
  FACTS_SYNCED_AT,
  STORE_IDENTITY,
  deliverySentence,
  shippingFeeSentence,
  shippingZoneLines,
  paymentSentence,
  returnsSentence,
} from './facts';
import { getStoreFAQ } from './faq';
import {
  SITE_URL,
  markdownUrl,
  guideToMarkdown,
  comparisonToMarkdown,
} from './markdown';

const REVALIDATE = { revalidate: 3600 } as const;

async function safeBestSellers(limit: number): Promise<Product[]> {
  try {
    return (await getBestSellers(limit, REVALIDATE)).filter(p => p.slug && p.price > 0);
  } catch {
    return [];   // WooCommerce unreachable — the file stays valid without products
  }
}

/**
 * Every category that actually holds products (top-level AND sub-categories
 * such as "Coques iPhone"), biggest first. Empty categories (Smartphones,
 * Audio…) used to be listed — an agent would have sent shoppers to empty pages.
 */
async function safeCategories(): Promise<Category[]> {
  try {
    return (await getCategories({ per_page: 100 }, REVALIDATE))
      .filter(c => c.slug !== 'uncategorized' && (c.productCount ?? 0) > 0)
      .sort((a, b) => (b.productCount ?? 0) - (a.productCount ?? 0));
  } catch {
    return [];
  }
}

function mad(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

// ── Shared sections ───────────────────────────────────────────────────────────

function header(): string {
  return [
    `# ${STORE_IDENTITY.name}`,
    '',
    // Matches the real catalogue: almost only phone cases and pouches (no phones, no earphones)
    `> ${STORE_IDENTITY.name} est une boutique en ligne marocaine spécialisée dans les coques et pochettes pour smartphone (iPhone, Samsung, Xiaomi, Honor, Oppo, Realme, OnePlus, Google Pixel…), avec quelques accessoires de charge, gaming et bureau. Livraison dans tout le Maroc, paiement à la livraison. Site bilingue français (/fr) et arabe (/ar).`,
    '',
    `Faits vérifiés (synchronisés avec le checkout le ${FACTS_SYNCED_AT}) :`,
    `- Livraison : ${deliverySentence('fr')}`,
    `- Frais : ${shippingFeeSentence('fr')}`,
    `- Paiement : ${paymentSentence('fr')}`,
    `- Retours : ${returnsSentence('fr')}`,
    `- Langues : français (${SITE_URL}/fr) et arabe (${SITE_URL}/ar)`,
    `- Contact : ${STORE_IDENTITY.email}`,
    `- Version Markdown d'une page : ${SITE_URL}/md/{fr|ar}/{product|guide|comparer}/{slug}.md`,
  ].join('\n');
}

function guidesSection(locale: 'fr' | 'ar'): string {
  const guides = getAllGuides();
  if (!guides.length) return '';
  const title = locale === 'ar' ? '## أدلة الشراء' : "## Guides d'achat";
  return [
    title,
    ...guides.map(g => {
      const t = locale === 'ar' ? g.title.ar : g.title.fr;
      const s = locale === 'ar' ? g.subtitle.ar : g.subtitle.fr;
      return `- [${t}](${markdownUrl(locale, 'guide', g.slug)}): ${s}`;
    }),
  ].join('\n');
}

function comparisonsSection(locale: 'fr' | 'ar'): string {
  const comps = getAllComparisons();
  if (!comps.length) return '';
  const title = locale === 'ar' ? '## المقارنات' : '## Comparatifs';
  return [
    title,
    ...comps.map(c => {
      const t = locale === 'ar' ? c.title.ar : c.title.fr;
      const s = locale === 'ar' ? c.subtitle.ar : c.subtitle.fr;
      return `- [${t}](${markdownUrl(locale, 'comparer', c.slug)}): ${s}`;
    }),
  ].join('\n');
}

function devicesSection(): string {
  if (!DEVICE_ENTITIES.length) return '';
  return [
    '## Accessoires par appareil',
    ...DEVICE_ENTITIES.map(d => `- [${d.nameFr}](${SITE_URL}/fr/compatibilite/${d.id}): coques, protections, chargeurs et accessoires compatibles`),
  ].join('\n');
}

function citiesSection(): string {
  const cities = getCitiesSortedByRank();
  if (!cities.length) return '';
  return [
    '## Livraison par ville',
    ...cities.map(c => `- [${c.nameFr}](${SITE_URL}/fr/livraison/${c.slug}): ${getCityShippingFee(c)} MAD, ${formatDeliveryTime(c, 'fr')}`),
  ].join('\n');
}

function categoriesSection(categories: Category[]): string {
  if (!categories.length) return '';
  return [
    '## Catégories',
    ...categories.map(c => `- [${c.name.fr}](${SITE_URL}/fr/category/${c.slug}): ${c.productCount} produit${(c.productCount ?? 0) > 1 ? 's' : ''}`),
  ].join('\n');
}

function productsSection(products: Product[], title: string): string {
  if (!products.length) return '';
  return [
    title,
    ...products.map(p => {
      const stock = p.status === 'out_of_stock' ? 'rupture de stock' : 'en stock';
      return `- [${p.name.fr}](${markdownUrl('fr', 'product', p.slug)}): ${mad(p.price)} MAD, ${stock}`;
    }),
  ].join('\n');
}

function keyPagesSection(): string {
  return [
    '## Pages clés',
    `- [À propos & méthodologie éditoriale](${SITE_URL}/fr/a-propos)`,
    `- [Livraison au Maroc](${SITE_URL}/fr/livraison)`,
    `- [Promotions](${SITE_URL}/fr/deals)`,
    `- [Suivi de commande](${SITE_URL}/fr/track-order)`,
  ].join('\n');
}

function arabicSection(): string {
  return [
    '## بالعربية',
    `- التوصيل: ${deliverySentence('ar')}`,
    `- الرسوم: ${shippingFeeSentence('ar')}`,
    `- الدفع: ${paymentSentence('ar')}`,
    `- الإرجاع: ${returnsSentence('ar')}`,
    `- [الصفحة الرئيسية بالعربية](${SITE_URL}/ar)`,
  ].join('\n');
}

// ── /llms.txt ─────────────────────────────────────────────────────────────────

export async function buildLlmsTxt(): Promise<string> {
  const [products, categories] = await Promise.all([safeBestSellers(15), safeCategories()]);

  return [
    header(),
    guidesSection('fr'),
    comparisonsSection('fr'),
    devicesSection(),
    categoriesSection(categories),
    citiesSection(),
    productsSection(products, '## Produits populaires'),
    keyPagesSection(),
    arabicSection(),
    [
      '## Optional',
      `- [Contenu complet (guides, comparatifs, FAQ) — llms-full.txt](${SITE_URL}/llms-full.txt)`,
      guidesSection('ar').replace("## أدلة الشراء\n", '').trim(),
      `- [Sitemap](${SITE_URL}/sitemap.xml)`,
    ].filter(Boolean).join('\n'),
  ].filter(Boolean).join('\n\n') + '\n';
}

// ── /llms-full.txt ────────────────────────────────────────────────────────────

export async function buildLlmsFullTxt(): Promise<string> {
  const [products, categories] = await Promise.all([safeBestSellers(50), safeCategories()]);

  const faqFr = getStoreFAQ('fr').map(e => `### ${e.question}\n${e.answer}`).join('\n\n');
  const faqAr = getStoreFAQ('ar').map(e => `### ${e.question}\n${e.answer}`).join('\n\n');

  // Nest each document under the file's own H1 by demoting every heading once
  const demote = (md: string) => md.replace(/^(#{1,5}) /gm, '#$1 ');

  const guides = getAllGuides().map(g => {
    const expert = getExpert(g.authorId);
    return demote(guideToMarkdown(g, 'fr', expert?.nameFr));
  });

  const comps = getAllComparisons().map(c => demote(comparisonToMarkdown(c, 'fr')));

  return [
    header(),
    ['## Frais de livraison par ville', ...shippingZoneLines('fr').map(l => `- ${l}`)].join('\n'),
    `## Questions fréquentes\n\n${faqFr}`,
    `## الأسئلة الشائعة\n\n${faqAr}`,
    categoriesSection(categories),
    citiesSection(),
    devicesSection(),
    productsSection(products, '## Produits populaires (50)'),
    guides.length ? `## Guides d'achat (texte intégral)\n\n${guides.map(demote).join('\n\n')}` : '',
    comps.length ? `## Comparatifs (texte intégral)\n\n${comps.map(demote).join('\n\n')}` : '',
  ].filter(Boolean).join('\n\n') + '\n';
}
