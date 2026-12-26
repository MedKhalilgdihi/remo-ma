'use client';

/**
 * Track Order — /[locale]/track-order
 *
 * Allows customers to look up their order status by order number + the phone
 * number given at checkout (or the e-mail, which is optional at checkout).
 * Fetches from WooCommerce REST API via our Next.js proxy route.
 *
 * Order statuses mapped to Moroccan-friendly labels (FR + AR).
 * Visual timeline shows progress through order lifecycle.
 */

import { useState } from 'react';
import Link from '@/components/ui/ShopLink';
import { useLocale } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Package,
  Search,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  ArrowRight,
  MapPin,
  Phone,
  RotateCcw,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatPrice } from '@/lib/utils';
import { saveReviewStart } from '@/lib/reviews/handoff';

/* ─── Types ─────────────────────────────────────────────────────────────── */

interface OrderLineItem {
  id: number;
  name: string;
  quantity: number;
  total: string;
  image?: { src: string };
}

interface OrderData {
  id: number;
  number: string;
  status: string;
  /** Delivered, and reviews are open */
  can_review?: boolean;
  date_created: string;
  total: string;
  shipping_total: string;
  /** Offers taken off the order (negative amounts) */
  discounts?: number[];
  line_items: OrderLineItem[];
  billing: {
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    city: string;
    address_1: string;
  };
  shipping: {
    first_name: string;
    last_name: string;
    city: string;
    address_1: string;
  };
}

/* ─── Status config ──────────────────────────────────────────────────────── */

const STATUS_CONFIG: Record<string, {
  labelFr: string;
  labelAr: string;
  icon: React.ReactNode;
  color: string;
  bg: string;
  step: number;
}> = {
  pending: {
    labelFr: 'En attente de paiement',
    labelAr: 'في انتظار الدفع',
    icon: <Clock size={18} strokeWidth={2} />,
    color: 'var(--color-gold)',
    bg: 'var(--color-warning-bg)',
    step: 1,
  },
  processing: {
    labelFr: 'En cours de traitement',
    labelAr: 'قيد المعالجة',
    icon: <Package size={18} strokeWidth={2} />,
    color: 'var(--color-secondary-light)',
    bg: 'var(--color-info-bg)',
    step: 2,
  },
  'on-hold': {
    labelFr: 'En attente de confirmation',
    labelAr: 'في انتظار التأكيد',
    icon: <Clock size={18} strokeWidth={2} />,
    color: 'var(--color-secondary-dark)',
    bg: 'var(--color-surface-warm)',
    step: 1,
  },
  completed: {
    labelFr: 'Livré',
    labelAr: 'تم التسليم',
    icon: <CheckCircle2 size={18} strokeWidth={2} />,
    color: 'var(--color-success)',
    bg: 'var(--color-success)/10',
    step: 4,
  },
  cancelled: {
    labelFr: 'Annulée',
    labelAr: 'ملغاة',
    icon: <XCircle size={18} strokeWidth={2} />,
    color: 'var(--color-error)',
    bg: 'var(--color-error-bg)',
    step: 0,
  },
  refunded: {
    labelFr: 'Remboursée',
    labelAr: 'تم الاسترداد',
    icon: <RotateCcw size={18} strokeWidth={2} />,
    color: 'var(--color-text-muted)',
    bg: 'var(--color-surface-warm)',
    step: 0,
  },
  failed: {
    labelFr: 'Échouée',
    labelAr: 'فشلت',
    icon: <XCircle size={18} strokeWidth={2} />,
    color: 'var(--color-error)',
    bg: 'var(--color-error-bg)',
    step: 0,
  },
};

const TIMELINE_STEPS = [
  { labelFr: 'Commande reçue',    labelAr: 'تم الاستلام',    icon: <ShoppingBag size={16} /> },
  { labelFr: 'En préparation',    labelAr: 'جاري التحضير',   icon: <Package size={16} /> },
  { labelFr: 'En livraison',      labelAr: 'في الطريق',      icon: <Truck size={16} /> },
  { labelFr: 'Livré',             labelAr: 'تم التسليم',     icon: <CheckCircle2 size={16} /> },
];

/* ─── Component ──────────────────────────────────────────────────────────── */

