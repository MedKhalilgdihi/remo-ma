'use client';

/**
 * Order Confirmation Page — /[locale]/order-confirmation
 *
 * Query params (set by checkout page after successful order):
 *  ?id=ORDER_WC_ID&number=ORDER_NUMBER&total=TOTAL_AMOUNT
 *
 * Design goals:
 *  - Celebrate the purchase — positive, reassuring experience
 *  - Clear order reference for customer records
 *  - Next steps communicated plainly (SMS/call confirmation, delivery ETA)
 *  - Strong trust signals + COD-specific messaging
 *  - CTAs: continue shopping, share with WhatsApp (Morocco-specific)
 */

import { useMemo } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  Phone,
  Truck,
  Package,
  MessageCircle,
  ShoppingBag,
  Clock,
  Star,
} from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';

// ─── Delivery timeline ────────────────────────────────────────────────────────

const TIMELINE_STEPS = [
  {
    icon: CheckCircle2,
    label: 'Commande reçue',
    description: 'Votre commande a été enregistrée avec succès.',
    color: 'text-green-600',
    bg: 'bg-green-100',
    done: true,
  },
  {
    icon: Phone,
    label: 'Confirmation téléphonique',
    description: 'Notre équipe vous appellera sous 24h pour confirmer.',
    color: 'text-blue-600',
    bg: 'bg-blue-100',
    done: false,
  },
  {
    icon: Package,
    label: 'Préparation',
    description: 'Votre commande est préparée et emballée soigneusement.',
    color: 'text-purple-600',
    bg: 'bg-purple-100',
    done: false,
  },
  {
    icon: Truck,
    label: 'Livraison',
    description: 'Livraison sous 2–5 jours ouvrés selon votre région.',
    color: 'text-orange-600',
    bg: 'bg-orange-100',
    done: false,
  },
];

// ─── WhatsApp share helper ────────────────────────────────────────────────────

function buildWhatsAppUrl(orderNumber: string, total: number): string {
  const message = encodeURIComponent(
    `🛍️ Je viens de commander sur Remo.ma !\n` +
    `Commande N° ${orderNumber} — ${formatPrice(total)}\n` +
    `www.remo.ma`
  );
  return `https://wa.me/?text=${message}`;
}

// ─── Confetti animation (pure CSS) ───────────────────────────────────────────
// Using a simple burst of emoji confetti with CSS animations
// No external library needed — keeps bundle slim

