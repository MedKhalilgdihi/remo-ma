/**
 * lib/retrieval/types.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Type definitions for the AI Retrieval Layer.
 *
 * This layer formats product and guide content into concise, structured units
 * that LLMs (ChatGPT, Gemini, Perplexity) can parse, cite, and surface
 * in response to user queries like "Quelle coque pour Galaxy S25 Ultra ?"
 *
 * Design principles:
 *  - Atomic: each node answers exactly one question
 *  - Concise: 1–3 sentences max per answer
 *  - Structured: machine-readable schema, human-readable text
 *  - Bilingual: FR + AR for Morocco market
 */

// ── Core retrieval node ───────────────────────────────────────────────────────

export interface AnswerNode {
  /** Unique identifier for deduplication and citation */
  id:        string;
  /** The question this node answers — retrieval key */
  questionFr: string;
  questionAr: string;
  /** The concise answer — what LLMs will cite */
  answerFr:  string;
  answerAr:  string;
  /** Confidence level for this answer */
  confidence: 'high' | 'medium' | 'low';
  /** Source product/guide slug for attribution */
  sourceId:  string;
  sourceType: 'product' | 'guide' | 'comparison';
  /** Schema.org type hint */
  schema?: 'FAQPage' | 'QAPage' | 'speakable';
}

// ── Semantic chunk ─────────────────────────────────────────────────────────────

export interface SemanticChunk {
  /** Stable ID for caching/deduplication */
  id:       string;
  /** Text content optimised for vector/keyword retrieval */
  textFr:   string;
  textAr:   string;
  /** Topical category of this chunk */
  topic:    ChunkTopic;
  /** Source entity */
  sourceId: string;
  sourceType: 'product' | 'guide';
  /** Structured signals for ranking */
  signals:  {
    brand?:    string;
    category?: string;
    device?:   string;
    price?:    number;
    currency?: 'MAD';
  };
}

export type ChunkTopic =
  | 'product_identity'   // name, brand, model
  | 'price_value'        // price, discount, value proposition
  | 'compatibility'      // works with / compatible with
  | 'key_features'       // what it does, specs
  | 'use_case'           // who it's for, when to use
  | 'delivery_trust'     // availability, shipping, warranty
  | 'comparison'         // vs competitors
  | 'buying_advice';     // how to choose, criteria

// ── Compatibility block ───────────────────────────────────────────────────────

export interface CompatibilityEntry {
  deviceName:   string;
  deviceNameAr: string;
  brand:        string;
  isConfirmed:  boolean;   // explicit match vs inferred
  notes?:       string;
  notesAr?:     string;
}

export interface CompatibilityBlock {
  productId:   string;
  productName: string;
  /** Products/devices this item is compatible with */
  compatibleWith: CompatibilityEntry[];
  /** Ecosystem it belongs to */
  ecosystem?: {
    nameFr:  string;
    nameAr:  string;
    members: string[];   // product slugs in same ecosystem
  };
  /** Retrieval-ready sentence */
  summaryFr:  string;
  summaryAr:  string;
}

// ── Answer surface ─────────────────────────────────────────────────────────────

/** A full set of Q&A nodes for a product — fed to AnswerBlock component */
export interface ProductAnswerSurface {
  productId:  string;
  productSlug: string;
  nodes:      AnswerNode[];
  compatibility?: CompatibilityBlock;
  /** JSON-LD FAQPage schema ready for injection (never QAPage) */
  jsonLd:     object;
}

/** Answer surface for a buying guide */
export interface GuideAnswerSurface {
  guideSlug: string;
  nodes:     AnswerNode[];
  /** JSON-LD FAQPage schema */
  jsonLd:    object;
}