export default function TrackOrderPage() {
  const locale = useLocale();
  const isRTL  = locale === 'ar';

  const [orderId, setOrderId]   = useState('');
  /** Phone number (default) or e-mail: an "@" means e-mail */
  const [contact, setContact]   = useState('');
  const [loading, setLoading]   = useState(false);
  const [order, setOrder]       = useState<OrderData | null>(null);
  const [error, setError]       = useState<string | null>(null);

  /* ── Search handler ── */
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId.trim() || !contact.trim()) return;

    setLoading(true);
    setError(null);
    setOrder(null);

    try {
      const value = contact.trim();
      const param = value.includes('@') ? 'email' : 'phone';
      const res = await fetch(
        `/api/track-order?id=${encodeURIComponent(orderId.trim().replace(/^#/, ''))}&${param}=${encodeURIComponent(value)}`,
      );
      const data = await res.json();

      if (res.status === 429) {
        setError(
          isRTL
            ? 'محاولات كثيرة. انتظر بضع دقائق ثم أعد المحاولة.'
            : 'Trop de tentatives. Patientez quelques minutes puis réessayez.',
        );
      } else if (!res.ok || data.error) {
        setError(
          isRTL
            ? 'لم يتم العثور على الطلب. تحقق من رقم الطلب ورقم الهاتف المستعمل عند الطلب.'
            : 'Commande introuvable. Vérifiez le numéro de commande et le téléphone utilisé lors de la commande.',
        );
      } else {
        setOrder(data);
      }
    } catch {
      setError(
        isRTL
          ? 'حدث خطأ في الاتصال. حاول مرة أخرى.'
          : 'Erreur de connexion. Réessayez.',
      );
    } finally {
      setLoading(false);
    }
  };

  const cfg     = order ? (STATUS_CONFIG[order.status] ?? STATUS_CONFIG.processing) : null;
  const isBad   = order ? (order.status === 'cancelled' || order.status === 'refunded' || order.status === 'failed') : false;

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="container-remo py-10 min-h-[70vh] max-w-[680px] mx-auto">

      {/* ── Header ── */}
      <div className="mb-8 text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-[var(--radius-lg)] bg-[var(--color-surface-muted)] mb-4">
          <Package size={22} strokeWidth={1.8} className="text-[var(--color-text-primary)]" />
        </div>
        <h1 className="text-[length:var(--text-section-lg)] font-black text-[var(--color-text-primary)] tracking-tight">
          {isRTL ? 'تتبع طلبك' : 'Suivi de commande'}
        </h1>
        <p className="text-[13.5px] text-[var(--color-text-muted)] mt-1.5">
          {isRTL
            ? 'أدخل رقم طلبك ورقم الهاتف الذي استعملته عند الطلب'
            : 'Entrez votre numéro de commande et le téléphone utilisé lors de la commande'}
        </p>
      </div>

      {/* ── Search form ── */}
      <form
        onSubmit={handleSearch}
        className="bg-white border border-[var(--color-surface-border)] rounded-[var(--radius-lg)] p-5 shadow-sm mb-6"
      >
        <div className="flex flex-col gap-3">
          <div>
            <label htmlFor="track-order-id" className="block text-[11.5px] font-semibold text-[var(--color-text-muted)] uppercase tracking-wide mb-1.5">
              {isRTL ? 'رقم الطلب' : 'Numéro de commande'}
            </label>
            <input
              id="track-order-id"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder={isRTL ? 'مثال: 1042' : 'Ex: 1042'}
              className="w-full h-11 px-3.5 rounded-[var(--radius-md)] border border-[var(--color-surface-border)] text-[13.5px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-text-primary)] transition-colors"
            />
          </div>

          <div>
            <label htmlFor="track-order-contact" className="block text-[11.5px] font-semibold text-[var(--color-text-muted)] uppercase tracking-wide mb-1.5">
              {isRTL ? 'رقم الهاتف (أو البريد الإلكتروني)' : 'Téléphone (ou e-mail)'}
            </label>
            <input
              id="track-order-contact"
              type="text"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="06 XX XX XX XX"
              className="w-full h-11 px-3.5 rounded-[var(--radius-md)] border border-[var(--color-surface-border)] text-[13.5px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-text-primary)] transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !orderId.trim() || !contact.trim()}
            className={cn(
              'flex items-center justify-center gap-2 h-12 rounded-[var(--radius-md)] mt-1',
              'text-[13.5px] font-bold transition-all duration-200',
              'bg-[var(--color-text-primary)] text-white',
              'hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer',
            )}
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {isRTL ? 'جاري البحث...' : 'Recherche...'}
              </>
            ) : (
              <>
                <Search size={16} strokeWidth={2} />
                {isRTL ? 'تتبع الطلب' : 'Suivre ma commande'}
              </>
            )}
          </button>
        </div>
      </form>

      {/* ── Error ── */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-start gap-3 p-4 rounded-[var(--radius-md)] bg-[var(--color-error-bg)] border border-[var(--color-error)/20] mb-6"
          >
            <XCircle size={18} className="text-[var(--color-error)] flex-none mt-0.5" />
            <p className="text-[13px] text-[#991B1B]">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Order result ── */}
      <AnimatePresence>
        {order && cfg && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex flex-col gap-5"
          >
            {/* Status card */}
            <div
              className="rounded-[var(--radius-lg)] border p-5"
              style={{ backgroundColor: cfg.bg, borderColor: cfg.color + '33' }}
            >
              <div className={cn('flex items-center gap-3 mb-4', isRTL && 'flex-row-reverse')}>
                <span style={{ color: cfg.color }}>{cfg.icon}</span>
                <div className={isRTL ? 'text-right' : ''}>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                    {isRTL ? 'حالة الطلب' : 'Statut de la commande'}
                  </p>
                  <p className="text-[17px] font-black" style={{ color: cfg.color }}>
                    {isRTL ? cfg.labelAr : cfg.labelFr}
                  </p>
                </div>
                <div className={cn('ms-auto text-right', isRTL && 'text-left')}>
                  <p className="text-[11px] text-[var(--color-text-muted)]">
                    {isRTL ? 'رقم الطلب' : 'Commande'}
                  </p>
                  <p className="text-[14px] font-bold text-[var(--color-text-primary)]">
                    #{order.number}
                  </p>
                </div>
              </div>

              {/* Timeline (only for non-cancelled orders) */}
              {!isBad && (
                <div className="relative flex items-center justify-between pt-1">
                  {/* Progress bar */}
                  <div className="absolute top-[18px] left-[8px] right-[8px] h-[2px] bg-[var(--color-surface-border)] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        backgroundColor: cfg.color,
                        width: `${((cfg.step - 1) / 3) * 100}%`,
                      }}
                    />
                  </div>

                  {TIMELINE_STEPS.map((step, i) => {
                    const stepNum = i + 1;
                    const isDone    = stepNum < cfg.step;
                    const isCurrent = stepNum === cfg.step;
                    return (
                      <div key={i} className="relative flex flex-col items-center gap-1 z-10">
                        <div
                          className={cn(
                            'w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300',
                            isDone    ? 'text-white'  : '',
                            isCurrent ? 'text-white ring-4 ring-opacity-30'   : '',
                            !isDone && !isCurrent ? 'bg-white border-2 border-[var(--color-surface-border)] text-[var(--color-text-subtle)]' : '',
                          )}
                          style={
                            isDone || isCurrent
                              ? { backgroundColor: cfg.color, '--tw-ring-color': cfg.color } as React.CSSProperties
                              : {}
                          }
                        >
                          {isDone ? <CheckCircle2 size={16} /> : step.icon}
                        </div>
                        <span
                          className={cn('text-[9.5px] font-semibold text-center leading-tight max-w-[56px]')}
                          style={{ color: isCurrent ? cfg.color : isDone ? cfg.color : 'var(--color-text-subtle)' }}
                        >
                          {isRTL ? step.labelAr : step.labelFr}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Order date + delivery address */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white border border-[var(--color-surface-border)] rounded-[var(--radius-md)] p-4">
                <p className="text-[10.5px] font-bold uppercase tracking-wide text-[var(--color-text-muted)] mb-1">
                  {isRTL ? 'تاريخ الطلب' : 'Date de commande'}
                </p>
                <p className="text-[13px] font-semibold text-[var(--color-text-primary)]">
                  {new Date(order.date_created).toLocaleDateString(locale === 'ar' ? 'ar-MA' : 'fr-MA', {
                    day: 'numeric', month: 'long', year: 'numeric',
                  })}
                </p>
              </div>
              <div className="bg-white border border-[var(--color-surface-border)] rounded-[var(--radius-md)] p-4">
                <p className="text-[10.5px] font-bold uppercase tracking-wide text-[var(--color-text-muted)] mb-1">
                  {isRTL ? 'إجمالي الطلب' : 'Total commande'}
                </p>
                <p className="text-[14px] font-black text-[var(--color-text-primary)]">
                  {formatPrice(parseFloat(order.total))}
                </p>
              </div>
            </div>

            {/* Delivery info */}
            <div className="bg-white border border-[var(--color-surface-border)] rounded-[var(--radius-md)] p-4">
              <div className={cn('flex items-center gap-2 mb-3', isRTL && 'flex-row-reverse')}>
                <MapPin size={15} className="text-[var(--color-text-muted)]" />
                <p className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">
                  {isRTL ? 'عنوان التوصيل' : 'Adresse de livraison'}
                </p>
              </div>
              <div className={cn('text-[13px] text-[var(--color-text-primary)]', isRTL && 'text-right')}>
                <p className="font-semibold">
                  {order.shipping.first_name} {order.shipping.last_name}
                </p>
                <p className="text-[var(--color-text-muted)]">{order.shipping.address_1}</p>
                <p className="text-[var(--color-text-muted)]">{order.shipping.city}</p>
              </div>
              {order.billing.phone && (
                <div className={cn('flex items-center gap-2 mt-2 pt-2 border-t border-[var(--color-surface-border)]', isRTL && 'flex-row-reverse')}>
                  <Phone size={13} className="text-[var(--color-text-muted)]" />
                  <p className="text-[12.5px] text-[var(--color-text-muted)]">{order.billing.phone}</p>
                </div>
              )}
            </div>

            {/* Order items */}
            <div className="bg-white border border-[var(--color-surface-border)] rounded-[var(--radius-md)] overflow-hidden">
              <div className="px-4 py-3 border-b border-[var(--color-surface-border)]">
                <p className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">
                  {isRTL ? 'المنتجات' : 'Articles commandés'}
                </p>
              </div>
              <div className="divide-y divide-[var(--color-surface-border)]">
                {order.line_items.map((item) => (
                  <div key={item.id} className={cn('flex items-center gap-3 px-4 py-3', isRTL && 'flex-row-reverse')}>
                    {/* Image placeholder */}
                    <div className="w-10 h-10 rounded-lg bg-[var(--color-surface-muted)] flex-none flex items-center justify-center text-[18px]">
                      {item.image?.src ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.image.src} alt={item.name} className="w-10 h-10 object-contain rounded-lg" />
                      ) : '📦'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-[var(--color-text-primary)] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11.5px] text-[var(--color-text-muted)]">
                        {isRTL ? `الكمية: ${item.quantity}` : `Qté: ${item.quantity}`}
                      </p>
                    </div>
                    <p className="text-[13px] font-bold text-[var(--color-text-primary)] flex-none">
                      {formatPrice(parseFloat(item.total))}
                    </p>
                  </div>
                ))}
              </div>
              {/* Totals */}
              <div className="px-4 py-3 bg-[var(--color-surface-warm)] border-t border-[var(--color-surface-border)]">
                {order.discounts?.map((amount, i) => (
                  <div key={i} className={cn('flex items-center justify-between text-[12.5px] font-semibold text-[var(--color-success)] mb-1', isRTL && 'flex-row-reverse')}>
                    <span>{isRTL ? 'تخفيض' : 'Remise'}</span>
                    <span dir="ltr">−{formatPrice(-amount)}</span>
                  </div>
                ))}
                <div className={cn('flex items-center justify-between text-[12.5px] text-[var(--color-text-muted)] mb-1', isRTL && 'flex-row-reverse')}>
                  <span>{isRTL ? 'تكاليف التوصيل' : 'Frais de livraison'}</span>
                  <span>
                    {parseFloat(order.shipping_total) === 0
                      ? (isRTL ? 'مجاني' : 'Gratuit')
                      : formatPrice(parseFloat(order.shipping_total))}
                  </span>
                </div>
                <div className={cn('flex items-center justify-between text-[14px] font-black text-[var(--color-text-primary)]', isRTL && 'flex-row-reverse')}>
                  <span>{isRTL ? 'المجموع' : 'Total'}</span>
                  <span>{formatPrice(parseFloat(order.total))}</span>
                </div>
              </div>
            </div>

            {/* Delivered → ask for the review; the order and phone just typed
                go through sessionStorage, not the URL */}
            {order.can_review && (
              <Link
                href={`/${locale}/avis`}
                onClick={() => {
                  if (!contact.includes('@')) saveReviewStart({ order: String(order.id), phone: contact.trim() });
                }}
                className="flex items-center justify-center gap-2 h-12 rounded-[var(--radius-md)] bg-[var(--color-cta)] text-white text-[14px] font-semibold hover:bg-[var(--color-cta-hover)] transition-colors duration-150"
              >
                <Star size={16} aria-hidden="true" />
                {isRTL ? 'أعط رأيك في المنتجات' : 'Donner mon avis sur les produits'}
              </Link>
            )}

            {/* CTA */}
            <Link
              href={`/${locale}`}
              className={cn(
                'flex items-center justify-center gap-2 h-11 rounded-[var(--radius-md)]',
                'border border-[var(--color-surface-border)]',
                'text-[12.5px] font-semibold text-[var(--color-text-secondary)]',
                'hover:border-[var(--color-text-primary)] hover:text-[var(--color-text-primary)]',
                'transition-colors duration-150',
                isRTL && 'flex-row-reverse',
              )}
            >
              {isRTL ? 'متابعة التسوق' : 'Continuer mes achats'}
              <ArrowRight size={13} className={isRTL ? 'rotate-180' : ''} />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
