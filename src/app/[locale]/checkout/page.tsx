'use client';

/**
 * Checkout Page — Remo.ma Premium
 *
 * Design aligned with Remo.ma design system.
 * Shipping cost is dynamic per city zone (not flat), free from
 * FREE_SHIPPING_THRESHOLD (lib/geo/facts.ts, owner 2026-12-13).
 * Payment: cash on delivery only (no card payment, owner 2026-12-12).
 * One city <select> grouped by region (no separate region step, no postal
 * code, no promo code field): fewer fields, faster mobile checkout.
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import Link from '@/components/ui/ShopLink';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft, Truck, ShieldCheck, Banknote,
  ChevronDown, Package, AlertCircle, Loader2,
  Phone, User, Mail, FileText, X,
} from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { useCartStore } from '@/store/cartStore';
import type { CartItem } from '@/types';
import type { CheckoutPayload } from '@/app/api/orders/route';
import {
  DELIVERY_DAYS_MIN, DELIVERY_DAYS_MAX, FREE_SHIPPING_THRESHOLD,
  orderShippingFee, qualifiesForFreeShipping, amountToFreeShipping,
} from '@/lib/geo/facts';
import { CHECKOUT_REGIONS, regionForCity } from '@/lib/geo/checkout-cities';
import { secondItemLabel, secondItemOffer, type SecondItemResult } from '@/lib/offers/second-item';
import {
  trackBeginCheckout, trackShippingInfo, trackPaymentInfo, trackPurchase, trackCheckoutError,
} from '@/lib/analytics';

/** <select> value of "my city is not in the list" (then a text field opens). */
const OTHER_CITY = '__other__';

// ─── Form ─────────────────────────────────────────────────────────────────────

interface FormValues {
  fullName: string; phone: string; email: string;
  addressLine1: string; addressLine2: string;
  /** City picked in the list, or OTHER_CITY */
  citySelect: string;
  /** Typed city when citySelect === OTHER_CITY */
  cityOther: string;
  paymentMethod: 'cod'; notes: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const INITIAL_FORM: FormValues = {
  fullName: '', phone: '', email: '',
  addressLine1: '', addressLine2: '',
  citySelect: '', cityOther: '',
  paymentMethod: 'cod', notes: '',
};

/** City sent with the order: the listed city or the typed one. */
function cityOf(v: FormValues): string {
  return v.citySelect === OTHER_CITY ? v.cityOther.trim() : v.citySelect;
}

const MESSAGES = {
  fr: {
    nameRequired:  'Nom complet requis',
    nameTwoWords:  'Prénom et nom requis',
    phoneRequired: 'Numéro requis',
    phoneFormat:   'Format invalide (ex : 06 XX XX XX XX)',
    emailFormat:   'Email invalide',
    address:       'Adresse requise',
    city:          'Ville requise',
  },
  ar: {
    nameRequired:  'الاسم الكامل مطلوب',
    nameTwoWords:  'الاسم الشخصي والعائلي مطلوبان',
    phoneRequired: 'رقم الهاتف مطلوب',
    phoneFormat:   'صيغة غير صحيحة (مثال: 06 XX XX XX XX)',
    emailFormat:   'بريد إلكتروني غير صحيح',
    address:       'العنوان مطلوب',
    city:          'المدينة مطلوبة',
  },
} as const;

function validateForm(v: FormValues, locale: 'fr' | 'ar'): FormErrors {
  const m = MESSAGES[locale];
  const e: FormErrors = {};
  if (!v.fullName.trim()) e.fullName = m.nameRequired;
  else if (v.fullName.trim().split(/\s+/).length < 2) e.fullName = m.nameTwoWords;
  const phone = v.phone.replace(/[\s\-\.]/g, '');
  if (!phone) e.phone = m.phoneRequired;
  else if (!/^(\+212|00212|0)[67]\d{8}$/.test(phone)) e.phone = m.phoneFormat;
  if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = m.emailFormat;
  if (!v.addressLine1.trim()) e.addressLine1 = m.address;
  if (!cityOf(v)) e.citySelect = m.city;
  if (v.citySelect === OTHER_CITY && !v.cityOther.trim()) e.cityOther = m.city;
  return e;
}

// ─── UI primitives ────────────────────────────────────────────────────────────

function InputField({
  id, label, required, hint, icon: Icon, error, touched, children,
  ...inputProps
}: {
  id: string; label: string; required?: boolean; hint?: string;
  icon?: React.ElementType; error?: string; touched?: boolean;
  children?: React.ReactNode;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--color-text-muted)] mb-2">
        {label}
        {required && <span className="text-[var(--color-error)] text-[10px]">*</span>}
        {hint && <span className="text-[10.5px] font-normal normal-case tracking-normal text-[var(--color-text-subtle)] ml-1">{hint}</span>}
      </label>
      <div className="relative">
        {Icon && (
          <Icon size={15} strokeWidth={1.75} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-subtle)] pointer-events-none z-10" />
        )}
        {children ?? (
          <input
            id={id}
            className={cn(
              'w-full h-[46px] rounded-[var(--radius-md)] border bg-white text-[13.5px]',
              'text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)]',
              'outline-none transition-all duration-150',
              'focus:ring-2 focus:ring-offset-0',
              Icon ? 'pl-10 pr-4' : 'px-4',
              touched && error
                ? 'border-[var(--color-error)]/60 focus:border-[var(--color-error)] focus:ring-[var(--color-error)]/10'
                : 'border-[var(--color-surface-border)] focus:border-[var(--color-text-primary)] focus:ring-black/5',
            )}
            {...inputProps}
          />
        )}
      </div>
      {touched && error && (
        <p className="mt-1.5 flex items-center gap-1 text-[11.5px] text-[var(--color-error)]">
          <AlertCircle size={12} strokeWidth={2} className="flex-none" />
          {error}
        </p>
      )}
    </div>
  );
}

