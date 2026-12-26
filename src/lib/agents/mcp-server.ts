/**
 * lib/agents/mcp-server.ts — Remo.ma MCP server (read-only)
 * ─────────────────────────────────────────────────────────────────────────────
 * A small, stateless Model Context Protocol server for AI agents, served by
 * src/app/api/mcp/route.ts over Streamable HTTP (one JSON-RPC message per
 * POST, JSON answer, no session, no SSE stream).
 *
 * Three READ-ONLY tools — the same facts as the pages:
 *   search_products     WooCommerce search (published products), price in MAD
 *   get_product         one product as Markdown (lib/geo/markdown.ts)
 *   get_store_policies  delivery, fees by city, payment, returns, how to order
 * There is no ordering tool: orders are placed by the shopper on the site.
 *
 * The catalogue functions are injected (McpDeps) so the protocol logic is
 * tested without WooCommerce (src/lib/agents/__tests__/mcp-server.test.ts).
 */

import type { Product } from '@/types';
import { productToMarkdown, storeFactsMarkdown, type MdLocale } from '@/lib/geo/markdown';
import { shippingZoneLines, STORE_IDENTITY } from '@/lib/geo/facts';
import { STORE_SCOPE_EN } from '@/lib/brand/store-scope';
import {
  AGENT_SITE_URL,
  MCP_PROTOCOL_VERSIONS,
  MCP_SERVER_INFO,
} from './mcp-info';

// ── JSON-RPC types ────────────────────────────────────────────────────────────

type JsonRpcId = string | number | null;

export interface JsonRpcResponse {
  jsonrpc: '2.0';
  id: JsonRpcId;
  result?: unknown;
  error?: { code: number; message: string; data?: unknown };
}

export const JSONRPC = {
  PARSE_ERROR:      -32700,
  INVALID_REQUEST:  -32600,
  METHOD_NOT_FOUND: -32601,
  INVALID_PARAMS:   -32602,
  INTERNAL_ERROR:   -32603,
} as const;

export interface McpDeps {
  /** Published products matching the query, best match first */
  searchProducts(query: string, limit: number): Promise<Product[]>;
  /** One product by slug, or null */
  getProduct(slug: string): Promise<Product | null>;
}

// ── Tools ─────────────────────────────────────────────────────────────────────

const LOCALE_SCHEMA = {
  type: 'string',
  enum: ['fr', 'ar'],
  description: 'Language of names and links: fr (French, default) or ar (Arabic).',
} as const;

const READ_ONLY = {
  readOnlyHint:    true,
  destructiveHint: false,
  idempotentHint:  true,
  openWorldHint:   false,
} as const;

export const MCP_TOOLS = [
  {
    name: 'search_products',
    title: 'Search the Remo.ma catalogue',
    description:
      `Search Remo.ma (Moroccan online store: ${STORE_SCOPE_EN}) by phone model or keywords, ` +
      'e.g. "iPhone 15 Pro", "Galaxy A55", "chargeur USB-C", "support voiture". Returns name, price in Moroccan dirhams (MAD), stock and page URL. ' +
      'A case fits only the exact model in its name. Read-only.',
    inputSchema: {
      type: 'object',
      properties: {
        query:  { type: 'string', minLength: 2, maxLength: 100, description: 'Phone model or keywords (French works best: chargeur, écouteurs, manette).' },
        locale: LOCALE_SCHEMA,
        limit:  { type: 'integer', minimum: 1, maximum: 12, default: 6, description: 'Maximum number of products (1-12).' },
      },
      required: ['query'],
      additionalProperties: false,
    },
    annotations: { title: 'Search products', ...READ_ONLY },
  },
  {
    name: 'get_product',
    title: 'Read one Remo.ma product',
    description:
      'Full product sheet as Markdown: price in MAD, stock, compatible phone model, description, delivery and returns. ' +
      'Use the slug from search_products or from a remo.ma/fr/product/{slug} URL. Read-only.',
    inputSchema: {
      type: 'object',
      properties: {
        slug:   { type: 'string', minLength: 1, maxLength: 200, description: 'Product slug, e.g. coque-iphone-16e-maroc-2.' },
        locale: LOCALE_SCHEMA,
      },
      required: ['slug'],
      additionalProperties: false,
    },
    annotations: { title: 'Get product', ...READ_ONLY },
  },
  {
    name: 'get_store_policies',
    title: 'Remo.ma delivery, payment and returns',
    description:
      'Delivery times, delivery fee by city, cash on delivery, free returns, contact, and how a shopper places an order on the site. Read-only.',
    inputSchema: {
      type: 'object',
      properties: { locale: LOCALE_SCHEMA },
      additionalProperties: false,
    },
    annotations: { title: 'Store policies', ...READ_ONLY },
  },
] as const;

const INSTRUCTIONS =
  `Remo.ma sells ${STORE_SCOPE_EN} in Morocco. ` +
  'Prices are in MAD; payment is cash on delivery. ' +
  'These tools only read the catalogue and policies. To order, the shopper (or an agent with the shopper\'s explicit approval) ' +
  'uses the website: product page, cart, checkout. Never place test orders. Re-check price and stock on the product page before ordering.';

