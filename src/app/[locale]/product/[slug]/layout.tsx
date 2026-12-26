import { notFound } from 'next/navigation';
import { loadProduct } from '@/lib/catalog/page-data.server';

/**
 * A missing product answers 404, an outage 500 — decided here, above
 * loading.tsx, so the status is right. No headers() (page-data.server.ts
 * isDirectVisit): this page is stored and served to every visitor.
 */
export default async function ProductLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params:   Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!(await loadProduct(slug))) notFound();
  return children;
}
