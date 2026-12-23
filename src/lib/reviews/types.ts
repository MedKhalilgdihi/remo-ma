/**
 * Verified reviews — shared types (safe in client components).
 *
 * The rule, checked in WordPress by the "Remo Avis vérifiés" plugin, next to
 * the orders: a review exists only if a DELIVERED order (status « Terminée »)
 * contains the product. The website never shows a review without that proof.
 */

export interface ReviewPhoto {
  url:    string;
  width:  number;
  height: number;
}

export interface ProductReview {
  id:         string;
  authorName: string;
  rating:     number;   // 1–5
  body:       string;   // may be empty: a rating alone is accepted
  date:       string;   // YYYY-MM-DD
  lang?:      'fr' | 'ar';
  photos:     ReviewPhoto[];
}

export interface ReviewSummary {
  average: number;      // rounded to 0.1
  count:   number;
  /** Number of reviews for 5, 4, 3, 2, 1 stars */
  stars:   [number, number, number, number, number];
}

/** One product of a delivered order, as shown on /avis */
export interface ReviewableItem {
  product:  number;
  slug:     string;
  name:     { fr: string; ar: string };
  image:    string;
  reviewed: boolean;
}

export interface ReviewCheckResponse {
  order:     number;
  firstName: string;
  items:     ReviewableItem[];
}

/** Reasons the customer can act on; anything else is "unavailable" */
export type ReviewErrorCode =
  | 'invalid'
  | 'not_found'
  | 'not_delivered'
  | 'not_in_order'
  | 'already_reviewed'
  | 'photo'
  | 'too_many'
  | 'unavailable';

export const REVIEW_LIMITS = {
  photos:     4,
  /** Longest side of a photo after the browser shrinks it */
  photoSide:  1600,
  /** Per photo, checked again by the API route */
  photoBytes: 4 * 1024 * 1024,
  text:       2000,
  name:       40,
} as const;
