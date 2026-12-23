import { notFound } from 'next/navigation';
import { isDirectVisit, loadProduct } from '@/lib/catalog/page-data.server';

/** Sets the HTTP status before loading.tsx starts the answer (see page-data.server.ts). */
export default async function ProductLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params:   Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (await isDirectVisit() && !(await loadProduct(slug))) notFound();
  return children;
}
