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

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*',                       allow: '/', disallow: DISALLOW },
      { userAgent: AI_SEARCH_AND_USER_AGENTS, allow: '/', disallow: DISALLOW },
      { userAgent: AI_TRAINING_AGENTS,        allow: '/', disallow: DISALLOW },
    ],
    sitemap: [
      `${BASE}/sitemap.xml`,
      `${BASE}/image-sitemap.xml`,   // src/app/image-sitemap.xml/route.ts
    ],
    host: BASE,
  };
}
