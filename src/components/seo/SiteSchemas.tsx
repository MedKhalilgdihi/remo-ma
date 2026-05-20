/**
 * SiteSchemas — Server Component
 * Renders site-wide JSON-LD schemas: Organization + WebSite + LocalBusiness.
 * Included once in the root locale layout so every page gets them.
 */

import JsonLd from './JsonLd';
import {
  buildOrganizationSchema,
  buildWebSiteSchema,
  buildLocalBusinessSchema,
} from '@/lib/seo/schemas';

interface SiteSchemasProps {
  locale: string;
}

export default function SiteSchemas({ locale }: SiteSchemasProps) {
  return (
    <>
      <JsonLd id="schema-organization" schema={buildOrganizationSchema(locale)} />
      <JsonLd id="schema-website"      schema={buildWebSiteSchema(locale)} />
      <JsonLd id="schema-localbusiness" schema={buildLocalBusinessSchema(locale)} />
    </>
  );
}
