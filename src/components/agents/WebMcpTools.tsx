'use client';

/**
 * WebMcpTools — registers a read-only WebMCP tool for in-browser AI agents.
 * ─────────────────────────────────────────────────────────────────────────────
 * `search_catalog`: search the catalogue by phone model and get the products
 * (name, price in MAD, stock, URL) as JSON, from /api/search — the same
 * endpoint as the search dropdown. Nothing is changed or ordered.
 *
 * WebMCP is a draft (Chrome origin trial): `document.modelContext`, earlier
 * `navigator.modelContext`. Browsers without it skip this entirely. The
 * homepage search form is also a declarative tool (search_products,
 * components/home/WideBanner.tsx). Renders nothing.
 */

import { useEffect } from 'react';
import { WEBMCP_SCRIPT_TOOL } from '@/lib/agents/mcp-info';

interface ModelContextLike {
  registerTool: (tool: unknown, options?: { signal?: AbortSignal }) => unknown;
  unregisterTool?: (name: string) => unknown;
}

interface SearchApiProduct {
  slug: string;
  nameFr: string;
  nameAr: string;
  price: number;
}

function getModelContext(): ModelContextLike | null {
  const doc = document as unknown as { modelContext?: ModelContextLike };
  const nav = navigator as unknown as { modelContext?: ModelContextLike };
  const mc = doc.modelContext ?? nav.modelContext;
  return mc && typeof mc.registerTool === 'function' ? mc : null;
}

export default function WebMcpTools({ locale }: { locale: string }) {
  useEffect(() => {
    const mc = getModelContext();
    if (!mc) return;

    const lang = locale === 'ar' ? 'ar' : 'fr';
    const controller = new AbortController();
    let registration: unknown;

    const tool = {
      name: WEBMCP_SCRIPT_TOOL,
      title: 'Search Remo.ma products',
      description:
        'Search the Remo.ma catalogue (phone cases and pouches sold in Morocco) by phone model or keywords. ' +
        'Returns up to 12 products with price in Moroccan dirhams (MAD) and product URL. A case fits only the exact model in its name. Read-only.',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Phone model or keywords, e.g. "iPhone 15 Pro", "Galaxy A55".' },
          limit: { type: 'integer', minimum: 1, maximum: 12, description: 'Maximum number of products (default 6).' },
        },
        required: ['query'],
      },
      annotations: { readOnlyHint: true },
      async execute(input: { query?: unknown; limit?: unknown } = {}, options?: { signal?: AbortSignal }) {
        const query = typeof input.query === 'string' ? input.query.trim().slice(0, 100) : '';
        if (query.length < 2) {
          return { content: [{ type: 'text', text: 'query must have at least 2 characters.' }], isError: true };
        }
        const limit = typeof input.limit === 'number' ? Math.min(Math.max(Math.trunc(input.limit), 1), 12) : 6;
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(query)}&locale=${lang}&limit=${limit}`,
          { signal: options?.signal },
        );
        if (!res.ok) {
          return { content: [{ type: 'text', text: 'Search is unavailable right now.' }], isError: true };
        }
        const data = (await res.json()) as { products?: SearchApiProduct[] };
        const products = (data.products ?? []).map(p => ({
          name:     lang === 'ar' ? (p.nameAr || p.nameFr) : p.nameFr,
          price:    p.price,
          currency: 'MAD',
          url:      `${window.location.origin}/${lang}/product/${p.slug}`,
        }));
        return { content: [{ type: 'text', text: JSON.stringify({ query, products }) }] };
      },
    };

    try {
      registration = mc.registerTool(tool, { signal: controller.signal });
      // Newer drafts return a promise; a rejection (e.g. duplicate) is not fatal
      (registration as Promise<unknown> | undefined)?.catch?.(() => {});
    } catch {
      // Unsupported shape of this draft API: ignore
    }

    return () => {
      controller.abort();
      const reg = registration as { unregister?: () => void } | undefined;
      try {
        if (typeof reg?.unregister === 'function') reg.unregister();
        else mc.unregisterTool?.(WEBMCP_SCRIPT_TOOL);
      } catch {
        // already gone
      }
    };
  }, [locale]);

  return null;
}