function ConfettiDot({ style }: { style: React.CSSProperties }) {
  return (
    <span
      className="absolute w-2 h-2 rounded-full opacity-0"
      style={style}
    />
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function OrderConfirmationPage() {
  const params       = useParams<{ locale: string }>();
  const searchParams = useSearchParams();
  const locale       = params?.locale ?? 'fr';
  const isRTL        = locale === 'ar';

  // Extract order details from URL
  const orderNumber = searchParams.get('number') ?? '';
  const orderId     = searchParams.get('id')     ?? '';
  const totalStr    = searchParams.get('total')  ?? '0';
  const total       = parseFloat(totalStr) || 0;

  const whatsAppUrl = useMemo(
    () => buildWhatsAppUrl(orderNumber || orderId, total),
    [orderNumber, orderId, total]
  );

  const hasOrderInfo = !!(orderId || orderNumber);

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="min-h-screen bg-gradient-to-b from-green-50 to-gray-50">

      {/* ── Minimal header ── */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-center">
          <Link href={`/${locale}`} className="text-xl font-bold text-blue-600 tracking-tight">
            remo.ma
          </Link>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-12 sm:py-16">

        {/* ── Success hero ── */}
        <div className="text-center mb-10">
          {/* Success icon with ring animation */}
          <div className="relative inline-flex items-center justify-center mb-6">
            <div className="absolute w-28 h-28 rounded-full bg-green-100 animate-ping opacity-20" />
            <div className="absolute w-24 h-24 rounded-full bg-green-100" />
            <div className="relative w-20 h-20 bg-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-200">
              <CheckCircle2 className="w-11 h-11 text-white" strokeWidth={2} />
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-3">
            Commande confirmée ! 🎉
          </h1>
          <p className="text-base text-gray-600 max-w-sm mx-auto leading-relaxed">
            Merci pour votre achat. Votre commande a été reçue et sera traitée dans les plus brefs délais.
          </p>
        </div>

        {/* ── Order reference card ── */}
        {hasOrderInfo && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                  Numéro de commande
                </p>
                <p className="text-2xl font-black text-blue-600 font-mono tracking-wide">
                  #{orderNumber || orderId}
                </p>
              </div>
              {total > 0 && (
                <div className="text-right">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                    Montant total
                  </p>
                  <p className="text-2xl font-black text-gray-900">
                    {formatPrice(total)}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-2 text-sm text-gray-600">
              <Clock className="w-4 h-4 text-orange-500 flex-none" />
              <span>Paiement à la livraison — aucun pré-paiement requis</span>
            </div>
          </div>
        )}

        {/* ── What happens next ── */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden mb-6">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-base font-bold text-gray-900">Prochaines étapes</h2>
          </div>

          <div className="p-6">
            <div className="space-y-5">
              {TIMELINE_STEPS.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <div key={step.label} className="flex items-start gap-4">
                    {/* Icon + connector line */}
                    <div className="flex flex-col items-center flex-none">
                      <div className={cn('w-9 h-9 rounded-full flex items-center justify-center flex-none', step.bg)}>
                        <Icon className={cn('w-4.5 h-4.5', step.color)} />
                      </div>
                      {idx < TIMELINE_STEPS.length - 1 && (
                        <div className={cn(
                          'w-0.5 h-6 mt-1',
                          step.done ? 'bg-green-300' : 'bg-gray-200'
                        )} />
                      )}
                    </div>

                    <div className="pt-1.5">
                      <p className={cn('text-sm font-semibold', step.done ? 'text-green-700' : 'text-gray-800')}>
                        {step.done && <span className="mr-1">✓</span>}
                        {step.label}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── COD Info box ── */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 mb-6">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-none">
              <Phone className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-bold text-blue-900">Confirmation par téléphone</p>
              <p className="text-xs text-blue-700 mt-1 leading-relaxed">
                Un de nos conseillers vous contactera sous <strong>24 heures</strong> pour confirmer votre commande et les détails de livraison. Gardez votre téléphone à portée de main.
              </p>
            </div>
          </div>
        </div>

        {/* ── Action buttons ── */}
        <div className="space-y-3">
          {/* WhatsApp share (Morocco-specific, high engagement) */}
          <a
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              'w-full flex items-center justify-center gap-3 py-4 px-6 rounded-2xl',
              'bg-[#25D366] text-white text-sm font-bold',
              'hover:bg-[#20b859] active:scale-[0.98] transition-all duration-150',
              'shadow-md shadow-green-200'
            )}
          >
            <MessageCircle className="w-5 h-5" />
            Partager sur WhatsApp
          </a>

          {/* Continue shopping */}
          <Link
            href={`/${locale}`}
            className={cn(
              'w-full flex items-center justify-center gap-3 py-4 px-6 rounded-2xl',
              'bg-white border-2 border-gray-200 text-gray-800 text-sm font-bold',
              'hover:border-gray-300 hover:bg-gray-50 active:scale-[0.98] transition-all duration-150'
            )}
          >
            <ShoppingBag className="w-5 h-5 text-gray-500" />
            Continuer mes achats
          </Link>
        </div>

        {/* ── Customer support ── */}
        <div className="mt-8 text-center">
          <div className="inline-flex items-center gap-2 text-sm text-gray-500">
            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            <span>Une question ? Contactez notre service client</span>
          </div>
          <div className="flex justify-center gap-4 mt-3">
            <a
              href="tel:+212522000000"
              className="flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              Service client
            </a>
            <a
              href="https://wa.me/212522000000"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm font-medium text-green-600 hover:text-green-700 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
          </div>
        </div>

      </main>
    </div>
  );
}
