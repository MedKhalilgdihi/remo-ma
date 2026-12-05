/**
 * ImageJsonLd -- Server Component
 *
 * Renders structured ImageObject JSON-LD for all product images.
 * Injected into product pages to enable:
 * - Google Images rich results
 * - Google Lens product recognition
 * - AI visual understanding (GPT-4V, Gemini Vision, etc.)
 * - Image licensing metadata (Google Images "License" badge)
 *
 * Usage:
 *   <ImageJsonLd schemas={buildProductImageSchemas(product, locale)} />
 */

import JsonLd from './JsonLd';
import type { ImageObjectSchema } from '@/lib/iseo';

interface ImageJsonLdProps {
  schemas:  ImageObjectSchema[];
  pageUrl?: string;   // the canonical URL this image appears on
}

export default function ImageJsonLd({ schemas, pageUrl }: ImageJsonLdProps) {
  if (schemas.length === 0) return null;

  // Inject @context on each schema for standalone validity
  // Or emit as a single @graph for efficiency
  const graphSchema = {
    '@context': 'https://schema.org',
    '@graph':   schemas.map((s, i) => ({
      ...s,
      // Link back to page for the representative image
      ...(i === 0 && pageUrl ? { contentLocation: { '@type': 'Place', name: 'Maroc' } } : {}),
    })),
  };

  return <JsonLd schema={graphSchema} id="image-metadata" />;
}
