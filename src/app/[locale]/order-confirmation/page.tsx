'use client';

/**
 * Order Confirmation Page — Remo.ma
 *
 * useSearchParams() requires a Suspense boundary in Next.js 15.
 * Pattern: outer default export wraps content in <Suspense>,
 * inner component does the actual search-param reading.
 */

import { Suspense, useMemo } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  CheckCircle2, Package, Truck, Phone, MessageCircle,
  ShoppingBag, Clock, ArrowRight,
} from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';

// ─── Loading skeleton shown while params resolve ──────────────────────────────

function ConfirmationSkeleton() {
  return (
    <div className="min-h-screen bg-[var(--color-surface-secondary)] flex items-center justify-center px-4">
      <div className="w-full max-w-lg">
        <div className="bg-white rounded-[var(--radius-xl)] border border-[var(--color-surface-border)] overflow-hidden">
          <div className="bg-[var(--color-success)] h-[200px] animate-pulse" />
          <div className="p-8 space-y-4">
            <div className="h-4 bg-gray-100 rounded-full animate-pulse w-3/4" />
            <div className="h-4 bg-gray-100 rounded-full animate-pulse w-1/2" />
            <div className="h-4 bg-gray-100 rounded-full animate-pulse w-2/3" />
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
  const totalStr    = searchParams.get('total')  ?? '0';
  const total       = parseFloat(totalStr) || 0;

  const hasOrderRef = !!(orderId || orderNumber);

  const whatsAppMsg = useMemo(() => {
    const msg = isRTL
      ? `🛍️ لقد طلبت من Remo.ma!\nطلبية رقم ${orderNumber || orderId} — ${formatPrice(total)}\nwww.remo.ma`
      : `🛍️ Je viens de commander sur Remo.ma!\nCommande N° ${orderNumber || orderId} — ${formatPrice(total)}\nwww.remo.ma`;
    return `https://wa.me/?text=${encodeURIComponent(msg)}`;
  }, [orderNumber, orderId, total, isRTL]);

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="min-h-screen bg-[var(--color-surface-secondary)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">

        {/* ── Success card ── */}
        <div className="bg-white rounded-[var(--radius-xl)] border border-[var(--color-surface-border)] overflow-hidden shadow-sm">

          {/* Green top bar */}
          <div className="bg-[var(--color-success)] px-8 py-10 text-center">
            <div className="w-[72px] h-[72px] rounded-full bg-white/20 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 size={38} strokeWidth={2} className="text-white" />
            </div>
            <h1 className="text-[var(--text-section-lg)] font-black text-white tracking-tight">
              {isRTL ? 'تم تأكيد طلبك! 🎉' : 'Commande confirmée ! 🎉'}
            </h1>
            <p className="text-white/80 text-[13.5px] mt-2 leading-relaxed">
              {isRTL
                ? 'شكراً لثقتك بنا — سيتصل بك فريقنا قريباً'
                : 'Merci pour votre confiance — notre équipe vous contacte bientôt'}
            </p>
          </div>

          <div className="px-6 sm:px-8 py-6 space-y-4">

            {/* Order reference */}
            {hasOrderRef && (
              <div className="flex items-center justify-between py-3.5 px-4 bg-[var(--color-surface-secondary)] rounded-[var(--radius-card)]">
                <div className="flex items-center gap-2.5">
                  <Package size={15} strokeWidth={1.75} className="text-[var(--color-text-muted)]" />
                  <span className="text-[12.5px] text-[var(--color-text-muted)]">
                    {isRTL ? 'رقم الطلبية' : 'N° de commande'}
                  </span>
                </div>
                <span className="text-[15px] font-black text-[var(--color-text-primary)] font-mono">
                  #{orderNumber || orderId}
                </span>
              </div>
            )}

            {/* Total */}
            {total > 0 && (
              <div className="flex items-center justify-between py-3.5 px-4 bg-[var(--color-surface-secondary)] rounded-[var(--radius-card)]">
                <span className="text-[12.5px] text-[var(--color-text-muted)]">
                  {isRTL ? 'المبلغ الإجمالي' : 'Montant total'}
                </span>
                <span className="text-[17px] font-black text-[var(--color-text-primary)]">
                  {formatPrice(total)}
                </span>
              </div>
            )}

            {/* COD reminder */}
            <div className="flex items-start gap-3 bg-[var(--color-warning-bg)] border border-[var(--color-warning-border)] rounded-[var(--radius-card)] p-4">
              <Clock size={15} strokeWidth={1.75} className="text-[var(--color-scarcity)] flex-none mt-0.5" />
              <p className="text-[12.5px] text-[var(--color-scarcity)] leading-relaxed">
                {isRTL
                  ? '💵 الدفع عند الاستلام — لا حاجة لأي دفع مسبق'
                  : '💵 Paiement à la livraison — aucun pré-paiement requis'}
              </p>
            </div>

            {/* What happens next */}
            <div className="border border-[var(--color-surface-border)] rounded-[var(--radius-card)] overflow-hidden">
              <div className="px-4 py-3 border-b border-[var(--color-surface-border)] bg-[var(--color-surface-secondary)]">
                <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-[var(--color-text-muted)]">
                  {isRTL ? 'الخطوات القادمة' : 'Prochaines étapes'}
                </p>
              </div>
              <div className="divide-y divide-[var(--color-surface-border)]">
                {[
                  { Icon: CheckCircle2, color: 'var(--color-success)', labelFr: 'Commande reçue', labelAr: 'تم استلام الطلبية', done: true },
                  { Icon: Phone,        color: 'var(--color-secondary-light)', labelFr: 'Confirmation sous 24h', labelAr: 'تأكيد خلال 24 ساعة', done: false },
                  { Icon: Package,      color: 'var(--color-secondary-dark)', labelFr: 'Préparation & emballage', labelAr: 'التحضير والتغليف', done: false },
                  { Icon: Truck,        color: 'var(--color-gold)', labelFr: 'Livraison 2–5 jours', labelAr: 'التوصيل خلال 2-5 أيام', done: false },
                ].map(({ Icon, color, labelFr, labelAr, done }) => (
                  <div key={labelFr} className={cn('flex items-center gap-3 px-4 py-3', done && 'bg-[var(--color-success)]/5')}>
                    <Icon size={15} strokeWidth={done ? 2.5 : 1.75} style={{ color, flexShrink: 0 }} />
                    <span className={cn('text-[13px]', done ? 'font-bold text-[var(--color-success)]' : 'text-[var(--color-text-muted)]')}>
                      {isRTL ? labelAr : labelFr}
                    </span>
                    {done && <span className="ml-auto text-[10px] font-bold text-[var(--color-success)] uppercase tracking-wide">✓</span>}
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Actions */}
          <div className="px-6 sm:px-8 pb-8 space-y-3">

            {/* WhatsApp share — Morocco-specific, high engagement */}
            <a
              href={whatsAppMsg}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2.5 h-[50px] rounded-[var(--radius-card)] bg-[var(--color-whatsapp)] text-white text-[13.5px] font-bold hover:bg-[var(--color-whatsapp-dark)] transition-colors"
            >
              <MessageCircle size={16} strokeWidth={2} />
              {isRTL ? 'شارك عبر واتساب' : 'Partager sur WhatsApp'}
            </a>

            <Link
              href={`/${locale}`}
              className="w-full flex items-center justify-center gap-2.5 h-[50px] rounded-[var(--radius-card)] bg-[var(--color-text-primary)] text-white text-[13.5px] font-bold hover:opacity-90 transition-opacity"
            >
              <ShoppingBag size={16} strokeWidth={2} />
              {isRTL ? 'مواصلة التسوق' : 'Continuer mes achats'}
            </Link>

            <Link
              href={`/${locale}/track-order`}
              className={cn(
                'w-full flex items-center justify-center gap-2 h-[44px] rounded-[var(--radius-card)]',
                'border border-[var(--color-surface-border)] text-[var(--color-text-muted)]',
                'text-[12.5px] font-medium hover:bg-[var(--color-surface-secondary)] transition-colors',
              )}
            >
              {isRTL ? 'تتبع طلبيتي' : 'Suivre ma commande'}
              <ArrowRight size={13} strokeWidth={2} className={isRTL ? 'rotate-180' : ''} />
            </Link>
          </div>
        </div>

        <p className="text-center text-[11.5px] text-[var(--color-text-subtle)] mt-5">
          {isRTL
            ? 'هل لديك سؤال؟ تواصل معنا عبر واتساب'
            : 'Une question ? Contactez-nous via WhatsApp'}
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
