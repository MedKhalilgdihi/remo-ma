'use client';

/**
 * WebMcpTools — registers a read-only WebMCP tool for in-browser AI agents.
 * ─────────────────────────────────────────────────────────────────────────────
 * `search_catalog`: search the catalogue by phone model and get the products
 * (name, price in MAD, URL) as JSON, from /api/search — the same endpoint as
 * the search dropdown. Nothing is changed or ordered.
 *
 * WebMCP is a draft (Chrome origin trial): `document.modelContext`, earlier
 * `navigator.modelContext`. Browsers without it skip this entirely. The
 * homepage search form is also a declarative tool (search_products,
 * components/home/WideBanner.tsx).
 *
 * Small inline script, not a React effect: the tool exists as soon as the
 * page is parsed, without waiting for hydration, so an agent or a checker
 * that reads the tools right after load finds it even on a slow connection
 * or if a client component fails. If modelContext only appears later (a
 * polyfill loaded by the agent), it tries once more on `load`.
 * Everything is in try/catch: it can never break the page.
 *
 * 'use client' so that the script is in the page once (HTML), not a second time
 * in the React data. It still runs while the page is being read.
 */

import { WEBMCP_INLINE_SCRIPT } from '@/lib/agents/webmcp-script';

export default function WebMcpTools() {
  return <script id="webmcp-tools" dangerouslySetInnerHTML={{ __html: WEBMCP_INLINE_SCRIPT }} />;
}
