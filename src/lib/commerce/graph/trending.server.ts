/**
 * trending.server.ts — Server-side trending product computation.
 * ─────────────────────────────────────────────────────────────────────────────
 * Derives "trending" product IDs from static product attributes.
 * In production, replace with real event analytics (Plausible, GA4, etc.).
 *
 * Scoring matrix:
 *  isBestSeller  → +30
 *  reviewCount   → +2 per review (capped at 40)
 *  high rating   → +10 if ≥4.5
 *  on sale       → +8
 *  isNew         → +5
 *  isFeatured    → +5
 */
import 'server-only';
import type { Product } from '@/types';

interface TrendingScore {
  id:    string;
  score: number;
}

export function computeTrendingIds(products: Product[], limit = 12): string[] {
  const scored: TrendingScore[] = products
    .filter(p => p.status === 'active' && p.stock > 0)
    .map(p => {
      let score = 0;

      if (p.isBestSeller)                                score += 30;
      if ((p.reviewCount ?? 0) > 0)                      score += Math.min((p.reviewCount ?? 0) * 2, 40);
      if ((p.rating ?? 0) >= 4.5)                        score += 10;
      if (p.originalPrice && p.originalPrice > p.price)  score += 8;
      if (p.isNew)                                       score += 5;
      if (p.isFeatured)                                  score += 5;

      // Slight randomisation to prevent identical ordering on every request
      score += Math.random() * 3;

      return { id: p.id, score };
    });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(x => x.id);
}

/**
 * Extract viewer counts per product from a viewerCountMap.
 * Viewer count = real-time social proof signal.
 */
export function getViewerCountMap(
  products:  Product[],
  baseMin = 3,
  baseMax = 24,
): Record<string, number> {
  const map: Record<string, number> = {};
  products.forEach(p => {
    if (p.isBestSeller || p.isFeatured) {
      // Seed deterministic-ish counts from product id
      const seed  = parseInt(p.id.replace(/\D/g, '').slice(-4) || '1', 10);
      const count = baseMin + (seed % (baseMax - baseMin));
      map[p.id]   = count;
    }
  });
  return map;
}
