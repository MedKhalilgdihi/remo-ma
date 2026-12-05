/**
 * lib/eeat/types.ts
 * E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness)
 * Type definitions for Remo.ma's authority architecture.
 */

// ── Expert / Author ────────────────────────────────────────────────────────────

export interface Expert {
  id:          string;
  slug:        string;
  nameFr:      string;
  nameAr:      string;
  titleFr:     string;
  titleAr:     string;
  bioFr:       string;
  bioAr:       string;
  avatar:      string;        // /images/experts/[slug].webp
  /** Domains of expertise */
  domains:     ExpertDomain[];
  credentials: string[];      // e.g. ["5 ans d'expérience", "Ex-Samsung MA"]
  /** Number of guides / reviews authored */
  guideCount:  number;
  reviewCount: number;
  social?: {
    linkedin?: string;
    twitter?:  string;
  };
}

export type ExpertDomain =
  | 'smartphones'
  | 'laptops'
  | 'tablets'
  | 'audio'
  | 'accessories'
  | 'gaming'
  | 'smarthome'
  | 'photo'
  | 'general';

// ── Buying Guide ───────────────────────────────────────────────────────────────

export interface BuyingGuide {
  slug:          string;
  /** Category this guide belongs to */
  category:      string;
  /** Related taxonomy brand/series slug (optional) */
  taxonomySlug?: string;
  authorId:      string;
  publishedAt:   string;  // ISO date
  updatedAt:     string;
  readingTime:   number;  // minutes

  title:         BilingualText;
  subtitle:      BilingualText;
  intro:         BilingualText;
  /** Key buying criteria sections */
  criteria:      GuideCriterion[];
  /** Budget tiers */
  budgets:       BudgetTier[];
  /** Editor's top picks */
  picks:         EditorPick[];
  /** FAQ specific to this guide */
  faqs:          GuideFAQ[];
  /** SEO */
  metaTitle:     BilingualText;
  metaDesc:      BilingualText;
  /** Image OG */
  image:         string;
  /** Related guides */
  related:       string[];  // guide slugs
}

export interface GuideCriterion {
  id:          string;
  icon:        string;
  titleFr:     string;
  titleAr:     string;
  contentFr:   string;
  contentAr:   string;
  importance:  'essential' | 'important' | 'nice-to-have';
}

export interface BudgetTier {
  id:       string;
  labelFr:  string;
  labelAr:  string;
  minMad:   number;
  maxMad:   number | null;  // null = "et plus"
  summaryFr: string;
  summaryAr: string;
}

export interface EditorPick {
  rank:         number;
  productSlug:  string;
  reasonFr:     string;
  reasonAr:     string;
  badge?:       'best-value' | 'premium' | 'budget' | 'best-camera' | 'best-battery' | 'bestseller';
}

export interface GuideFAQ {
  questionFr: string;
  questionAr: string;
  answerFr:   string;
  answerAr:   string;
}

// ── Product Comparison ─────────────────────────────────────────────────────────

export interface ProductComparison {
  slug:        string;
  authorId:    string;
  publishedAt: string;
  updatedAt:   string;
  category:    string;

  title:       BilingualText;
  subtitle:    BilingualText;
  intro:       BilingualText;
  verdict:     BilingualText;

  products:    ComparisonProduct[];
  criteria:    ComparisonCriterion[];
  /** Winner per use case */
  winners:     ComparisonWinner[];

  metaTitle:   BilingualText;
  metaDesc:    BilingualText;
  image:       string;
  related:     string[];  // comparison slugs
}

export interface ComparisonProduct {
  productSlug: string;
  nameFr:      string;
  nameAr:      string;
  priceMad:    number;
  image:       string;
  /** Summary of key specs */
  specs:       Record<string, string>;
  /** Short pros */
  prosFr:      string[];
  prosAr:      string[];
  /** Short cons */
  consFr:      string[];
  consAr:      string[];
  /** Score 0-10 per criterion id */
  scores:      Record<string, number>;
  overallScore: number;  // 0-10
}

export interface ComparisonCriterion {
  id:       string;
  labelFr:  string;
  labelAr:  string;
  weight:   number;  // 0-1, used for weighted score
  icon:     string;
}

export interface ComparisonWinner {
  useCase:     BilingualText;
  productSlug: string;
  reasonFr:    string;
  reasonAr:    string;
}

// ── Editorial ─────────────────────────────────────────────────────────────────

export interface EditorialBadge {
  type:    'editors-choice' | 'best-value' | 'top-rated' | 'trending' | 'exclusive';
  labelFr: string;
  labelAr: string;
  color:   string;  // hex
}

// ── Shared ────────────────────────────────────────────────────────────────────

export interface BilingualText {
  fr: string;
  ar: string;
}
