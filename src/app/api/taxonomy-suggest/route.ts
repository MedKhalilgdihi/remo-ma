/**
 * GET /api/taxonomy-suggest?q=...&locale=...&limit=5
 *
 * Returns taxonomy entity suggestions (brands, series, devices) for a search query.
 * Used by SearchCombobox to display taxonomy shortcuts above product results.
 *
 * Response shape:
 * {
 *   suggestions: TaxonomySuggestion[]
 * }
 */

import { NextResponse } from 'next/server';
import { suggest } from '@/lib/taxonomy';
import type { TaxonomySuggestion } from '@/lib/search/types';

export const runtime = 'nodejs'; // taxonomy engine uses singleton Map — keep in Node

// Re-export for convenience
export type { TaxonomySuggestion };

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q      = searchParams.get('q')?.trim() ?? '';
  const locale = searchParams.get('locale') ?? 'fr';
  const limit  = Math.min(parseInt(searchParams.get('limit') ?? '5', 10), 8);

  if (q.length < 2) {
    return NextResponse.json({ suggestions: [] });
  }

  const entities = suggest(q, limit);

  const suggestions: TaxonomySuggestion[] = entities.map(entity => {
    switch (entity.type) {
      case 'brand':
        return {
          type:    'brand',
          id:      entity.brand.id,
          label:   entity.brand.name,
          labelAr: entity.brand.nameAr ?? entity.brand.name,
          sub:     entity.brand.origin ?? '',
          href:    `/fr/brand/${entity.brand.slug}`,
          hrefAr:  `/ar/brand/${entity.brand.slug}`,
        };

      case 'series':
        return {
          type:    'series',
          id:      entity.series!.id,
          label:   entity.series!.name,
          labelAr: entity.series!.nameAr ?? entity.series!.name,
          sub:     entity.brand.name,
          href:    `/fr/brand/${entity.brand.slug}/${entity.series!.slug}`,
          hrefAr:  `/ar/brand/${entity.brand.slug}/${entity.series!.slug}`,
        };

      case 'device':
        return {
          type:    'device',
          id:      entity.device!.id,
          label:   entity.device!.name,
          labelAr: entity.device!.nameAr ?? entity.device!.name,
          sub:     entity.brand.name,
          href:    `/fr/brand/${entity.brand.slug}/${entity.device!.slug}`,
          hrefAr:  `/ar/brand/${entity.brand.slug}/${entity.device!.slug}`,
        };
    }
  });

  return NextResponse.json(
    { suggestions },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    },
  );
}