function CitySelectField({
  id, label, error, touched, value, onChange, onBlur, isRTL,
}: {
  id: string; label: string; error?: string; touched?: boolean;
  value: string; onChange: (v: string) => void; onBlur?: () => void; isRTL: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--color-text-muted)] mb-2">
        {label}
        <span className="text-[var(--color-error)] text-[10px]">*</span>
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          autoComplete="address-level2"
          className={cn(
            'w-full h-[46px] rounded-[var(--radius-md)] border bg-white text-[13.5px] appearance-none',
            'text-[var(--color-text-primary)] outline-none transition-all duration-150 cursor-pointer',
            'focus:ring-2 focus:ring-offset-0',
            isRTL ? 'pr-4 pl-10' : 'pl-4 pr-10',
            touched && error
              ? 'border-[var(--color-error)]/60 focus:border-[var(--color-error)] focus:ring-[var(--color-error)]/10'
              : 'border-[var(--color-surface-border)] focus:border-[var(--color-text-primary)] focus:ring-black/5',
          )}
        >
          <option value="">{isRTL ? 'اختر مدينتك' : 'Sélectionner votre ville'}</option>
          {CHECKOUT_REGIONS.map((region) => (
            <optgroup key={region.fr} label={isRTL ? region.ar : region.fr}>
              {region.cities.map((c) => (
                <option key={c.fr} value={c.fr}>{isRTL ? c.ar : c.fr}</option>
              ))}
            </optgroup>
          ))}
          <option value={OTHER_CITY}>{isRTL ? 'مدينة أخرى…' : 'Autre ville…'}</option>
        </select>
        <ChevronDown size={15} strokeWidth={1.75} className={cn('absolute top-1/2 -translate-y-1/2 text-[var(--color-text-subtle)] pointer-events-none', isRTL ? 'left-3.5' : 'right-3.5')} />
      </div>
      {touched && error && (
        <p className="mt-1.5 flex items-center gap-1 text-[11.5px] text-[var(--color-error)]">
          <AlertCircle size={12} strokeWidth={2} className="flex-none" />
          {error}
        </p>
      )}
    </div>
  );
}

// ─── Section wrapper ──────────────────────────────────────────────────────────

