/**
 * lib/geo/llms.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Builders for /llms.txt and /llms-full.txt (llmstxt.org format) and
 * /agents.md (instructions for AI shopping agents, the convention Shopify
 * stores publish; /llms.txt repeats them).
 *
 * Agent instructions describe ONLY what this site really does: browse public
 * pages, order through the checkout in a browser, cash on delivery. Remo.ma
 * has no agent API (no MCP, UCP or WebMCP endpoint): never advertise one.
 *
 * Reality check (Dec 2026): no major AI search engine has committed to
 * reading llms.txt, and most published files get few AI requests. It is still
 * cheap, useful for agents/tools that do read it, and — crucially here — it
 * is generated from the SAME sources as the pages (WooCommerce + lib/eeat +
 * lib/geo/facts), so it can never contradict them. Treat it as a bonus
 * surface, not a ranking lever: crawlable HTML + structured data come first.
 */

import 'server-only';
import { getBestSellers, getCategories, getProducts } from '@/lib/woocommerce.server';
import { getAllGuides } from '@/lib/eeat/guides';
import { getAllComparisons } from '@/lib/eeat/comparisons';
import { getExpert } from '@/lib/eeat/experts';
import type { DeviceEntity } from '@/lib/knowledge/EntityGraph';
import { devicesWithProducts } from '@/lib/catalog/device-pages';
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
  returnPolicySentence,
  getPublicWhatsAppNumber,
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

/** Whole catalogue (same query as the sitemap, so the fetch cache is shared). */
async function safeAllProducts(): Promise<Product[]> {
  const PER_PAGE = 50;
  const all: Product[] = [];
  try {
    for (let page = 1; page <= 20; page++) {
      const batch = await getProducts(
        { per_page: PER_PAGE, page, status: 'publish', orderby: 'date', order: 'desc' },
        REVALIDATE,
      );
      all.push(...batch);
      if (batch.length < PER_PAGE) break;
    }
  } catch {
    // WooCommerce unreachable — keep what was fetched
  }
  return all;
}

function mad(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

// ── Shared sections ───────────────────────────────────────────────────────────

function header(opts: { agentsLink?: boolean } = {}): string {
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
    `- Zone : livraison au Maroc uniquement. Prix en dirhams marocains (MAD).`,
    `- Langues : français (${SITE_URL}/fr) et arabe (${SITE_URL}/ar)`,
    `- Contact : ${STORE_IDENTITY.email}`,
    `- Recherche : ${SITE_URL}/fr/search?q={mots-clés}`,
    `- Version Markdown d'une fiche produit : ${SITE_URL}/md/{fr|ar}/product/{slug}.md`,
    ...(opts.agentsLink ? [`- Instructions pour les agents IA : ${SITE_URL}/agents.md (reprises ci-dessous)`] : []),
  ].join('\n');
}

/**
 * How an AI agent can help a shopper here. Every step matches the real site:
 * cart kept in the browser, checkout fields and phone format from
 * checkout/page.tsx, cash on delivery only (facts.ts), questions by e-mail.
 */
