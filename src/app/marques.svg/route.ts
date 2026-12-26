/**
 * GET /marques.svg — the phone brand logos of components/ui/BrandLogo.tsx,
 * built once with the site from lib/catalog/brand-logos.ts.
 */

import { brandLogosSvg } from '@/lib/catalog/brand-logos';

export const dynamic = 'force-static';

export function GET() {
  return new Response(brandLogosSvg(), { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
}
