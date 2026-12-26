'use client';

import { useEffect } from 'react';
import Link from '@/components/ui/ShopLink';
import { useParams } from 'next/navigation';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';

export default function LocaleError({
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
    console.error('[remo.ma] Page error:', error.message, error.digest);
  }, [error]);

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="min-h-[60vh] flex items-center justify-center px-6"
    >
      <div className="text-center max-w-md">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[var(--color-error-bg)] mb-6">
          <AlertCircle size={28} className="text-[var(--color-error)]" />
        </div>

        <h1 className="text-[22px] font-bold text-[var(--color-text-primary)] mb-3">
          {isAr ? 'حدث خطأ غير متوقع' : 'Une erreur est survenue'}
        </h1>

        <p className="text-[14px] text-[var(--color-text-muted)] mb-8 leading-relaxed">
          {isAr
            ? 'نعتذر عن هذا الخطأ. يرجى المحاولة مرة أخرى أو العودة إلى الصفحة الرئيسية.'
            : 'Nous nous excusons pour cette erreur. Veuillez réessayer ou retourner à la page d\'accueil.'}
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
            href={`/${locale}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[var(--radius-md)] border border-[var(--color-surface-border)] text-[13px] font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)] transition-colors"
          >
            <Home size={14} />
            {isAr ? 'الرئيسية' : 'Accueil'}
          </Link>
        </div>

        {error.digest && (
          <p className="mt-6 text-[11px] text-[var(--color-text-subtle)] tabular-nums">
            Code: {error.digest}
          </p>
        )}
      </div>
    </div>
  );
}