function agentsSection(): string {
  const whatsapp = getPublicWhatsAppNumber();
  const contact  = whatsapp
    ? `${STORE_IDENTITY.email} ou WhatsApp (+${whatsapp})`
    : STORE_IDENTITY.email;
  return [
    '## Instructions pour les agents IA',
    '',
    `Vous pouvez aider un acheteur à trouver un accessoire sur ${STORE_IDENTITY.name} et à commander pour lui sur le site. Il n'y a pas d'API de commande pour les agents (ni MCP, ni UCP, ni WebMCP) : utilisez les pages publiques décrites ici.`,
    '',
    '### Trouver un produit',
    `- Recherche : ${SITE_URL}/fr/search?q={modèle du téléphone} (en arabe : ${SITE_URL}/ar/search?q=…).`,
    `- Catégories : ${SITE_URL}/fr/category/{slug} (liste ci-dessous).`,
    `- Fiche produit : ${SITE_URL}/fr/product/{slug}. Version Markdown : ${SITE_URL}/md/fr/product/{slug}.md (prix, disponibilité, description).`,
    `- Toutes les pages publiques : ${SITE_URL}/sitemap.xml.`,
    '- Compatibilité : une coque convient uniquement au modèle exact indiqué dans son nom (une coque « iPhone 15 » ne va pas sur un « iPhone 15 Pro »). Vérifiez le modèle exact du téléphone de l\'acheteur avant de recommander.',
    '- Le prix et le stock peuvent changer : relisez la fiche produit juste avant de commander.',
    '',
    '### Commander pour un acheteur',
    `- La commande se fait dans un navigateur : « Ajouter au panier » sur la fiche produit, puis ${SITE_URL}/fr/cart, puis ${SITE_URL}/fr/checkout. Le panier est conservé dans ce navigateur.`,
    '- Informations demandées : prénom et nom, numéro de mobile marocain (06 ou 07), région, ville et adresse. L\'e-mail est facultatif.',
    `- ${paymentSentence('fr')} Aucune carte ni donnée bancaire n'est demandée, et rien n'est payé en ligne.`,
    '- Les frais de livraison dépendent de la ville (voir « Frais de livraison par ville ») et s\'affichent au checkout avant validation.',
    '- Avant de valider, montrez à l\'acheteur les articles, le modèle de téléphone, le total avec la livraison et l\'adresse, et attendez son accord explicite.',
    '- Ne passez jamais de commande de test ou fictive : chaque commande est préparée et livrée réellement.',
    `- Après validation, la page de confirmation affiche le numéro de commande. ${STORE_IDENTITY.name} peut appeler l'acheteur pour confirmer la commande avant l'expédition.`,
    '',
    '### Après la commande',
    `- Question sur une commande : ${contact}, avec le numéro de commande.`,
    `- Retours : ${returnPolicySentence('fr')} La demande de retour se fait par e-mail à ${STORE_IDENTITY.email}.`,
    '',
    '### Bonnes pratiques',
    '- Respectez robots.txt et limitez la fréquence de vos requêtes.',
    '- Quand vous citez un prix, un délai ou une politique, donnez le lien de la page source.',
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

/** Only device pages that hold products (others are noindex — lib/catalog/device-pages.ts). */
function devicesSection(devices: readonly DeviceEntity[]): string {
  if (!devices.length) return '';
  return [
    '## Accessoires par appareil',
    ...devices.map(d => `- [${d.nameFr}](${SITE_URL}/fr/compatibilite/${d.id}): coques et étuis prévus pour ce modèle`),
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

/**
 * /track-order is left out on purpose: its API does not exist yet, so the
 * page cannot find an order (order questions go to the e-mail above).
 */
function keyPagesSection(hasDevicePages: boolean): string {
  return [
    '## Pages clés',
    `- [À propos](${SITE_URL}/fr/a-propos)`,
    `- [Livraison, frais et retours](${SITE_URL}/fr/livraison)`,
    `- [Questions fréquentes](${SITE_URL}/fr#faq)`,
    `- [Promotions](${SITE_URL}/fr/deals)`,
    ...(hasDevicePages ? [`- [Accessoires par modèle de téléphone](${SITE_URL}/fr/compatibilite)`] : []),
    `- [Politique de confidentialité](${SITE_URL}/fr/confidentialite)`,
    `- [Plan du site](${SITE_URL}/fr/plan-du-site)`,
  ].join('\n');
}

function arabicSection(): string {
  return [
    '## بالعربية',
    `- التوصيل: ${deliverySentence('ar')}`,
    `- الرسوم: ${shippingFeeSentence('ar')}`,
    `- الدفع: ${paymentSentence('ar')}`,
    `- الإرجاع: ${returnsSentence('ar')}`,
    '- للوكلاء الأذكياء: الطلب يتم من صفحات الموقع فقط، والدفع نقداً عند الاستلام. لا تُرسل أي طلب دون موافقة صريحة من المشتري.',
    `- [الصفحة الرئيسية بالعربية](${SITE_URL}/ar)`,
  ].join('\n');
}

// ── /llms.txt ─────────────────────────────────────────────────────────────────

export async function buildLlmsTxt(): Promise<string> {
  const [products, categories, catalogue] = await Promise.all([
    safeBestSellers(15), safeCategories(), safeAllProducts(),
  ]);
  const devices = devicesWithProducts(catalogue);

  return [
    header({ agentsLink: true }),
    agentsSection(),
    guidesSection('fr'),
    comparisonsSection('fr'),
    devicesSection(devices),
    categoriesSection(categories),
    citiesSection(),
    productsSection(products, '## Produits populaires'),
    keyPagesSection(devices.length > 0),
    arabicSection(),
    [
      '## Optional',
      `- [Contenu complet (FAQ, frais par ville, catégories, produits) — llms-full.txt](${SITE_URL}/llms-full.txt)`,
      guidesSection('ar').replace("## أدلة الشراء\n", '').trim(),
      `- [Sitemap](${SITE_URL}/sitemap.xml)`,
    ].filter(Boolean).join('\n'),
  ].filter(Boolean).join('\n\n') + '\n';
}

// ── /llms-full.txt ────────────────────────────────────────────────────────────

export async function buildLlmsFullTxt(): Promise<string> {
  const [products, categories, catalogue] = await Promise.all([
    safeBestSellers(50), safeCategories(), safeAllProducts(),
  ]);
  const devices = devicesWithProducts(catalogue);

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
    header({ agentsLink: true }),
    agentsSection(),
    ['## Frais de livraison par ville', ...shippingZoneLines('fr').map(l => `- ${l}`)].join('\n'),
    `## Questions fréquentes\n\n${faqFr}`,
    `## الأسئلة الشائعة\n\n${faqAr}`,
    categoriesSection(categories),
    citiesSection(),
    devicesSection(devices),
    productsSection(products, '## Produits populaires (50)'),
    guides.length ? `## Guides d'achat (texte intégral)\n\n${guides.map(demote).join('\n\n')}` : '',
    comps.length ? `## Comparatifs (texte intégral)\n\n${comps.map(demote).join('\n\n')}` : '',
  ].filter(Boolean).join('\n\n') + '\n';
}

// ── /agents.md ────────────────────────────────────────────────────────────────

/** Agent-facing description of the store; /llms.txt repeats its instructions. */
export async function buildAgentsMd(): Promise<string> {
  const [categories, catalogue] = await Promise.all([safeCategories(), safeAllProducts()]);
  const devices = devicesWithProducts(catalogue);

  return [
    header(),
    agentsSection(),
    ['## Frais de livraison par ville', ...shippingZoneLines('fr').map(l => `- ${l}`)].join('\n'),
    categoriesSection(categories),
    keyPagesSection(devices.length > 0),
    arabicSection(),
    [
      '## Voir aussi',
      `- [Index pour les IA — llms.txt](${SITE_URL}/llms.txt)`,
      `- [Contenu complet — llms-full.txt](${SITE_URL}/llms-full.txt)`,
    ].join('\n'),
  ].filter(Boolean).join('\n\n') + '\n';
}
