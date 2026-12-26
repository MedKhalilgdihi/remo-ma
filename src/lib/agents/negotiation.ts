/**
 * lib/agents/negotiation.ts — Markdown for agents (HTTP content negotiation)
 * ─────────────────────────────────────────────────────────────────────────────
 * An AI agent that sends `Accept: text/markdown` to a page that has a
 * Markdown twin gets the twin (same URL, Content-Type: text/markdown)
 * instead of the HTML. Browsers never ask for text/markdown, so they keep
 * getting HTML. Used by src/middleware.ts: Edge runtime, no imports.
 *
 * Twins (served by src/app/md/[locale]/[type]/[file]/route.ts):
 *   /, /fr, /ar                       → /md/{fr|ar}/page/home.md
 *   /{fr|ar}/product/{slug}           → /md/{fr|ar}/product/{slug}.md
 *   /{fr|ar}/guide/{slug}             → /md/{fr|ar}/guide/{slug}.md
 *   /{fr|ar}/comparer/{slug}          → /md/{fr|ar}/comparer/{slug}.md
 *   /{fr|ar}/category/{slug}?page=2   → /md/{fr|ar}/category/{slug}.md?page=2
 *     (not with a sort, a filter or ?modele=: those lists stay HTML)
 */

export const SITE_ORIGIN = 'https://remo.ma';

const HOME = /^\/(fr|ar)\/?$/;
const PAGE = /^\/(fr|ar)\/(product|guide|comparer|category)\/([^/]+)\/?$/;

/** Query kept by a category twin: "?page=3", "" on page 1, null when the list is filtered. */
function categoryQuery(search: string): string | null {
  const query = new URLSearchParams(search);
  const page  = query.get('page');
  query.delete('page');
  for (const key of [...query.keys()]) if (!TRACKING.test(key)) return null;
  return page && /^[1-9]\d{0,3}$/.test(page) && page !== '1' ? `?page=${page}` : '';
}

/** Parameters added by ads and social networks: they do not change the page. */
const TRACKING = /^(utm_\w+|gclid|gbraid|wbraid|fbclid|msclkid|srsltid)$/;

/** Path of the Markdown twin of an HTML page, or null when it has none. */
export function markdownTwinPath(pathname: string, search = ''): string | null {
  if (pathname === '/' || pathname === '') return '/md/fr/page/home.md';

  const home = HOME.exec(pathname);
  if (home) return `/md/${home[1]}/page/home.md`;

  const page = PAGE.exec(pathname);
  if (page) {
    const query = page[2] === 'category' ? categoryQuery(search) : '';
    return query === null ? null : `/md/${page[1]}/${page[2]}/${page[3]}.md${query}`;
  }

  return null;
}

/** q-value of a media range in an Accept header (0 when absent). */
function qualityOf(accept: string, type: string): number {
  let best = 0;
  for (const part of accept.split(',')) {
    const [range, ...params] = part.trim().toLowerCase().split(';').map(s => s.trim());
    if (range !== type) continue;
    const qParam = params.find(p => p.startsWith('q='));
    const q = qParam ? Number.parseFloat(qParam.slice(2)) : 1;
    if (Number.isFinite(q)) best = Math.max(best, q);
  }
  return best;
}

/**
 * True when the client explicitly asks for Markdown and does not prefer HTML
 * (`text/markdown`, `text/markdown, text/html;q=0.9`, `text/markdown, *\/*`).
 * Wildcards alone never select Markdown: `*\/*` still gets HTML.
 */
export function prefersMarkdown(accept: string | null | undefined): boolean {
  if (!accept) return false;
  const md = qualityOf(accept, 'text/markdown');
  if (md <= 0) return false;
  return md >= qualityOf(accept, 'text/html');
}

/**
 * RFC 8288 Link header for the homepage: where agents find the site's
 * machine-readable resources (llms.txt, Markdown twin, MCP server card).
 */
export function homepageLinkHeader(locale: 'fr' | 'ar'): string {
  return [
    `<${SITE_ORIGIN}/llms.txt>; rel="describedby"; type="text/plain"`,
    `<${SITE_ORIGIN}/md/${locale}/page/home.md>; rel="alternate"; type="text/markdown"`,
    `<${SITE_ORIGIN}/agents.md>; rel="help"; type="text/markdown"`,
    `<${SITE_ORIGIN}/.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"`,
  ].join(', ');
}
