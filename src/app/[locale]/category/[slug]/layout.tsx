import { notFound } from 'next/navigation';
import { isDirectVisit, loadCategory } from '@/lib/catalog/page-data.server';

/** Sets the HTTP status before loading.tsx starts the answer (see page-data.server.ts). */
export default async function CategoryLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params:   Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (await isDirectVisit() && !(await loadCategory(slug))) notFound();
  return children;
}
