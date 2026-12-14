import type { MetadataRoute } from 'next';

/**
 * robots.txt — explicit AI-crawler policy (GEO).
 *
 * Remo.ma WANTS to be read and cited by AI answer engines, so the AI bots are
 * named and allowed explicitly (self-documenting policy; audit tools check for
 * these groups). A bot that matches a named group ignores the "*" group, so
 * every group repeats the same private-path disallow list.
 *
 * Categories (Dec 2026):
 *  - AI search / answer retrieval: OAI-SearchBot (ChatGPT search),
 *    Claude-SearchBot, PerplexityBot, DuckAssistBot
 *  - User-triggered fetchers (an assistant opening a page for a user):
 *    ChatGPT-User, Claude-User, Perplexity-User, MistralAI-User
 *  - Model training (brand knowledge inside the models themselves):
 *    GPTBot, ClaudeBot, Google-Extended (Gemini), Applebot-Extended, CCBot,
 *    meta-externalagent, Amazonbot
 *  Googlebot and Bingbot (AI Overviews / AI Mode / Copilot) fall under "*".
 *
 * Content Signals (contentsignals.org): every group also says how the
 * content may be used — search=yes (search results and links),
 * ai-input=yes (answers built from the page: RAG, grounding),
 * ai-train=yes (model training, same choice as the training group above).
 * To refuse training later, set ai-train=no in CONTENT_SIGNAL.
 *
 * NOTE: robots.txt cannot override a CDN/WAF block. If Vercel Firewall
 * "AI bots" rules are enabled, these crawlers never reach this file.
 */

const BASE = 'https://remo.ma';

/** Private / transactional paths — never useful to crawlers. */
const DISALLOW = [
  '/api/',
  '/cart',
  '/checkout',
  '/account',
  '/compare',
  '/order-confirmation',
  '/*/cart',
  '/*/checkout',
  '/*/account',
  '/*/compare',
  '/*/order-confirmation',
];

const AI_SEARCH_AND_USER_AGENTS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'DuckAssistBot',
  'MistralAI-User',
];

const AI_TRAINING_AGENTS = [
  'GPTBot',
  'ClaudeBot',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'meta-externalagent',
  'Amazonbot',
];

const CONTENT_SIGNAL = 'search=yes, ai-input=yes, ai-train=yes';

/**
 * Next's robots serializer has no field for Content-Signal. It writes each
 * user agent as `User-Agent: ${agent}\n` verbatim, so the directive rides on
 * the group's last user agent and lands right under the User-Agent lines,
 * where contentsignals.org puts it. src/app/__tests__/robots.test.ts pins
 * the serialized output, so a Next upgrade that changes this fails the tests.
 */
function withContentSignal(agents: string[]): string[] {
  return [
    ...agents.slice(0, -1),
    `${agents[agents.length - 1]}\nContent-Signal: ${CONTENT_SIGNAL}`,
  ];
}

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: withContentSignal(['*']),                       allow: '/', disallow: DISALLOW },
      { userAgent: withContentSignal(AI_SEARCH_AND_USER_AGENTS), allow: '/', disallow: DISALLOW },
      { userAgent: withContentSignal(AI_TRAINING_AGENTS),        allow: '/', disallow: DISALLOW },
    ],
    sitemap: [
      `${BASE}/sitemap.xml`,
      `${BASE}/image-sitemap.xml`,   // src/app/image-sitemap.xml/route.ts
    ],
    host: BASE,
  };
}
