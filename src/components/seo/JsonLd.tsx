/**
 * JsonLd — Server Component
 * Renders a <script type="application/ld+json"> tag.
 * Accepts a single schema object or an array of schemas.
 */

interface JsonLdProps {
  schema: Record<string, unknown> | Record<string, unknown>[];
  id?: string;
}

export default function JsonLd({ schema, id }: JsonLdProps) {
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
