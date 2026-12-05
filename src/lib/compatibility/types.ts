/**
 * lib/compatibility/types.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Typed relation interfaces for the Compatibility Engine.
 *
 * Four relation types:
 *   compatible_with   — accessory explicitly works with this device/brand
 *   recommended_for   — accessory is editorially recommended for this device
 *   ecosystem         — product belongs to / completes this brand ecosystem
 *   pairs_with        — complementary product for bundle intent
 */

// ── Relation types ────────────────────────────────────────────────────────────

export type RelationType =
  | 'compatible_with'
  | 'recommended_for'
  | 'ecosystem'
  | 'pairs_with';

export interface CompatibilityRelation {
  type:       RelationType;
  /** Target: device slug, brand slug, or product category slug */
  targetId:   string;
  targetName: { fr: string; ar: string };
  /** Confidence: explicit=from EntityGraph, inferred=from tags/name */
  confidence: 'explicit' | 'inferred';
  notes?:     { fr: string; ar: string };
}

// ── Resolved compatibility profile ───────────────────────────────────────────

export interface CompatibilityProfile {
  productId:   string;
  productSlug: string;
  productName: { fr: string; ar: string };

  /** Devices/brands this product works with */
  compatibleWith: DeviceCompatibility[];

  /** Accessory categories recommended for this product (if it's a device) */
  recommendedAccessories: AccessoryRecommendation[];

  /** Ecosystem this product belongs to or serves */
  ecosystem?: EcosystemMembership;

  /** Products that pair well in a bundle */
  pairsWith: PairingHint[];
}

export interface DeviceCompatibility {
  deviceSlug:  string;
  deviceName:  string;
  deviceNameAr: string;
  brand:       string;
  confidence:  'explicit' | 'inferred';
  notes?:      string;
  notesAr?:    string;
}

export interface AccessoryRecommendation {
  categorySlug:  string;
  categoryName:  { fr: string; ar: string };
  icon:          string;
  priority:      'essential' | 'recommended' | 'optional';
  reasonFr:      string;
  reasonAr:      string;
  /** WC search query to find compatible products */
  searchQuery?:  string;
}

export interface EcosystemMembership {
  ecosystemId:   string;
  ecosystemName: { fr: string; ar: string };
  brand:         string;
  /** Other category slugs in this ecosystem */
  complementaryCategories: string[];
}

export interface PairingHint {
  categorySlug:  string;
  categoryName:  { fr: string; ar: string };
  reasonFr:      string;
  reasonAr:      string;
  urgency:       'high' | 'medium' | 'low';
}
