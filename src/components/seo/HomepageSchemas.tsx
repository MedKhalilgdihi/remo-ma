/**
 * HomepageSchemas — Server Component
 * Renders homepage-specific JSON-LD: WebPage + FAQPage.
 * Add to src/app/[locale]/page.tsx (Server Component).
 */

import JsonLd from './JsonLd';
import {
  buildWebPageSchema,
  buildFAQSchema,
  getHomepageFAQ,
} from '@/lib/seo/schemas';

interface HomepageSchemasProps {
  locale: string;
}

export default function HomepageSchemas({ locale }: HomepageSchemasProps) {
  const faqEntries = getHomepageFAQ(locale);
  return (
    <>
      <JsonLd id="schema-webpage" schema={buildWebPageSchema(locale)} />
      <JsonLd id="schema-faq"     schema={buildFAQSchema(faqEntries)} />
    </>
  );
}
