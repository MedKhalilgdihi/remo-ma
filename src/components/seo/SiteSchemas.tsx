/**
 * SiteSchemas — Server Component
 * Renders site-wide JSON-LD schemas: Organization (OnlineStore) + WebSite.
 * Included once in the root locale layout so every page gets them.
 *
 * GEO: a single business entity (@id https://remo.ma/#organization).
 * LocalBusiness is intentionally NOT rendered — Remo.ma has no public street
 * address, and a second entity with another @id splits the brand identity
 * that ChatGPT / Gemini / Perplexity try to resolve.
 */

import JsonLd from './JsonLd';
import {
  buildOrganizationSchema,
  buildWebSiteSchema,
} from '@/lib/seo/schemas';

interface SiteSchemasProps {
  locale: string;
}

export default function SiteSchemas({ locale }: SiteSchemasProps) {
  return (
    <>
      <JsonLd id="schema-organization" schema={buildOrganizationSchema(locale)} />
      <JsonLd id="schema-website"      schema={buildWebSiteSchema(locale)} />
    </>
  );
}
