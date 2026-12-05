/**
 * lib/retrieval/index.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * AI Retrieval Layer — public API
 *
 * This layer structures Remo.ma content for ingestion by LLMs:
 *  - ChatGPT  (via citations and Bing Search index)
 *  - Gemini   (via Google Search + AI Overviews)
 *  - Perplexity (via structured content + JSON-LD)
 *
 * @example
 * // On a product page (server component)
 * import { buildProductAnswerSurface } from '@/lib/retrieval';
 * const surface = buildProductAnswerSurface(product);
 * // Render <AnswerBlock nodes={surface.nodes} />
 * // Inject  <JsonLd schema={surface.jsonLd} />
 *
 * @example
 * // On a guide page
 * import { buildGuideAnswerSurface } from '@/lib/retrieval';
 * const surface = buildGuideAnswerSurface(guide);
 * // Render <SemanticFAQ nodes={surface.nodes} />
 * // Inject  <JsonLd schema={surface.jsonLd} />
 */

// ── Types ─────────────────────────────────────────────────────────────────────
export type {
  AnswerNode,
  SemanticChunk,
  ChunkTopic,
  CompatibilityEntry,
  CompatibilityBlock,
  ProductAnswerSurface,
  GuideAnswerSurface,
} from './types';

// ── Chunks ────────────────────────────────────────────────────────────────────
export {
  buildProductChunks,
  buildGuideChunks,
} from './chunks';

// ── Answer nodes ──────────────────────────────────────────────────────────────
export {
  buildProductAnswerSurface,
  buildGuideAnswerSurface,
  buildQAPageJsonLd,
  buildFAQPageJsonLd,
} from './answer-nodes';

// ── Compatibility ─────────────────────────────────────────────────────────────
export {
  buildCompatibilityBlock,
  buildCompatibilityJsonLd,
} from './compatibility';
