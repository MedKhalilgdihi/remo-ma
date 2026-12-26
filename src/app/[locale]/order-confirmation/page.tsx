'use client';

/**
 * Order Confirmation ("thank you") page — Remo.ma
 *
 * Checkout redirects here with ?id=&number=&total= (checkout/page.tsx).
 * useSearchParams() requires a Suspense boundary in Next.js 15.
 *
 * Every promise on this page comes from lib/geo/facts.ts (delivery days,
 * return window, payment) — no "confirmation within 24h" or WhatsApp
 * contact unless a real number is configured.
 */

import { Suspense, useMemo } from 'react';
import Link from '@/components/ui/ShopLink';
import { useParams, useSearchParams } from 'next/navigation';
import {
  CheckCircle2, Package, Truck, Phone, Banknote, ShoppingBag, ArrowRight, Share2,
} from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import {
  DELIVERY_DAYS_TYPICAL,
  RETURN_WINDOW_DAYS,
  getPublicWhatsAppNumber,
  daysFr,
  withinDaysAr,
} from '@/lib/geo/facts';

// ─── Loading skeleton shown while params resolve ──────────────────────────────

function ConfirmationSkeleton() {
  return (
    <div className="min-h-[70vh] bg-[var(--color-surface-warm)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="bg-white rounded-[24px] border border-[var(--color-surface-border)] overflow-hidden">
          <div className="bg-[var(--color-primary)] h-[200px] animate-pulse" />
          <div className="p-8 space-y-4">
            <div className="h-4 bg-[var(--color-surface-muted)] rounded-full animate-pulse w-3/4" />
            <div className="h-4 bg-[var(--color-surface-muted)] rounded-full animate-pulse w-1/2" />
            <div className="h-4 bg-[var(--color-surface-muted)] rounded-full animate-pulse w-2/3" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Inner component — reads search params ────────────────────────────────────

function OrderConfirmationContent() {
  const params       = useParams<{ locale: string }>();
  const searchParams = useSearchParams();
  const locale       = params?.locale ?? 'fr';
  const isRTL        = locale === 'ar';

  const orderNumber = searchParams.get('number') ?? '';
  const orderId     = searchParams.get('id')     ?? '';
  const total       = parseFloat(searchParams.get('total') ?? '0') || 0;
  const reference   = orderNumber || orderId;
  const whatsapp    = getPublicWhatsAppNumber();
  const t           = DELIVERY_DAYS_TYPICAL;

  // Share with friends (generic WhatsApp share sheet — no store number needed)
  const shareUrl = useMemo(() => {
    const msg = isRTL
      ? `طلبت للتو من Remo.ma — إكسسوارات الهاتف والحاسوب مع الدفع عند الاستلام: https://remo.ma/ar`
      : `Je viens de commander sur Remo.ma — accessoires téléphone, audio et PC, paiement à la livraison : https://remo.ma/fr`;
    return `https://wa.me/?text=${encodeURIComponent(msg)}`;
  }, [isRTL]);

  const steps = [
    { Icon: CheckCircle2, label: isRTL ? 'تم استلام طلبك' : 'Commande reçue', done: true },
    { Icon: Phone,        label: isRTL ? 'تأكيد الطلب معك' : 'Confirmation de votre commande', done: false },
    { Icon: Package,      label: isRTL ? 'التحضير والتغليف' : 'Préparation et emballage', done: false },
    {
      Icon: Truck,
      label: isRTL
        ? `التوصيل خلال ${t.min} إلى ${t.max} أيام عمل`
        : `Livraison en ${t.min} à ${t.max} jours ouvrés`,
      done: false,
    },
  ];

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="min-h-[70vh] bg-[var(--color-surface-warm)] flex items-center justify-center px-4 py-10 sm:py-14">
      <div className="w-full max-w-lg">

        <div className="bg-white rounded-[24px] border border-[var(--color-surface-border)] overflow-hidden shadow-[var(--shadow-card)]">

          {/* Brand header */}
          <div className="bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)] px-8 py-10 text-center">
            <div className="w-[72px] h-[72px] rounded-full bg-white/15 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 size={38} strokeWidth={2} className="text-white" aria-hidden="true" />
            </div>
            <h1 className="text-[26px] font-extrabold text-white tracking-tight">
              {isRTL ? 'شكراً، تم تسجيل طلبك' : 'Merci, votre commande est enregistrée'}
            </h1>
            <p className="text-white/85 text-[14.5px] mt-2 leading-relaxed">
              {isRTL
                ? 'سنتصل بك لتأكيد الطلب قبل الشحن.'
                : 'Nous vous contactons pour confirmer la commande avant l’expédition.'}
            </p>
          </div>

          <div className="px-6 sm:px-8 py-6 space-y-3">

            {reference && (
              <div className="flex items-center justify-between py-3.5 px-4 bg-[var(--color-surface-warm)] rounded-[14px]">
                <span className="flex items-center gap-2.5 text-[13px] text-[var(--color-text-secondary)]">
                  <Package size={16} strokeWidth={1.75} aria-hidden="true" />
                  {isRTL ? 'رقم الطلب' : 'N° de commande'}
                </span>
                <span className="text-[16px] font-bold text-[var(--color-text-primary)] tabular-nums">#{reference}</span>
              </div>
            )}

            {total > 0 && (
              <div className="flex items-center justify-between py-3.5 px-4 bg-[var(--color-surface-warm)] rounded-[14px]">
                <span className="text-[13px] text-[var(--color-text-secondary)]">
                  {isRTL ? 'المبلغ الإجمالي' : 'Montant total'}
                </span>
                <span className="text-[18px] font-bold text-[var(--color-text-primary)] tabular-nums">{formatPrice(total)}</span>
              </div>
            )}

            <div className="flex items-start gap-3 rounded-[14px] bg-[var(--color-brand-soft)] p-4">
              <Banknote size={18} strokeWidth={1.75} className="text-[var(--color-primary)] flex-none mt-0.5" aria-hidden="true" />
              <p className="text-[13.5px] text-[var(--color-brand-ink)] leading-relaxed">
                {isRTL
                  ? `الدفع عند الاستلام، دون أي دفع مسبق. إرجاع مجاني ${withinDaysAr(RETURN_WINDOW_DAYS)}.`
                  : `Paiement à la livraison, sans avance. Retour gratuit sous ${daysFr(RETURN_WINDOW_DAYS)}.`}
              </p>
            </div>

            {/* Next steps */}
            <ol className="rounded-[14px] border border-[var(--color-surface-border)] divide-y divide-[var(--color-surface-border)]">
              {steps.map(({ Icon, label, done }) => (
                <li key={label} className={cn('flex items-center gap-3 px-4 py-3', done && 'bg-[var(--color-brand-soft)]/60')}>
                  <Icon
                    size={16}
                    strokeWidth={done ? 2.25 : 1.75}
                    className={cn('flex-none', done ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)]')}
                    aria-hidden="true"
                  />
                  <span className={cn('text-[13.5px]', done ? 'font-semibold text-[var(--color-primary)]' : 'text-[var(--color-text-secondary)]')}>
                    {label}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* Actions */}
          <div className="px-6 sm:px-8 pb-8 space-y-2.5">
            <Link
              href={`/${locale}`}
              className="w-full flex items-center justify-center gap-2 h-[50px] rounded-[14px] bg-[var(--color-cta)] text-white text-[14.5px] font-semibold hover:bg-[var(--color-cta-hover)] transition-colors"
            >
              <ShoppingBag size={17} strokeWidth={2} aria-hidden="true" />
              {isRTL ? 'مواصلة التسوق' : 'Continuer mes achats'}
            </Link>

            <Link
              href={`/${locale}/track-order`}
              className="w-full flex items-center justify-center gap-2 h-[46px] rounded-[14px] border border-[var(--color-surface-border)] text-[var(--color-text-primary)] text-[14px] font-medium hover:bg-[var(--color-surface-warm)] transition-colors"
            >
              {isRTL ? 'تتبع طلبي' : 'Suivre ma commande'}
              <ArrowRight size={15} strokeWidth={2} className={isRTL ? 'rotate-180' : ''} aria-hidden="true" />
            </Link>

            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 h-[44px] rounded-[14px] text-[13.5px] font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
            >
              <Share2 size={15} strokeWidth={1.75} aria-hidden="true" />
              {isRTL ? 'شارك ريمو.ما مع أصدقائك' : 'Recommander Remo.ma à un ami'}
            </a>
          </div>
        </div>

        <p className="text-center text-[12.5px] text-[var(--color-text-muted)] mt-5">
          {isRTL ? 'سؤال حول طلبك؟ ' : 'Une question sur votre commande ? '}
          {whatsapp ? (
            <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--color-primary)] hover:underline">
              WhatsApp
            </a>
          ) : (
            <a href="mailto:contact@remo.ma" className="font-semibold text-[var(--color-primary)] hover:underline">
              contact@remo.ma
            </a>
          )}
        </p>
      </div>
    </div>
  );
}

// ─── Page export — wraps content in Suspense (required for useSearchParams) ───

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={<ConfirmationSkeleton />}>
      <OrderConfirmationContent />
    </Suspense>
  );
}
