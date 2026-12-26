'use client';

import { useEffect } from 'react';
import Link from '@/components/ui/ShopLink';
import { useParams } from 'next/navigation';
import { AlertCircle, RefreshCw, ArrowLeft } from 'lucide-react';

export default function ProductError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const params = useParams();
  const locale = (params?.locale as string) || 'fr';
  const isAr = locale === 'ar';

  useEffect(() => {
    console.error('[remo.ma] Product page error:', error.message, error.digest);
  }, [error]);

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="min-h-[50vh] flex items-center justify-center px-6"
    >
      <div className="text-center max-w-md">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[var(--color-error-bg)] mb-5">
          <AlertCircle size={24} className="text-[var(--color-error)]" />
        </div>

        <h1 className="text-[20px] font-bold text-[var(--color-text-primary)] mb-2">
          {isAr ? 'تعذّر تحميل المنتج' : 'Produit indisponible'}
        </h1>

        <p className="text-[13px] text-[var(--color-text-muted)] mb-6 leading-relaxed">
          {isAr
            ? 'لم نتمكن من تحميل هذا المنتج. يرجى المحاولة مرة أخرى أو تصفح المنتجات الأخرى.'
            : 'Impossible de charger ce produit. Veuillez réessayer ou parcourir nos autres produits.'}
        </p>

        <div className="flex items-center justify-center gap-3">
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[var(--radius-md)] bg-[var(--color-cta)] text-white text-[13px] font-semibold hover:opacity-90 transition-opacity"
          >
            <RefreshCw size={14} />
            {isAr ? 'إعادة المحاولة' : 'Réessayer'}
          </button>

          <Link
            href={`/${locale}/deals`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[var(--radius-md)] border border-[var(--color-surface-border)] text-[13px] font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)] transition-colors"
          >
            <ArrowLeft size={14} className={isAr ? 'rotate-180' : ''} />
            {isAr ? 'تصفح المنتجات' : 'Voir les produits'}
          </Link>
        </div>
      </div>
    </div>
  );
}
