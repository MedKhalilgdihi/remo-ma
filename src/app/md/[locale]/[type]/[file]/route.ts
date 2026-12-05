/**
 * GET /md/{fr|ar}/{product|guide|comparer}/{slug}.md
 * ─────────────────────────────────────────────────────────────────────────────
 * Markdown twin of a Remo.ma page for AI agents (ChatGPT / Claude / Perplexity
 * user-fetchers, shopping and coding agents). Same facts as the HTML page,
 * ~5–10× fewer tokens. Each HTML page advertises its twin with
 * <link rel="alternate" type="text/markdown"> (see page metadata).
 *
 * SEO safety: `Link: <html-url>; rel="canonical"` + `X-Robots-Tag: noindex`
 * keep search engines on the HTML page — agents can still read this one.
 * The ".md" suffix puts the path outside the next-intl middleware matcher.
 */

import { getProduct } from '@/lib/woocommerce.server';
import { getGuide } from '@/lib/eeat/guides';
import { getComparison } from '@/lib/eeat/comparisons';
import { getExpert } from '@/lib/eeat/experts';
import {
  productToMarkdown,
  guideToMarkdown,
  comparisonToMarkdown,
  pageUrl,
  type MdLocale,
} from '@/lib/geo/markdown';

type Params = { locale: string; type: string; file: string };

function notFoundResponse(): Response {
  return new Response('Not found\n', {
    status:  404,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex' },
  });
}

export async function GET(_request: Request, { params }: { params: Promise<Params> }) {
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

  if (type === 'product') {
    const product = await getProduct(slug);
    if (product) body = productToMarkdown(product, loc);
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

  return new Response(body, {
    headers: {
      'Content-Type':     'text/markdown; charset=utf-8',
      'Content-Language': loc,
      'Cache-Control':    'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
      'Link':             `<${pageUrl(loc, type, slug)}>; rel="canonical"`,
      'X-Robots-Tag':     'noindex, follow',
    },
  });
}
