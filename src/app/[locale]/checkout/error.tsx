'use client';

import { useEffect } from 'react';
import Link from '@/components/ui/ShopLink';
import { useParams } from 'next/navigation';
import { AlertCircle, RefreshCw, ShoppingBag } from 'lucide-react';

export default function CheckoutError({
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
    console.error('[remo.ma] Checkout error:', error.message, error.digest);
  }, [error]);

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="min-h-[50vh] flex items-center justify-center px-6"
    >
      <div className="text-center max-w-md">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[var(--color-warning-bg)] mb-5">
          <AlertCircle size={24} className="text-[var(--color-warning)]" />
        </div>

        <h1 className="text-[20px] font-bold text-[var(--color-text-primary)] mb-2">
          {isAr ? 'خطأ في الدفع' : 'Erreur de paiement'}
        </h1>

        <p className="text-[13px] text-[var(--color-text-muted)] mb-3 leading-relaxed">
          {isAr
            ? 'حدث خطأ أثناء معالجة طلبك. سلة التسوق محفوظة، يرجى المحاولة مرة أخرى.'
            : 'Une erreur est survenue lors du traitement de votre commande. Votre panier est sauvegardé, veuillez réessayer.'}
        </p>

        <p className="text-[12px] text-[var(--color-text-subtle)] mb-6">
          {isAr
            ? 'للمساعدة الفورية: تواصل معنا عبر واتساب'
            : 'Pour une aide immédiate : contactez-nous via WhatsApp'}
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
            href={`/${locale}/cart`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[var(--radius-md)] border border-[var(--color-surface-border)] text-[13px] font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)] transition-colors"
          >
            <ShoppingBag size={14} />
            {isAr ? 'عرض السلة' : 'Voir le panier'}
          </Link>
        </div>
      </div>
    </div>
  );
}