// ── Helpers ───────────────────────────────────────────────────────────────────

class ToolInputError extends Error {}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
}

function readLocale(args: Record<string, unknown>): MdLocale {
  const v = args.locale;
  if (v === undefined) return 'fr';
  if (v === 'fr' || v === 'ar') return v;
  throw new ToolInputError('locale must be "fr" or "ar".');
}

function priceMad(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

function textResult(text: string, structuredContent?: Record<string, unknown>) {
  return {
    content: [{ type: 'text', text }],
    ...(structuredContent ? { structuredContent } : {}),
  };
}

function toolError(message: string) {
  return { content: [{ type: 'text', text: message }], isError: true };
}

const SLUG = /^[\p{L}\p{N}][\p{L}\p{N}_-]*$/u;

// ── Tool implementations ──────────────────────────────────────────────────────

async function searchProductsTool(args: Record<string, unknown>, deps: McpDeps) {
  const locale = readLocale(args);
  const query  = typeof args.query === 'string' ? args.query.trim() : '';
  if (query.length < 2 || query.length > 100) {
    throw new ToolInputError('query must be a string of 2 to 100 characters.');
  }
  let limit = 6;
  if (args.limit !== undefined) {
    if (typeof args.limit !== 'number' || !Number.isInteger(args.limit) || args.limit < 1 || args.limit > 12) {
      throw new ToolInputError('limit must be an integer from 1 to 12.');
    }
    limit = args.limit;
  }

  const found = (await deps.searchProducts(query, limit))
    .filter(p => p.slug && p.price > 0 && p.status !== 'inactive')
    .slice(0, limit);

  const products = found.map(p => ({
    name:     locale === 'ar' ? (p.name.ar || p.name.fr) : p.name.fr,
    slug:     p.slug,
    price:    Number(p.price.toFixed(2)),
    currency: 'MAD',
    ...(typeof p.originalPrice === 'number' && p.originalPrice > p.price
      ? { originalPrice: Number(p.originalPrice.toFixed(2)) }
      : {}),
    inStock:  p.status !== 'out_of_stock',
    url:      `${AGENT_SITE_URL}/${locale}/product/${p.slug}`,
  }));

  if (!products.length) {
    return textResult(
      locale === 'ar'
        ? `لا توجد منتجات لـ «${query}». جرّب اسم الطراز فقط (مثال: Galaxy A55) أو نوع المنتج (مثال: شاحن).`
        : `Aucun produit pour « ${query} ». Essayez seulement le modèle du téléphone (ex. : Galaxy A55) ou le type de produit (ex. : chargeur).`,
      { query, products: [] },
    );
  }

  const stockLabel = (inStock: boolean) => locale === 'ar'
    ? (inStock ? 'متوفر' : 'غير متوفر حالياً')
    : (inStock ? 'en stock' : 'rupture de stock');
  const lines = products.map(p =>
    `- [${p.name}](${p.url}) — ${priceMad(p.price)} MAD, ${stockLabel(p.inStock)} (slug: ${p.slug})`);

  return textResult(lines.join('\n'), { query, products });
}

async function getProductTool(args: Record<string, unknown>, deps: McpDeps) {
  const locale = readLocale(args);
  const slug   = typeof args.slug === 'string' ? args.slug.trim().toLowerCase() : '';
  // Slugs only: a numeric value would be read as a WooCommerce ID
  if (!slug || slug.length > 200 || !SLUG.test(slug) || /^\d+$/.test(slug)) {
    throw new ToolInputError('slug must be a product slug such as coque-iphone-16e-maroc-2.');
  }
  const product = await deps.getProduct(slug);
  if (!product || product.status === 'inactive') {
    return toolError(locale === 'ar' ? `المنتج «${slug}» غير موجود.` : `Produit « ${slug} » introuvable.`);
  }
  return textResult(productToMarkdown(product, locale));
}

function storePoliciesTool(args: Record<string, unknown>) {
  const locale = readLocale(args);
  const zones  = shippingZoneLines(locale).map(line => `- ${line}`);
  const text = locale === 'ar'
    ? [
        storeFactsMarkdown('ar'),
        '',
        '## رسوم التوصيل حسب المدينة',
        ...zones,
        '',
        '## الطلب',
        `- الطلب من الموقع: صفحة المنتج ← السلة (${AGENT_SITE_URL}/ar/cart) ← إتمام الطلب (${AGENT_SITE_URL}/ar/checkout).`,
        '- المعلومات المطلوبة: الاسم، رقم هاتف مغربي (06 أو 07)، المدينة والعنوان.',
        '- لا تُرسل أي طلب دون موافقة صريحة من المشتري، ولا طلبات تجريبية.',
        `- التواصل: ${STORE_IDENTITY.email}`,
      ].join('\n')
    : [
        storeFactsMarkdown('fr'),
        '',
        '## Frais de livraison par ville',
        ...zones,
        '',
        '## Commander',
        `- Sur le site : fiche produit → panier (${AGENT_SITE_URL}/fr/cart) → commande (${AGENT_SITE_URL}/fr/checkout).`,
        '- Informations demandées : nom, numéro de mobile marocain (06 ou 07), ville et adresse. E-mail facultatif.',
        '- Jamais de commande sans l\'accord explicite de l\'acheteur, jamais de commande de test.',
        `- Contact : ${STORE_IDENTITY.email}`,
      ].join('\n');
  return textResult(text);
}

// ── Dispatcher ────────────────────────────────────────────────────────────────

function ok(id: JsonRpcId, result: unknown): JsonRpcResponse {
  return { jsonrpc: '2.0', id, result };
}

export function rpcError(id: JsonRpcId, code: number, message: string): JsonRpcResponse {
  return { jsonrpc: '2.0', id, error: { code, message } };
}

/**
 * Handles one JSON-RPC message. Returns the response, or null for a
 * notification or a client response (HTTP 202, no body).
 */
export async function handleMcpMessage(message: unknown, deps: McpDeps): Promise<JsonRpcResponse | null> {
  if (Array.isArray(message)) {
    return rpcError(null, JSONRPC.INVALID_REQUEST, 'Batch requests are not supported.');
  }
  const msg = asRecord(message);
  if (msg.jsonrpc !== '2.0') {
    return rpcError(null, JSONRPC.INVALID_REQUEST, 'Expected a JSON-RPC 2.0 message.');
  }

  const hasId = 'id' in msg && (typeof msg.id === 'string' || typeof msg.id === 'number');
  const method = typeof msg.method === 'string' ? msg.method : null;

  // Notification (no id) or a response from the client: accepted, no answer
  if (!hasId) {
    return method || 'result' in msg || 'error' in msg
      ? null
      : rpcError(null, JSONRPC.INVALID_REQUEST, 'Missing method.');
  }
  const id = msg.id as string | number;
  if (!method) return rpcError(id, JSONRPC.INVALID_REQUEST, 'Missing method.');

  const params = asRecord(msg.params);

  switch (method) {
    case 'initialize': {
      const requested = typeof params.protocolVersion === 'string' ? params.protocolVersion : '';
      const protocolVersion = (MCP_PROTOCOL_VERSIONS as readonly string[]).includes(requested)
        ? requested
        : MCP_PROTOCOL_VERSIONS[0];
      return ok(id, {
        protocolVersion,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { ...MCP_SERVER_INFO, websiteUrl: AGENT_SITE_URL },
        instructions: INSTRUCTIONS,
      });
    }

    case 'ping':
      return ok(id, {});

    case 'tools/list':
      return ok(id, { tools: MCP_TOOLS });

    case 'tools/call': {
      const name = typeof params.name === 'string' ? params.name : '';
      const args = asRecord(params.arguments);
      if (!MCP_TOOLS.some(t => t.name === name)) {
        return rpcError(id, JSONRPC.INVALID_PARAMS, `Unknown tool: ${name || '(none)'}`);
      }
      try {
        if (name === 'search_products') return ok(id, await searchProductsTool(args, deps));
        if (name === 'get_product')     return ok(id, await getProductTool(args, deps));
        return ok(id, storePoliciesTool(args));
      } catch (err) {
        if (err instanceof ToolInputError) return ok(id, toolError(err.message));
        return ok(id, toolError('The catalogue is unavailable right now. Please retry in a moment.'));
      }
    }

    // Optional capabilities this server does not offer: empty lists
    case 'resources/list':           return ok(id, { resources: [] });
    case 'resources/templates/list': return ok(id, { resourceTemplates: [] });
    case 'prompts/list':             return ok(id, { prompts: [] });

    default:
      return rpcError(id, JSONRPC.METHOD_NOT_FOUND, `Method not found: ${method}`);
  }
}

// ── Server card (/.well-known/mcp/server-card.json) ───────────────────────────

/**
 * Discovery document. Carries both the SEP-2127 fields (name, version,
 * description, remotes) and the earlier SEP-1649 ones (serverInfo,
 * transport, capabilities) that scanners still read.
 */
export function buildServerCard() {
  return {
    name:        'ma.remo/catalogue',
    title:       MCP_SERVER_INFO.title,
    version:     MCP_SERVER_INFO.version,
    description: 'Read-only search of the Remo.ma catalogue (phone and tech accessories, MAD) and store policies.',
    websiteUrl:  AGENT_SITE_URL,
    remotes: [
      {
        type: 'streamable-http',
        url:  `${AGENT_SITE_URL}/api/mcp`,
        supportedProtocolVersions: [...MCP_PROTOCOL_VERSIONS],
      },
    ],
    protocolVersion: MCP_PROTOCOL_VERSIONS[0],
    serverInfo:  { ...MCP_SERVER_INFO },
    transport:   { type: 'streamable-http', endpoint: '/api/mcp' },
    capabilities: { tools: { listChanged: false } },
    authentication: { required: false },
    instructions: INSTRUCTIONS,
    tools: MCP_TOOLS.map(t => ({ name: t.name, title: t.title, description: t.description })),
  };
}