function Section({ number, title, icon: Icon, children }: {
  number?: number; title: string; icon?: React.ElementType; children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-[var(--radius-lg)] border border-[var(--color-surface-border)] overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-[var(--color-surface-border)]">
        {number ? (
          <span className="w-6 h-6 rounded-full bg-[var(--color-text-primary)] text-white text-[11px] font-black flex items-center justify-center flex-none">
            {number}
          </span>
        ) : Icon ? (
          <Icon size={16} strokeWidth={1.75} className="text-[var(--color-text-muted)] flex-none" />
        ) : null}
        <h2 className="text-[14px] font-bold text-[var(--color-text-primary)]">{title}</h2>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

// ─── Order Summary ────────────────────────────────────────────────────────────

function OrderSummary({
  items, subtotal, offer, shippingCost, total, city, isRTL, onRemoveItem,
}: {
  items: CartItem[]; subtotal: number; offer: SecondItemResult; shippingCost: number;
  total: number; city: string; isRTL: boolean;
  onRemoveItem?: (itemId: string) => void;
}) {
  const isFree    = qualifiesForFreeShipping(subtotal);
  const remaining = amountToFreeShipping(subtotal);

  return (
    <div className="space-y-4">
      {/* Items list */}
      <div className="space-y-3">
        {items.map((item) => {
          const name = isRTL ? (item.product.name.ar || item.product.name.fr) : item.product.name.fr;
          return (
            <div key={item.id} className="flex items-center gap-3">
              <div className="relative h-12 w-12 flex-none">
                <div className="absolute inset-0 overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-surface-border)] bg-[var(--color-surface-secondary)]">
                  {item.product.images[0] ? (
                    <Image src={item.product.images[0].url} alt={name} fill quality={60} className="object-contain p-1" sizes="48px" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Package size={18} className="text-[var(--color-text-subtle)]" />
                    </div>
                  )}
                </div>
                {/* Outside the rounded box, which would cut it */}
                <span className="absolute -end-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--color-text-primary)] px-1 text-[10px] font-bold tabular-nums text-[var(--color-bg)]">
                  {item.quantity}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[12.5px] font-medium text-[var(--color-text-primary)] line-clamp-1">{name}</p>
                {item.selectedVariants && Object.keys(item.selectedVariants).length > 0 && (
                  <p className="text-[11px] text-[var(--color-text-muted)] mt-0.5">{Object.values(item.selectedVariants).join(', ')}</p>
                )}
              </div>
              <span className="text-[13px] font-semibold text-[var(--color-text-primary)] flex-none">{formatPrice(item.totalPrice)}</span>
              {onRemoveItem && (
                <button
                  type="button"
                  onClick={() => onRemoveItem(item.id)}
                  className="w-7 h-7 flex items-center justify-center rounded-full flex-none text-[var(--color-text-subtle)] hover:bg-red-50 hover:text-[var(--color-error)] transition-all duration-150"
                  title={isRTL ? 'حذف' : 'Supprimer'}
                  aria-label={isRTL ? 'حذف' : 'Supprimer'}
                >
                  <X size={13} strokeWidth={2.5} />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Divider */}
      <div className="border-t border-[var(--color-surface-border)] pt-4 space-y-2">
        <div className="flex justify-between text-[12.5px] text-[var(--color-text-muted)]">
          <span>{isRTL ? 'المجموع الفرعي' : 'Sous-total'}</span>
          <span>{formatPrice(subtotal)}</span>
        </div>

        {offer.discount > 0 && (
          <div className="flex justify-between text-[12.5px] font-semibold text-[var(--color-success)]">
            <span>{secondItemLabel(isRTL, offer.percents)}</span>
            <span dir="ltr">−{formatPrice(offer.discount)}</span>
          </div>
        )}

        <div className="flex justify-between text-[12.5px] text-[var(--color-text-muted)]">
          <span className="flex items-center gap-1.5">
            <Truck size={11} strokeWidth={1.75} />
            {isRTL ? 'التوصيل' : 'Livraison'}
          </span>
          <span className="font-semibold">
            {isFree
              ? <span className="text-[var(--color-success)]">{isRTL ? 'مجاني' : 'Gratuite'}</span>
              : city ? formatPrice(shippingCost) : '—'}
          </span>
        </div>

        <div className="flex justify-between text-[15px] font-black text-[var(--color-text-primary)] pt-2 border-t border-[var(--color-surface-border)]">
          <span>{isRTL ? 'المجموع' : 'Total'}</span>
          <span>{formatPrice(total)}</span>
        </div>
      </div>

      {/* Free delivery info */}
      <div className="bg-[var(--color-info-bg)] border border-[var(--color-info-border)] rounded-[var(--radius-md)] p-3">
        <p className="text-[11.5px] text-[var(--color-info-text)] flex items-center gap-1.5">
          <Truck size={12} strokeWidth={1.75} className="flex-none" />
          {isFree
            ? (isRTL ? 'التوصيل مجاني لطلبك.' : 'La livraison de votre commande est gratuite.')
            : (isRTL
                ? `أضف ${formatPrice(remaining)} ليصبح التوصيل مجانياً (من ${FREE_SHIPPING_THRESHOLD} درهم).`
                : `Plus que ${formatPrice(remaining)} pour la livraison gratuite (dès ${FREE_SHIPPING_THRESHOLD} DH).`)}
        </p>
      </div>

      {/* Trust */}
      <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
        {[
          { icon: Banknote, label: isRTL ? 'الدفع عند الاستلام' : 'Paiement à la livraison', color: 'var(--color-success)' },
          { icon: Truck,    label: isRTL ? `التوصيل من ${DELIVERY_DAYS_MIN} إلى ${DELIVERY_DAYS_MAX} أيام` : `Livraison ${DELIVERY_DAYS_MIN} à ${DELIVERY_DAYS_MAX} jours`, color: 'var(--color-secondary-light)' },
        ].map(({ icon: Icon, label, color }) => (
          <div key={label} className="flex items-center gap-1.5">
            <Icon size={12} strokeWidth={2} style={{ color }} />
            <span className="text-[11px] text-[var(--color-text-muted)]">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Payment method ───────────────────────────────────────────────────────────
// Cash on delivery is the only method, so this is a notice, not a choice.

function PaymentMethodNotice({ isRTL }: { isRTL: boolean }) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-[var(--radius-card)] border-2 border-[var(--color-text-primary)] bg-[var(--color-surface-muted)]">
      <Banknote size={18} strokeWidth={1.75} className="text-[var(--color-text-primary)] flex-none" aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <p className="text-[13.5px] font-semibold text-[var(--color-text-primary)]">
          {isRTL ? 'الدفع عند الاستلام' : 'Paiement à la livraison'}
        </p>
        <p className="text-[11.5px] text-[var(--color-text-muted)] mt-0.5">
          {isRTL
            ? 'تدفع نقداً عند استلام طلبك. لا نطلب أي بيانات بنكية.'
            : 'Vous payez en espèces à la réception. Aucune donnée bancaire n\'est demandée.'}
        </p>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function CheckoutPage() {
  const params = useParams<{ locale: string }>();
  const locale = params?.locale ?? 'fr';
  const isRTL  = locale === 'ar';
  const router = useRouter();

  const { items, clearCart, removeItem } = useCartStore();
  const msgLocale: 'fr' | 'ar' = isRTL ? 'ar' : 'fr';

  const [form, setForm]             = useState<FormValues>(INITIAL_FORM);
  const [errors, setErrors]         = useState<FormErrors>({});
  const [touched, setTouched]       = useState<Partial<Record<keyof FormValues, boolean>>>({});
  const [submitting, setSubmitting]   = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [mounted, setMounted]         = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false); // prevents cart-empty redirect after order
  const firstErrorRef = useRef<HTMLDivElement>(null);

  // Wait for Zustand hydration before computing totals
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setMounted(true); }, []);

  // Compute subtotal directly from items — bypass Zustand partialize hydration issue
  // (store's subtotal stays 0 after page reload since it's not in partialize)
  const computedSubtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);

  // Only show totals after Zustand hydration (prevents SSR mismatch)
  // shippingCost is 0 until user selects a city — avoids showing default 30 DH prematurely
  const city         = cityOf(form);
  const realSubtotal = mounted ? computedSubtotal : 0;
  const shippingCost = (mounted && city) ? orderShippingFee(city, realSubtotal) : 0;
  const offer        = secondItemOffer(mounted ? items : []);
  const { discount } = offer;
  const total        = realSubtotal - discount + shippingCost;

  // Redirect to cart if empty — but NOT after a successful order (orderPlaced flag)
  useEffect(() => {
    if (mounted && items.length === 0 && !orderPlaced) router.replace(`/${locale}/cart`);
  }, [mounted, items.length, locale, router, orderPlaced]);

  // Funnel steps, each counted once per checkout (lib/analytics.ts)
  const tracked = useRef({ begin: false, shipping: false, payment: false });
  useEffect(() => {
    if (!mounted || items.length === 0) return;
    if (!tracked.current.begin) {
      tracked.current.begin = true;
      trackBeginCheckout(items);
    }
    if (city && !tracked.current.shipping) {
      tracked.current.shipping = true;
      trackShippingInfo(items, shippingCost);
    }
  }, [mounted, items, city, shippingCost]);

  const handleChange = useCallback((field: keyof FormValues, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (touched[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  }, [touched]);

  const handleBlur = useCallback((field: keyof FormValues) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const fe = validateForm(form, msgLocale);
    setErrors((prev) => ({ ...prev, [field]: fe[field] }));
  }, [form, msgLocale]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const allTouched = Object.keys(form).reduce((a, k) => ({ ...a, [k]: true }), {} as Record<keyof FormValues, boolean>);
    setTouched(allTouched);
    const ve = validateForm(form, msgLocale);
    setErrors(ve);
    if (Object.keys(ve).length > 0) {
      trackCheckoutError('validation', Object.keys(ve));
      setTimeout(() => firstErrorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    if (!tracked.current.payment) {
      tracked.current.payment = true;
      trackPaymentInfo(items);
    }
    try {
      const payload: CheckoutPayload = {
        formData: {
          fullName: form.fullName.trim(), phone: form.phone.replace(/[\s\-\.]/g, ''),
          email: form.email.trim() || undefined, addressLine1: form.addressLine1.trim(),
          addressLine2: form.addressLine2.trim() || undefined, city,
          region: regionForCity(city) || undefined,
          paymentMethod: form.paymentMethod, notes: form.notes.trim() || undefined,
        },
        items: items.map((i) => ({ productId: i.productId, sku: i.product.sku, productName: i.product.name.fr, quantity: i.quantity, unitPrice: i.unitPrice })),
        subtotal: realSubtotal, shippingCost, discount, total,
      };
      const res  = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error ?? (isRTL ? 'حدث خطأ غير متوقع' : 'Erreur inattendue'));
      trackPurchase({ number: String(data.orderNumber), total: Number(data.total), shipping: shippingCost }, items);
      setOrderPlaced(true); // block the cart-empty redirect BEFORE clearing cart
      clearCart();
      router.push(`/${locale}/order-confirmation?id=${data.orderId}&number=${data.orderNumber}&total=${data.total}`);
    } catch (err) {
      trackCheckoutError('order');
      setSubmitError(err instanceof Error ? err.message : (isRTL ? 'حدث خطأ غير متوقع' : 'Erreur inattendue'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  }, [form, msgLocale, city, isRTL, items, realSubtotal, discount, shippingCost, total, clearCart, router, locale, setOrderPlaced]);

  if (items.length === 0) return null;

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="min-h-screen bg-[var(--color-surface-secondary)]">

      {/* ── Top bar ── */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-[12px] border-b border-[var(--color-surface-border)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-[60px] relative flex items-center justify-between gap-4">
          <Link href={`/${locale}/cart`} aria-label={isRTL ? 'العودة للسلة' : 'Retour au panier'} className={cn('flex items-center gap-2 text-[12.5px] font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors z-10', isRTL && 'flex-row-reverse')}>
            <ArrowLeft size={16} strokeWidth={1.75} className={isRTL ? 'rotate-180' : ''} />
            {/* Text from sm up: on phones it ran under the centred title */}
            <span className="hidden sm:inline">{isRTL ? 'العودة للسلة' : 'Retour au panier'}</span>
          </Link>

          {/* Title absolutely centered — unaffected by left/right elements */}
          <span className="absolute left-1/2 -translate-x-1/2 text-[15px] font-black text-[var(--color-text-primary)] tracking-tight pointer-events-none whitespace-nowrap">
            {isRTL ? 'إتمام الطلب' : 'Finaliser la commande'}
          </span>

          <div className="text-[13px] font-bold text-[var(--color-text-primary)] z-10">
            {formatPrice(total)}
          </div>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col lg:flex-row gap-6 items-start">

          {/* ── Form ── */}
          <div className="flex-1 min-w-0">

            {submitError && (
              <div className="mb-5 flex items-start gap-3 bg-[var(--color-error-bg)] border border-[var(--color-error)]/30 rounded-[var(--radius-card)] p-4">
                <AlertCircle size={16} strokeWidth={2} className="text-[var(--color-error)] flex-none mt-0.5" />
                <div>
                  <p className="text-[13px] font-semibold text-[#991B1B]">{isRTL ? 'حدث خطأ' : 'Une erreur est survenue'}</p>
                  <p className="text-[12px] text-[#991B1B]/80 mt-0.5">{submitError}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">

              {/* ── Contact ── */}
              <Section number={1} title={isRTL ? 'معلومات الاتصال' : 'Informations de contact'}>
                <div className="space-y-4">
                  <div ref={errors.fullName && touched.fullName ? firstErrorRef : undefined}>
                    <InputField id="fullName" label={isRTL ? 'الاسم الكامل' : 'Nom complet'} required icon={User}
                      placeholder={isRTL ? 'الاسم الأول والأخير' : 'Prénom Nom'}
                      value={form.fullName} onChange={(e) => handleChange('fullName', e.target.value)}
                      onBlur={() => handleBlur('fullName')} error={errors.fullName} touched={touched.fullName}
                      autoComplete="name"
                    />
                  </div>
                  <InputField id="phone" label={isRTL ? 'رقم الهاتف' : 'Téléphone'} required
                    icon={Phone} placeholder="06 XX XX XX XX"
                    value={form.phone} onChange={(e) => handleChange('phone', e.target.value)}
                    onBlur={() => handleBlur('phone')} error={errors.phone} touched={touched.phone}
                    type="tel" inputMode="tel" autoComplete="tel"
                  />
                  <InputField id="email" label={isRTL ? 'البريد الإلكتروني' : 'Email'} hint={isRTL ? '(اختياري — للمتابعة)' : '(facultatif — pour le suivi)'}
                    icon={Mail} placeholder={isRTL ? 'بريدك@example.com' : 'votre@email.com'}
                    value={form.email} onChange={(e) => handleChange('email', e.target.value)}
                    onBlur={() => handleBlur('email')} error={errors.email} touched={touched.email}
                    type="email" inputMode="email" autoComplete="email"
                  />
                </div>
              </Section>

              {/* ── Delivery ── */}
              <Section number={2} title={isRTL ? 'عنوان التوصيل' : 'Adresse de livraison'}>
                <div className="space-y-4">
                  <div ref={errors.citySelect && touched.citySelect && !errors.fullName ? firstErrorRef : undefined}>
                    <CitySelectField id="city" label={isRTL ? 'المدينة' : 'Ville'} isRTL={isRTL}
                      value={form.citySelect} onChange={(v) => handleChange('citySelect', v)}
                      onBlur={() => handleBlur('citySelect')} error={errors.citySelect} touched={touched.citySelect}
                    />
                    {form.citySelect === OTHER_CITY && (
                      <div className="mt-3">
                        <InputField id="cityOther" label={isRTL ? 'اسم مدينتك' : 'Nom de votre ville'} required
                          placeholder={isRTL ? 'أدخل مدينتك' : 'Saisir votre ville'}
                          value={form.cityOther} onChange={(e) => handleChange('cityOther', e.target.value)}
                          onBlur={() => handleBlur('cityOther')} error={errors.cityOther} touched={touched.cityOther}
                          autoComplete="address-level2"
                        />
                      </div>
                    )}
                    {/* Shipping cost indicator */}
                    {city && (
                      <div className="mt-2 flex items-center gap-1.5">
                        <Truck size={11} strokeWidth={1.75} className="text-[var(--color-success)] flex-none" />
                        <span className="text-[11.5px] text-[var(--color-success)] font-medium">
                          {shippingCost === 0
                            ? (isRTL ? 'توصيل مجاني!' : 'Livraison gratuite !')
                            : (isRTL ? `تكلفة التوصيل: ${formatPrice(shippingCost)}` : `Frais de livraison : ${formatPrice(shippingCost)}`)}
                        </span>
                      </div>
                    )}
                  </div>

                  <InputField id="addressLine1" label={isRTL ? 'العنوان' : 'Adresse'} required
                    placeholder={isRTL ? 'رقم الشارع، الحي' : 'N° et nom de la rue, quartier'}
                    value={form.addressLine1} onChange={(e) => handleChange('addressLine1', e.target.value)}
                    onBlur={() => handleBlur('addressLine1')} error={errors.addressLine1} touched={touched.addressLine1}
                    autoComplete="street-address"
                  />

                  <InputField id="addressLine2" label={isRTL ? 'تفاصيل إضافية' : 'Complément'} hint={isRTL ? '(اختياري)' : '(facultatif)'}
                    placeholder={isRTL ? 'شقة، طابق، علامة قريبة...' : 'Appt., étage, repère...'}
                    value={form.addressLine2} onChange={(e) => handleChange('addressLine2', e.target.value)}
                    autoComplete="address-line2"
                  />
                </div>
              </Section>

              {/* ── Payment ── */}
              <Section number={3} title={isRTL ? 'طريقة الدفع' : 'Mode de paiement'}>
                <PaymentMethodNotice isRTL={isRTL} />
              </Section>

              {/* ── Notes ── */}
              <Section icon={FileText} title={isRTL ? 'ملاحظات (اختياري)' : 'Notes de commande (facultatif)'}>
                <textarea
                  rows={3}
                  placeholder={isRTL ? 'تعليمات التوصيل، معلومات إضافية...' : 'Instructions de livraison, informations supplémentaires...'}
                  value={form.notes}
                  onChange={(e) => handleChange('notes', e.target.value)}
                  className="w-full px-4 py-3 rounded-[var(--radius-md)] border border-[var(--color-surface-border)] bg-white text-[13.5px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] outline-none transition-all focus:border-[var(--color-text-primary)] focus:ring-2 focus:ring-black/5 resize-none"
                />
              </Section>

              {/* ── Mobile summary ── */}
              <Section icon={Package} title={isRTL ? 'ملخص الطلب' : 'Récapitulatif'}>
                <div className="lg:hidden">
                  <OrderSummary items={items} subtotal={realSubtotal} offer={offer} shippingCost={shippingCost} total={total} city={city} isRTL={isRTL} onRemoveItem={removeItem} />
                </div>
                <div className="hidden lg:block text-[12.5px] text-[var(--color-text-muted)]">
                  {isRTL ? 'يظهر في العمود الجانبي' : 'Visible dans le panneau de droite'}
                </div>
              </Section>

              {/* ── Submit ── */}
              <div className="sticky bottom-0 -mx-4 sm:-mx-6 px-4 sm:px-6 py-4 bg-white/96 backdrop-blur-sm border-t border-[var(--color-surface-border)] lg:static lg:bg-transparent lg:border-0 lg:mx-0 lg:px-0 lg:py-0">
                <button
                  type="submit"
                  disabled={submitting}
                  className={cn(
                    'w-full flex items-center justify-center gap-3 h-[54px] rounded-[var(--radius-lg)]',
                    'text-[14.5px] font-black tracking-[-0.01em] text-white',
                    'bg-[var(--color-text-primary)]',
                    'shadow-[0_4px_24px_rgba(0,0,0,0.18)]',
                    'transition-all duration-200',
                    submitting ? 'opacity-60 cursor-not-allowed' : 'hover:opacity-90 active:scale-[0.99]',
                  )}
                >
                  {submitting ? (
                    <><Loader2 size={18} className="animate-spin" /> {isRTL ? 'جارٍ المعالجة...' : 'Traitement...'}</>
                  ) : (
                    <><ShieldCheck size={18} strokeWidth={2} />
                      {isRTL
                        ? `تأكيد الطلب — ${formatPrice(total)}`
                        : `Commander — ${formatPrice(total)}`}
                      <span className="text-white/60 text-[12px] font-normal">{isRTL ? '(عند التسليم)' : '(à la livraison)'}</span>
                    </>
                  )}
                </button>
                <p className="text-center text-[11px] text-[var(--color-text-subtle)] mt-3">
                  {isRTL ? 'بالطلب، أنت توافق على ' : 'En commandant, vous acceptez nos '}
                  <Link href={`/${locale}/conditions-generales`} className="underline hover:text-[var(--color-text-primary)]">
                    {isRTL ? 'شروط البيع' : 'conditions générales de vente'}
                  </Link>
                </p>
              </div>
            </form>
          </div>

          {/* ── Sidebar ── */}
          <aside className="hidden lg:block w-[340px] flex-none">
            <div className="sticky top-[76px] bg-white rounded-[var(--radius-lg)] border border-[var(--color-surface-border)] overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-4 border-b border-[var(--color-surface-border)]">
                <Package size={16} strokeWidth={1.75} className="text-[var(--color-text-muted)]" />
                <span className="text-[14px] font-bold text-[var(--color-text-primary)]">
                  {isRTL ? 'ملخص طلبك' : 'Votre commande'}
                </span>
              </div>
              <div className="p-5">
                <OrderSummary items={items} subtotal={realSubtotal} offer={offer} shippingCost={shippingCost} total={total} city={city} isRTL={isRTL} onRemoveItem={removeItem} />
              </div>
            </div>
          </aside>

        </div>
      </main>
    </div>
  );
}
