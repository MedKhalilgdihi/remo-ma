/**
 * lib/geo/llms.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Builders for /llms.txt and /llms-full.txt (llmstxt.org format) and
 * /agents.md (instructions for AI shopping agents, the convention Shopify
 * stores publish; /llms.txt repeats them).
 *
 * Agent instructions describe ONLY what this site really does: browse public
 * pages, order through the checkout in a browser, cash on delivery. The only
 * agent interfaces are READ-ONLY (lib/agents/mcp-info.ts): an MCP server
 * (search, product, policies) and WebMCP search tools. There is no ordering
 * API (no UCP / ACP checkout): never advertise one.
 *
 * /llms.txt follows llmstxt.org strictly: H1, blockquote, free text without
 * headings, then H2 sections made only of link lists. Longer instructions
 * live in /agents.md and /llms-full.txt.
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
import type { DeviceEntry } from '@/lib/catalog/device-index';
import { devicesWithProducts } from '@/lib/catalog/device-pages';
import { MAX_CATALOG_PAGES } from '@/lib/catalog/limits';
import { getCitiesSortedByRank, formatDeliveryTime, getCityShippingFee } from '@/lib/lso/cities';
import { secondItemFact } from '@/lib/offers/second-item';
import { storeDefinition, storeTitle } from '@/lib/brand/store-scope';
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
  storeFactsMarkdown,
  type MdLocale,
} from './markdown';
import {
  MCP_ENDPOINT,
  MCP_CARD_URL,
  MCP_TOOL_NAMES,
  WEBMCP_FORM_TOOL,
  WEBMCP_SCRIPT_TOOL,
} from '@/lib/agents/mcp-info';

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
    for (let page = 1; page <= MAX_CATALOG_PAGES; page++) {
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

/** Current offer as a fact line; empty when there is none. */
function offerLine(locale: 'fr' | 'ar'): string[] {
  const fact = secondItemFact(locale);
  return fact ? [locale === 'ar' ? `- العرض: ${fact}` : `- Offre : ${fact}`] : [];
}

// ── Shared sections ───────────────────────────────────────────────────────────

/**
 * H1 + summary + verified facts (no headings: llmstxt.org free-text part).
 * agents: 'below' when the agent instructions follow in the same file,
 * 'link' when they only live in /agents.md.
 */
