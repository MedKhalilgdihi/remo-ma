/**
 * GET /md/{fr|ar}/{product|guide|comparer}/{slug}.md
 * GET /md/{fr|ar}/page/home.md  (the homepage: store facts, categories, prices)
 * GET /md/{fr|ar}/category/{slug}.md?page=2  (24 products per page, like the site)
 * ─────────────────────────────────────────────────────────────────────────────
 * Markdown twin of a Remo.ma page for AI agents (ChatGPT / Claude / Perplexity
 * user-fetchers, shopping and coding agents). Same facts as the HTML page,
 * ~5–10× fewer tokens. Each HTML page advertises its twin with
 * <link rel="alternate" type="text/markdown"> (see page metadata).
 *
 * SEO safety: `Link: <html-url>; rel="canonical"` + `X-Robots-Tag: noindex`
 * keep search engines on the HTML page — agents can still read this one.
 * The ".md" suffix puts the path outside the next-intl middleware matcher.
 *
 * Also reached through content negotiation: src/middleware.ts rewrites an
 * HTML URL here when an agent sends `Accept: text/markdown` and marks the
 * request (x-remo-markdown: negotiated). That answer lives at the HTML URL,
 * so it must never be stored by a shared cache: private, no-store.
 */

import { getProduct } from '@/lib/woocommerce.server';
import { getGuide } from '@/lib/eeat/guides';
import { getComparison } from '@/lib/eeat/comparisons';
import { getExpert } from '@/lib/eeat/experts';
import { buildCategoryMarkdown } from '@/lib/geo/category-markdown.server';
import { buildHomeMarkdown } from '@/lib/geo/llms';
import {
  productToMarkdown,
  guideToMarkdown,
  comparisonToMarkdown,
  pageUrl,
  type MdLocale,
} from '@/lib/geo/markdown';

type Params = { locale: string; type: string; file: string };

/** WooCommerce did not answer: the page exists, the agent should come back. */
function unavailableResponse(): Response {
  return new Response('Temporarily unavailable, retry later.\n', { status: 503, headers: { 'Retry-After': '120' } });
}

function notFoundResponse(): Response {
  return new Response('Not found\n', {
    status:  404,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex' },
  });
}

export async function GET(request: Request, { params }: { params: Promise<Params> }) {
  const { locale, type, file } = await params;

  if ((locale !== 'fr' && locale !== 'ar') || !file.endsWith('.md')) return notFoundResponse();

  let slug: string;
  try {
    slug = decodeURIComponent(file.slice(0, -3));
  } catch {
    return notFoundResponse();
  }
  if (!slug || slug.length > 200 || /[/\\?#]/.test(slug)) return notFoundResponse();

  const loc = locale as MdLocale;
  let body: string | null = null;
  let canonical = pageUrl(loc, type, slug);

  if (type === 'page' && slug === 'home') {
    body = await buildHomeMarkdown(loc);
    canonical = `https://remo.ma/${loc}`;
  } else if (type === 'product') {
    let product;
    try {
      product = await getProduct(slug);
    } catch {
      return unavailableResponse();
    }
    if (product) body = productToMarkdown(product, loc);
  } else if (type === 'category') {
    const page = Number(new URL(request.url).searchParams.get('page') ?? 1);
    if (!Number.isInteger(page) || page < 1) return notFoundResponse();
    try {
      body = await buildCategoryMarkdown(slug, loc, page);
    } catch {
      return unavailableResponse();
    }
    if (page > 1) canonical += `?page=${page}`;
  } else if (type === 'guide') {
    const guide = getGuide(slug);
    if (guide) {
      const expert = getExpert(guide.authorId);
      const author = expert ? (loc === 'ar' ? expert.nameAr : expert.nameFr) : undefined;
      body = guideToMarkdown(guide, loc, author);
    }
  } else if (type === 'comparer') {
    const comp = getComparison(slug);
    if (comp) body = comparisonToMarkdown(comp, loc);
  }

  if (!body) return notFoundResponse();

  const negotiated = request.headers.get('x-remo-markdown') === 'negotiated';

  return new Response(body, {
    headers: {
      'Content-Type':     'text/markdown; charset=utf-8',
      'Content-Language': loc,
      'Cache-Control':    negotiated
        ? 'private, no-store'
        : 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
      ...(negotiated ? { 'Vary': 'Accept' } : {}),
      'Link':             `<${canonical}>; rel="canonical"`,
      'X-Robots-Tag':     'noindex, follow',
    },
  });
}
