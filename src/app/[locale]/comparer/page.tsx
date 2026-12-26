import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from '@/components/ui/ShopLink';
import { Scale } from 'lucide-react';
import { getAllComparisons } from '@/lib/eeat/comparisons';
import { getExpert } from '@/lib/eeat/experts';
import { SITE_URL } from '@/lib/seo/schemas';

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';
  return {
    title: { absolute: isAr ? 'مقارنة المنتجات — Remo.ma' : 'Comparatifs produits — Remo.ma' },
    description: isAr
      ? 'مقارنات تفصيلية بقلم خبراء مغاربة: هواتف، حواسيب، سماعات — اختر بثقة'
      : 'Comparatifs détaillés par nos experts marocains : smartphones, laptops, écouteurs — choisissez en confiance',
    alternates: {
      canonical: `https://remo.ma/${locale}/comparer`,
      languages: { fr: '/fr/comparer', ar: '/ar/comparer' },
    },
    openGraph: { url: `${SITE_URL}/${locale}/comparer`, type: 'website' },
  };
}

export default async function ComparaisonsIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isAr = locale === 'ar';
  const comparisons = getAllComparisons();
  // No published comparison (lib/eeat/comparisons.ts): 404 rather than an
  // empty, indexable hub.
  if (!comparisons.length) notFound();

  return (
    <div className="bg-white min-h-screen" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="container-remo py-8 sm:py-12">

        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <Scale size={20} className="text-[var(--color-primary)]" />
            <span className="text-[12px] font-bold text-[var(--color-primary)] uppercase tracking-wider">
              {isAr ? 'خبراء Remo.ma' : 'Experts Remo.ma'}
            </span>
          </div>
          <h1 className="text-[28px] sm:text-[36px] font-black text-[var(--color-text-primary)] mb-3">
            {isAr ? 'مقارنة المنتجات' : 'Comparatifs produits'}
          </h1>
          <p className="text-[16px] text-[var(--color-text-secondary)] max-w-[600px] leading-relaxed">
            {isAr
              ? 'مقارنات تفصيلية بين الأفضل في كل فئة — مُختبَر ومُقيَّم من خبرائنا في ظروف مغربية حقيقية.'
              : 'Comparatifs détaillés entre les meilleurs de chaque catégorie — testés et évalués par nos experts dans des conditions marocaines réelles.'}
          </p>
        </div>

        {/* Comparisons grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {comparisons.map(comp => {
            const title   = isAr ? comp.title.ar   : comp.title.fr;
            const desc    = isAr ? comp.metaDesc.ar : comp.metaDesc.fr;
            const expert  = getExpert(comp.authorId);
            const author  = expert ? (isAr ? expert.nameAr : expert.nameFr) : '';
            const [p1, p2] = comp.products;

            return (
              <Link
                key={comp.slug}
                href={`/${locale}/comparer/${comp.slug}`}
                className="group flex flex-col p-5 rounded-[var(--radius-xl)] bg-[var(--color-surface-card)] border border-[var(--color-surface-border)] hover:border-[var(--color-primary)] hover:shadow-md transition-all duration-200"
              >
                {/* Products preview */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex-1 text-center">
                    <p className="text-[11px] font-bold text-[var(--color-text-primary)] truncate">
                      {isAr ? p1.nameAr : p1.nameFr}
                    </p>
                    <p className="text-[12px] font-black text-[var(--color-primary)]">
                      {p1.priceMad.toLocaleString()} MAD
                    </p>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-[var(--color-surface-elevated)] flex items-center justify-center flex-none">
                    <Scale size={14} className="text-[var(--color-text-subtle)]" />
                  </div>
                  <div className="flex-1 text-center">
                    <p className="text-[11px] font-bold text-[var(--color-text-primary)] truncate">
                      {isAr ? p2.nameAr : p2.nameFr}
                    </p>
                    <p className="text-[12px] font-black text-[var(--color-primary)]">
                      {p2.priceMad.toLocaleString()} MAD
                    </p>
                  </div>
                </div>

                <h2 className="text-[14px] font-bold text-[var(--color-text-primary)] mb-1.5 line-clamp-2 group-hover:text-[var(--color-primary)] transition-colors">
                  {title}
                </h2>
                <p className="text-[12px] text-[var(--color-text-secondary)] line-clamp-2 mb-3">
                  {desc}
                </p>
                <div className="mt-auto flex items-center justify-between text-[11px] text-[var(--color-text-subtle)]">
                  <span>{author}</span>
                  <span className="text-[var(--color-primary)] font-bold group-hover:underline">
                    {isAr ? 'قارن الآن ←' : 'Comparer →'}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

      </div>
    </div>
  );
}