function header(opts: { agents?: 'below' | 'link' } = {}): string {
  return [
    `# ${STORE_IDENTITY.name}`,
    '',
    // What the catalogue really holds: lib/brand/store-scope.ts (no phones, no computers)
    `> ${storeDefinition('fr')} Coques pour iPhone, Samsung, Xiaomi, Honor, Oppo, Realme, OnePlus, Google Pixel et d'autres marques. Livraison dans tout le Maroc, paiement à la livraison. Site bilingue français (/fr) et arabe (/ar).`,
    '',
    `Faits vérifiés (synchronisés avec le checkout le ${FACTS_SYNCED_AT}) :`,
    `- Livraison : ${deliverySentence('fr')}`,
    `- Frais : ${shippingFeeSentence('fr')}`,
    `- Paiement : ${paymentSentence('fr')}`,
    `- Retours : ${returnsSentence('fr')}`,
    ...offerLine('fr'),
    `- Zone : livraison au Maroc uniquement. Prix en dirhams marocains (MAD).`,
    `- Langues : français (${SITE_URL}/fr) et arabe (${SITE_URL}/ar)`,
    `- Contact : ${STORE_IDENTITY.email}`,
    `- Recherche : ${SITE_URL}/fr/search?q={mots-clés}`,
    `- Version Markdown d'une fiche produit : ${SITE_URL}/md/{fr|ar}/product/{slug}.md`,
    ...(opts.agents === 'below' ? [`- Instructions pour les agents IA : ${SITE_URL}/agents.md (reprises ci-dessous)`] : []),
    ...(opts.agents === 'link' ? [`- Instructions pour les agents IA : ${SITE_URL}/agents.md`] : []),
    `- Serveur MCP en lecture seule : ${MCP_ENDPOINT} (outils ${MCP_TOOL_NAMES.join(', ')} ; fiche : ${MCP_CARD_URL})`,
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
    `Vous pouvez aider un acheteur à trouver un accessoire sur ${STORE_IDENTITY.name} et à commander pour lui sur le site. Il n'y a pas d'API de commande pour les agents (ni UCP, ni ACP) : la commande se fait sur les pages publiques décrites ici. Pour chercher et lire, des outils en lecture seule existent :`,
    `- Serveur MCP (Streamable HTTP, sans authentification) : ${MCP_ENDPOINT}. Outils : search_products (recherche par modèle ou mot-clé, prix en MAD), get_product (fiche complète), get_store_policies (livraison, frais, paiement, retours). Fiche du serveur : ${MCP_CARD_URL}.`,
    `- WebMCP, pour les agents dans le navigateur : l'outil ${WEBMCP_SCRIPT_TOOL} (résultats de recherche en JSON) sur toutes les pages, et le formulaire ${WEBMCP_FORM_TOOL} (ouvre la page de résultats) sur la page d'accueil.`,
    '',
    '### Trouver un produit',
    `- Recherche : ${SITE_URL}/fr/search?q={modèle du téléphone ou type de produit} (en arabe : ${SITE_URL}/ar/search?q=…).`,
    `- Catégories : ${SITE_URL}/fr/category/{slug} (liste ci-dessous).`,
    `- Fiche produit : ${SITE_URL}/fr/product/{slug}. Version Markdown : ${SITE_URL}/md/fr/product/{slug}.md (prix, disponibilité, description).`,
    `- Toutes les pages publiques : ${SITE_URL}/sitemap.xml.`,
    '- Compatibilité : une coque convient uniquement au modèle exact indiqué dans son nom (une coque « iPhone 15 » ne va pas sur un « iPhone 15 Pro »). Vérifiez le modèle exact du téléphone de l\'acheteur avant de recommander.',
    '- Chargeurs, câbles, adaptateurs, écouteurs et manettes : vérifiez sur la fiche la prise (USB-C, Lightning, jack, HDMI…) et l\'appareil compatible.',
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

/**
 * Device pages (lib/catalog/device-index.ts): only indexed ones (two in-stock
 * products or more). llms.txt keeps the `limit` biggest and links the hub;
 * llms-full.txt lists them all with their count and price range.
 */
function devicesSection(devices: readonly DeviceEntry[], limit?: number): string {
  if (!devices.length) return '';
  const shown = limit ? devices.slice(0, limit) : devices;
  const price = (d: DeviceEntry) => d.minPrice > 0
    ? (d.minPrice === d.maxPrice ? `, ${mad(d.minPrice)} MAD` : `, ${mad(d.minPrice)} à ${mad(d.maxPrice)} MAD`)
    : '';
  return [
    '## Coques par modèle de téléphone',
    ...shown.map(d => `- [Coques ${d.label}](${SITE_URL}/fr/compatibilite/${d.key}): ${d.inStock} en stock${price(d)}`),
    ...(limit && devices.length > limit
      ? [`- [Tous les modèles (${devices.length} pages)](${SITE_URL}/fr/compatibilite): liste complète par marque`]
      : []),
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

/**
 * The departments (top-level categories) with what each one holds, then their
 * sub-categories: an engine reads the whole range of the shop in a few lines
 * before the long list of phone brands.
 */
function categoriesSection(categories: Category[]): string {
  if (!categories.length) return '';
  const link  = (c: Category) => `- [${c.name.fr}](${SITE_URL}/fr/category/${c.slug}): ${c.productCount} produit${(c.productCount ?? 0) > 1 ? 's' : ''}`;
  const about = (c: Category) => (c.description?.fr ? `. ${c.description.fr}` : '');
  const departments = categories.filter(c => !c.parentId);
  const others      = categories.filter(c => c.parentId);
  return [
    ...(departments.length ? [['## Rayons', ...departments.map(c => link(c) + about(c))].join('\n')] : []),
    ...(others.length ? [['## Catégories', ...others.map(link)].join('\n')] : []),
  ].join('\n\n');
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
    ...(hasDevicePages ? [`- [Coques par modèle de téléphone](${SITE_URL}/fr/compatibilite)`] : []),
    `- [Nous contacter](${SITE_URL}/fr/contact)`,
    `- [Conditions de vente](${SITE_URL}/fr/conditions-generales)`,
    `- [Politique de confidentialité](${SITE_URL}/fr/confidentialite)`,
    `- [Plan du site](${SITE_URL}/fr/plan-du-site)`,
  ].join('\n');
}

/** Arabic facts as a plain list: llms.txt free-text part (no heading). */
function arabicFactsList(): string {
  return [
    'بالعربية :',
    `- المتجر: ${storeDefinition('ar')}`,
    `- التوصيل: ${deliverySentence('ar')}`,
    `- الرسوم: ${shippingFeeSentence('ar')}`,
    `- الدفع: ${paymentSentence('ar')}`,
    `- الإرجاع: ${returnsSentence('ar')}`,
    ...offerLine('ar'),
    '- للوكلاء الأذكياء: الطلب يتم من صفحات الموقع فقط، والدفع نقداً عند الاستلام. لا تُرسل أي طلب دون موافقة صريحة من المشتري.',
  ].join('\n');
}

/** Arabic pages — links only (llms.txt H2 sections are link lists). */
function arabicLinksSection(): string {
  return [
    '## بالعربية',
    `- [الصفحة الرئيسية بالعربية](${SITE_URL}/ar)`,
    `- [التوصيل والرسوم والإرجاع](${SITE_URL}/ar/livraison)`,
    `- [من نحن](${SITE_URL}/ar/a-propos)`,
    `- [اتصل بنا](${SITE_URL}/ar/contact)`,
    `- [شروط البيع](${SITE_URL}/ar/conditions-generales)`,
    `- [الصفحة الرئيسية بصيغة Markdown](${SITE_URL}/md/ar/page/home.md)`,
  ].join('\n');
}

/** Agent resources — links only. */
function agentLinksSection(): string {
  return [
    '## Pour les agents IA',
    `- [Instructions pour les agents (agents.md)](${SITE_URL}/agents.md): chercher, vérifier la compatibilité et commander pour un acheteur`,
    `- [Serveur MCP en lecture seule — fiche](${MCP_CARD_URL}): endpoint ${MCP_ENDPOINT}, outils ${MCP_TOOL_NAMES.join(', ')}`,
    `- [Page d'accueil en Markdown](${SITE_URL}/md/fr/page/home.md): faits, catégories et prix ; toute page catégorie, produit, guide ou comparatif répond aussi en Markdown à « Accept: text/markdown »`,
    `- [Exemple de recherche](${SITE_URL}/fr/search?q=iphone%2016): remplacez le texte après q= par le modèle du téléphone ou le type de produit (chargeur, écouteurs, support voiture…)`,
  ].join('\n');
}

function arabicSection(): string {
  return [
    '## بالعربية',
    `- التوصيل: ${deliverySentence('ar')}`,
    `- الرسوم: ${shippingFeeSentence('ar')}`,
    `- الدفع: ${paymentSentence('ar')}`,
    `- الإرجاع: ${returnsSentence('ar')}`,
    ...offerLine('ar'),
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
    header({ agents: 'link' }),
    `Agents IA : commande uniquement sur le site, paiement à la livraison, jamais sans l'accord explicite de l'acheteur. Instructions complètes : ${SITE_URL}/agents.md.`,
    arabicFactsList(),
    agentLinksSection(),
    guidesSection('fr'),
    comparisonsSection('fr'),
    devicesSection(devices, 25),
    categoriesSection(categories),
    citiesSection(),
    productsSection(products, '## Produits populaires'),
    keyPagesSection(devices.length > 0),
    arabicLinksSection(),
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
    header({ agents: 'below' }),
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

// ── Homepage in Markdown (/md/{fr|ar}/page/home.md) ───────────────────────────

/**
 * The homepage for agents: what the store sells, its policies, the categories
 * that hold products, popular products with their prices, delivery by city.
 * Served at /md/{locale}/page/home.md and, through content negotiation
 * (Accept: text/markdown), at /, /fr and /ar themselves.
 */
export async function buildHomeMarkdown(locale: MdLocale): Promise<string> {
  const isAr = locale === 'ar';
  const [products, categories] = await Promise.all([safeBestSellers(12), safeCategories()]);

  const L = isAr
    ? {
        title:    `# ${storeTitle('ar').replace(STORE_IDENTITY.name, STORE_IDENTITY.nameAr)}`,
        summary:  `> ${storeDefinition('ar')} التوصيل لكل المغرب والدفع عند الاستلام. الأسعار بالدرهم المغربي (MAD).`,
        cats:     '## الفئات',
        prods:    '## منتجات رائجة',
        cities:   '## التوصيل حسب المدينة',
        pages:    '## صفحات مهمة',
        agents:   '## للوكلاء الأذكياء',
        products: (n: number) => `${n} منتج`,
        inStock:  'متوفر',
        outStock: 'غير متوفر حالياً',
        cur:      'درهم',
        sep:      '، ',
      }
    : {
        title:    `# ${storeTitle('fr')}`,
        summary:  `> ${storeDefinition('fr')} Livraison dans tout le Maroc, paiement à la livraison. Prix en dirhams marocains (MAD).`,
        cats:     '## Catégories',
        prods:    '## Produits populaires',
        cities:   '## Livraison par ville',
        pages:    '## Pages clés',
        agents:   '## Pour les agents IA',
        products: (n: number) => `${n} produit${n > 1 ? 's' : ''}`,
        inStock:  'en stock',
        outStock: 'rupture de stock',
        cur:      'MAD',
        sep:      ', ',
      };

  // Departments first, then the biggest sub-categories
  const listed = [...categories.filter(c => !c.parentId), ...categories.filter(c => c.parentId)].slice(0, 24);
  const cats = listed.length
    ? [L.cats, ...listed.map(c =>
        `- [${isAr ? (c.name.ar || c.name.fr) : c.name.fr}](${SITE_URL}/${locale}/category/${c.slug}): ${L.products(c.productCount ?? 0)}`)].join('\n')
    : '';

  const prods = products.length
    ? [L.prods, ...products.map(p => {
        const name  = isAr ? (p.name.ar || p.name.fr) : p.name.fr;
        const stock = p.status === 'out_of_stock' ? L.outStock : L.inStock;
        return `- [${name}](${SITE_URL}/${locale}/product/${p.slug}): ${mad(p.price)} ${L.cur}${L.sep}${stock} — Markdown : ${markdownUrl(locale, 'product', p.slug)}`;
      })].join('\n')
    : '';

  const cities = getCitiesSortedByRank();
  const citiesBlock = cities.length
    ? [L.cities, ...cities.map(c =>
        `- [${isAr ? c.nameAr : c.nameFr}](${SITE_URL}/${locale}/livraison/${c.slug}): ${getCityShippingFee(c)} ${L.cur}${L.sep}${formatDeliveryTime(c, locale)}`)].join('\n')
    : '';

  const pages = isAr
    ? [
        L.pages,
        `- [التوصيل والرسوم والإرجاع](${SITE_URL}/ar/livraison)`,
        `- [العروض](${SITE_URL}/ar/deals)`,
        `- [من نحن](${SITE_URL}/ar/a-propos)`,
        `- [اتصل بنا](${SITE_URL}/ar/contact)`,
        `- [شروط البيع](${SITE_URL}/ar/conditions-generales)`,
        `- [سياسة الخصوصية](${SITE_URL}/ar/confidentialite)`,
        `- [البحث](${SITE_URL}/ar/search?q=iphone%2016)`,
      ].join('\n')
    : [
        L.pages,
        `- [Livraison, frais et retours](${SITE_URL}/fr/livraison)`,
        `- [Promotions](${SITE_URL}/fr/deals)`,
        `- [À propos](${SITE_URL}/fr/a-propos)`,
        `- [Nous contacter](${SITE_URL}/fr/contact)`,
        `- [Conditions de vente](${SITE_URL}/fr/conditions-generales)`,
        `- [Politique de confidentialité](${SITE_URL}/fr/confidentialite)`,
        `- [Recherche](${SITE_URL}/fr/search?q=iphone%2016)`,
      ].join('\n');

  const agents = [
    L.agents,
    `- [agents.md](${SITE_URL}/agents.md)`,
    `- [llms.txt](${SITE_URL}/llms.txt)`,
    `- [MCP server card](${MCP_CARD_URL}): ${MCP_ENDPOINT} (${MCP_TOOL_NAMES.join(', ')})`,
  ].join('\n');

  return [
    L.title,
    L.summary,
    `${storeFactsMarkdown(locale)}\n- ${isAr ? 'التواصل' : 'Contact'} : ${STORE_IDENTITY.email}`,
    cats,
    prods,
    citiesBlock,
    pages,
    agents,
  ].filter(Boolean).join('\n\n') + '\n';
}
