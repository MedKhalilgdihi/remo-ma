'use client';

/**
 * Checkout Page — Remo.ma Premium
 *
 * Design aligned with Remo.ma design system.
 * Shipping cost is dynamic per city zone (not flat).
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft, Truck, ShieldCheck, CreditCard, Banknote,
  ChevronDown, Package, AlertCircle, Loader2,
  Phone, User, Mail, FileText, Tag, X,
} from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { useCartStore } from '@/store/cartStore';
import type { CartItem } from '@/types';
import type { CheckoutPayload } from '@/app/api/orders/route';
import { SHIPPING_FEE_BY_CITY } from '@/lib/geo/facts';

// ─── Shipping Zones — Prix exacts depuis WooCommerce ─────────────────────────
//
// Zone 10 DH : Salé, Rabat, Skhirat-Témara
// Zone 15 DH : Kénitra, Khemisset
// Zone 25 DH : Fès, Meknès, Marrakech, Agadir, Tanger, Tétouan, Essaouira...
// Zone 29 DH : Casablanca, Settat, Mohammedia, Berrechid, Médiouna, Nouaceur...
// Zone 30 DH : Toutes les autres villes (défaut)

// Single source of truth: lib/geo/facts.ts (also feeds JSON-LD, llms.txt and
// the delivery FAQ, so AI answers always quote the fee checkout charges).
const SHIPPING_ZONES: Readonly<Record<string, number>> = SHIPPING_FEE_BY_CITY;

// Pas de livraison gratuite — chaque ville paie selon sa zone
function getShippingCost(city: string): number {
  return SHIPPING_ZONES[city] ?? 30; // 30 DH par défaut pour toute ville non listée
}

function getZoneLabel(city: string): string {
  const cost = getShippingCost(city);
  if (cost <= 10) return 'Livraison express';
  if (cost <= 15) return 'Livraison rapide';
  if (cost <= 25) return 'Livraison standard';
  if (cost <= 29) return 'Livraison Casablanca';
  return 'Livraison nationale';
}

// ─── Regions + Cities ─────────────────────────────────────────────────────────

const MOROCCAN_REGIONS: Record<string, string[]> = {
  'Casablanca-Settat':           ['Casablanca', 'Mohammedia', 'Settat', 'Berrechid', 'Benslimane', 'Médiouna', 'Nouaceur', 'El Jadida', 'Sidi Bennour', 'Rehamna', 'Ben Guerir', 'Youssoufia'],
  'Rabat-Salé-Kénitra':          ['Rabat', 'Salé', 'Témara', 'Skhirate', 'Kénitra', 'Khemisset', 'Sidi Kacem', 'Sidi Slimane'],
  'Marrakech-Safi':              ['Marrakech', 'Safi', 'El Kelaa des Sraghna', 'Essaouira', 'Chichaoua'],
  'Fès-Meknès':                  ['Fès', 'Meknès', 'Taza', 'Taounate', 'Ifrane', 'Sefrou', 'Moulay Yacoub', 'Midelt'],
  'Tanger-Tétouan-Al Hoceïma':  ['Tanger', 'Tétouan', 'Al Hoceïma', 'Chefchaouen', 'Larache', 'Assilah', 'Fahs-Beni Makada', 'Fnideq', "M'diq"],
  'Souss-Massa':                 ['Agadir', 'Tiznit', 'Taroudant', 'Inezgane-Aït Melloul', 'Chtouka-Aït Baha', 'Sidi Ifni'],
  'Oriental':                    ['Oujda', 'Nador', 'Berkane', 'Taourirt', 'Driouch'],
  'Béni Mellal-Khénifra':        ['Béni Mellal', 'Khénifra', 'Azilal', 'Fquih Ben Salah'],
  'Drâa-Tafilalet':              ['Errachidia', 'Ouarzazate', 'Zagora', 'Tinghir'],
  'Guelmim-Oued Noun':           ['Guelmim', 'Sidi Ifni', 'Tan-Tan', 'Assa-Zag', 'Tarfaya'],
  'Laâyoune-Sakia El Hamra':     ['Laâyoune', 'Boujdour', 'Es-Semara'],
  'Dakhla-Oued Ed-Dahab':        ['Dakhla', 'Aousserd'],
};

// ─── Form ─────────────────────────────────────────────────────────────────────

interface FormValues {
  fullName: string; phone: string; email: string;
  addressLine1: string; addressLine2: string;
  city: string; region: string; postalCode: string;
  paymentMethod: 'cod' | 'card'; notes: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const INITIAL_FORM: FormValues = {
  fullName: '', phone: '', email: '',
  addressLine1: '', addressLine2: '',
  city: '', region: '', postalCode: '',
  paymentMethod: 'cod', notes: '',
};

function validateForm(v: FormValues): FormErrors {
  const e: FormErrors = {};
  if (!v.fullName.trim()) e.fullName = 'Nom complet requis';
  else if (v.fullName.trim().split(/\s+/).length < 2) e.fullName = 'Prénom et nom requis';
  const phone = v.phone.replace(/[\s\-\.]/g, '');
  if (!phone) e.phone = 'Numéro requis';
  else if (!/^(\+212|00212|0)[67]\d{8}$/.test(phone)) e.phone = 'Format invalide (ex: 06 XX XX XX XX)';
  if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = 'Email invalide';
  if (!v.addressLine1.trim()) e.addressLine1 = 'Adresse requise';
  if (!v.city) e.city = 'Ville requise';
  if (!v.region) e.region = 'Région requise';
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
        {required && <span className="text-[var(--color-primary)] text-[10px]">*</span>}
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
                ? 'border-[var(--color-primary)/60 focus:border-[var(--color-primary)] focus:ring-[var(--color-primary)/10'
                : 'border-[var(--color-surface-border)] focus:border-[var(--color-text-primary)] focus:ring-black/5',
            )}
            {...inputProps}
          />
        )}
      </div>
      {touched && error && (
        <p className="mt-1.5 flex items-center gap-1 text-[11.5px] text-[var(--color-primary)]">
          <AlertCircle size={12} strokeWidth={2} className="flex-none" />
          {error}
        </p>
      )}
    </div>
  );
}

function SelectField({
  id, label, required, error, touched, value, onChange, onBlur, disabled, placeholder, options,
}: {
  id: string; label: string; required?: boolean; error?: string; touched?: boolean;
  value: string; onChange: (v: string) => void; onBlur?: () => void;
  disabled?: boolean; placeholder: string; options: string[];
}) {
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--color-text-muted)] mb-2">
        {label}
        {required && <span className="text-[var(--color-primary)] text-[10px]">*</span>}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          disabled={disabled}
          className={cn(
            'w-full h-[46px] rounded-[var(--radius-md)] border bg-white text-[13.5px] appearance-none',
            'text-[var(--color-text-primary)] outline-none transition-all duration-150 cursor-pointer',
            'focus:ring-2 focus:ring-offset-0 pl-4 pr-10',
            disabled && 'opacity-40 cursor-not-allowed',
            touched && error
              ? 'border-[var(--color-primary)/60 focus:border-[var(--color-primary)] focus:ring-[var(--color-primary)/10'
              : 'border-[var(--color-surface-border)] focus:border-[var(--color-text-primary)] focus:ring-black/5',
          )}
        >
          <option value="">{placeholder}</option>
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        <ChevronDown size={15} strokeWidth={1.75} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-subtle)] pointer-events-none" />
      </div>
      {touched && error && (
        <p className="mt-1.5 flex items-center gap-1 text-[11.5px] text-[var(--color-primary)]">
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
  items, subtotal, shippingCost, discount, total, couponCode, city, onRemoveItem,
}: {
  items: CartItem[]; subtotal: number; shippingCost: number;
  discount: number; total: number; couponCode?: string; city: string;
  onRemoveItem?: (itemId: string) => void;
}) {
  const zoneLabel = getZoneLabel(city);

  return (
    <div className="space-y-4">
      {/* Items list */}
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-3">
            <div className="relative w-12 h-12 rounded-[var(--radius-md)] overflow-hidden bg-[var(--color-surface-secondary)] flex-none border border-[var(--color-surface-border)]">
              {item.product.images[0] ? (
                <Image
              unoptimized src={item.product.images[0].url} alt={item.product.name.fr} fill quality={60} className="object-contain p-1" sizes="48px" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-lg">🛍️</div>
              )}
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[var(--color-text-primary)] text-white text-[8px] font-black rounded-full flex items-center justify-center">
                {item.quantity}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[12.5px] font-medium text-[var(--color-text-primary)] line-clamp-1">{item.product.name.fr}</p>
              {item.selectedVariants && Object.keys(item.selectedVariants).length > 0 && (
                <p className="text-[11px] text-[var(--color-text-muted)] mt-0.5">{Object.values(item.selectedVariants).join(', ')}</p>
              )}
            </div>
            <span className="text-[13px] font-semibold text-[var(--color-text-primary)] flex-none">{formatPrice(item.totalPrice)}</span>
            {onRemoveItem && (
              <button
                type="button"
                onClick={() => onRemoveItem(item.id)}
                className="w-7 h-7 flex items-center justify-center rounded-full flex-none text-[var(--color-text-subtle)] hover:bg-red-50 hover:text-[var(--color-primary)] transition-all duration-150"
                title="Supprimer"
              >
                <X size={13} strokeWidth={2.5} />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Divider */}
      <div className="border-t border-[var(--color-surface-border)] pt-4 space-y-2">
        <div className="flex justify-between text-[12.5px] text-[var(--color-text-muted)]">
          <span>Sous-total</span>
          <span>{formatPrice(subtotal)}</span>
        </div>

        {discount > 0 && (
          <div className="flex justify-between text-[12.5px] text-[var(--color-success)]">
            <span className="flex items-center gap-1.5">
              <Tag size={11} strokeWidth={2} />
              Remise {couponCode && <span className="font-mono bg-[var(--color-success)/10 px-1 py-0.5 rounded text-[10px]">{couponCode}</span>}
            </span>
            <span>−{formatPrice(discount)}</span>
          </div>
        )}

        <div className="flex justify-between text-[12.5px] text-[var(--color-text-muted)]">
          <span className="flex items-center gap-1.5">
            <Truck size={11} strokeWidth={1.75} />
            Livraison {zoneLabel && <span className="text-[10.5px] text-[var(--color-text-subtle)]">({zoneLabel})</span>}
          </span>
          <span className="font-semibold">
            {city ? formatPrice(shippingCost) : '—'}
          </span>
        </div>

        <div className="flex justify-between text-[15px] font-black text-[var(--color-text-primary)] pt-2 border-t border-[var(--color-surface-border)]">
          <span>Total</span>
          <span>{formatPrice(total)}</span>
        </div>
      </div>

      {/* Zone info */}
      {city && shippingCost > 0 && (
        <div className="bg-[var(--color-info-bg)] border border-[var(--color-info-border)] rounded-[var(--radius-md)] p-3">
          <p className="text-[11.5px] text-[var(--color-info-text)] flex items-center gap-1.5">
            <Truck size={12} strokeWidth={1.75} className="flex-none" />
            {zoneLabel} — <strong>{formatPrice(shippingCost)}</strong> vers {city}
          </p>
        </div>
      )}

      {/* Trust */}
      <div className="flex items-center justify-center gap-4 pt-1">
        {[
          { icon: ShieldCheck, label: 'Paiement sécurisé', color: 'var(--color-success)' },
          { icon: Truck,       label: 'Livraison rapide',  color: 'var(--color-secondary-light)' },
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

// ─── Payment Selector ─────────────────────────────────────────────────────────

function PaymentSelector({ value, onChange }: { value: 'cod' | 'card'; onChange: (v: 'cod' | 'card') => void }) {
  const opts = [
    { id: 'cod' as const, Icon: Banknote, title: 'Paiement à la livraison', sub: 'Payez en espèces à la réception', badge: 'Recommandé' },
    { id: 'card' as const, Icon: CreditCard, title: 'Carte bancaire', sub: 'Visa, Mastercard, CMI', badge: null },
  ];
  return (
    <div className="space-y-2.5">
      {opts.map(({ id, Icon, title, sub, badge }) => {
        const sel = value === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className={cn(
              'w-full flex items-center gap-4 p-4 rounded-[var(--radius-card)] border-2 text-left transition-all duration-150 cursor-pointer',
              sel ? 'border-[var(--color-text-primary)] bg-[var(--color-surface-muted)]' : 'border-[var(--color-surface-border)] bg-white hover:border-[var(--color-text-muted)]',
            )}
          >
            {/* Radio */}
            <div className={cn('w-5 h-5 rounded-full border-2 flex-none flex items-center justify-center transition-colors', sel ? 'border-[var(--color-text-primary)]' : 'border-[var(--color-surface-border)]')}>
              {sel && <div className="w-2.5 h-2.5 rounded-full bg-[var(--color-text-primary)]" />}
            </div>
            <Icon size={18} strokeWidth={1.75} className={sel ? 'text-[var(--color-text-primary)] flex-none' : 'text-[var(--color-text-muted)] flex-none'} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[13.5px] font-semibold text-[var(--color-text-primary)]">{title}</span>
                {badge && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--color-success)/10 text-[var(--color-success)]">{badge}</span>}
              </div>
              <p className="text-[11.5px] text-[var(--color-text-muted)] mt-0.5">{sub}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function CheckoutPage() {
  const params = useParams<{ locale: string }>();
  const locale = params?.locale ?? 'fr';
  const isRTL  = locale === 'ar';
  const router = useRouter();

  const { items, couponCode, clearCart, removeItem } = useCartStore();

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
  const computedDiscount = couponCode === 'REMO10' ? Math.round(computedSubtotal * 0.1) : 0;

  // Only show totals after Zustand hydration (prevents SSR mismatch)
  // shippingCost is 0 until user selects a city — avoids showing default 30 DH prematurely
  const shippingCost = (mounted && form.city) ? getShippingCost(form.city) : 0;
  const realSubtotal = mounted ? computedSubtotal : 0;
  const realDiscount = mounted ? computedDiscount : 0;
  const total        = realSubtotal + shippingCost - realDiscount;

  // Redirect to cart if empty — but NOT after a successful order (orderPlaced flag)
  useEffect(() => {
    if (mounted && items.length === 0 && !orderPlaced) router.replace(`/${locale}/cart`);
  }, [mounted, items.length, locale, router, orderPlaced]);

  const citiesForRegion = form.region ? (MOROCCAN_REGIONS[form.region] ?? []) : [];

  const handleChange = useCallback((field: keyof FormValues, value: string) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'region') next.city = '';
      return next;
    });
    if (touched[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  }, [touched]);

  const handleBlur = useCallback((field: keyof FormValues) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const fe = validateForm(form);
    setErrors((prev) => ({ ...prev, [field]: fe[field] }));
  }, [form]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const allTouched = Object.keys(form).reduce((a, k) => ({ ...a, [k]: true }), {} as Record<keyof FormValues, boolean>);
    setTouched(allTouched);
    const ve = validateForm(form);
    setErrors(ve);
    if (Object.keys(ve).length > 0) {
      setTimeout(() => firstErrorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const payload: CheckoutPayload = {
        formData: {
          fullName: form.fullName.trim(), phone: form.phone.replace(/[\s\-\.]/g, ''),
          email: form.email.trim() || undefined, addressLine1: form.addressLine1.trim(),
          addressLine2: form.addressLine2.trim() || undefined, city: form.city,
          region: form.region, postalCode: form.postalCode.trim() || undefined,
          paymentMethod: form.paymentMethod, notes: form.notes.trim() || undefined,
          couponCode,
        },
        items: items.map((i) => ({ productId: i.productId, sku: i.product.sku, productName: i.product.name.fr, quantity: i.quantity, unitPrice: i.unitPrice })),
        subtotal: realSubtotal, shippingCost, discount: realDiscount, total,
      };
      const res  = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error ?? 'Erreur inattendue');
      setOrderPlaced(true); // block the cart-empty redirect BEFORE clearing cart
      clearCart();
      router.push(`/${locale}/order-confirmation?id=${data.orderId}&number=${data.orderNumber}&total=${data.total}`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Erreur inattendue');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  }, [form, items, realSubtotal, shippingCost, realDiscount, total, couponCode, clearCart, router, locale, setOrderPlaced]);

  if (items.length === 0) return null;

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="min-h-screen bg-[var(--color-surface-secondary)]">

      {/* ── Top bar ── */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-[12px] border-b border-[var(--color-surface-border)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-[60px] relative flex items-center justify-between gap-4">
          <Link href={`/${locale}/cart`} className={cn('flex items-center gap-2 text-[12.5px] font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors z-10', isRTL && 'flex-row-reverse')}>
            <ArrowLeft size={16} strokeWidth={1.75} className={isRTL ? 'rotate-180' : ''} />
            {isRTL ? 'العودة للسلة' : 'Retour au panier'}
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
              <div className="mb-5 flex items-start gap-3 bg-[var(--color-error-bg)] border border-[var(--color-primary)/30 rounded-[var(--radius-card)] p-4">
                <AlertCircle size={16} strokeWidth={2} className="text-[var(--color-primary)] flex-none mt-0.5" />
                <div>
                  <p className="text-[13px] font-semibold text-[var(--color-primary-dark)]">Une erreur est survenue</p>
                  <p className="text-[12px] text-[var(--color-primary-dark)/80 mt-0.5">{submitError}</p>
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
                  <SelectField id="region" label={isRTL ? 'الجهة' : 'Région'} required
                    placeholder={isRTL ? 'اختر جهتك' : 'Sélectionner votre région'}
                    value={form.region} onChange={(v) => handleChange('region', v)}
                    onBlur={() => handleBlur('region')} error={errors.region} touched={touched.region}
                    options={Object.keys(MOROCCAN_REGIONS)}
                  />

                  <div>
                    <label className="block text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--color-text-muted)] mb-2">
                      {isRTL ? 'المدينة' : 'Ville'} <span className="text-[var(--color-primary)] text-[10px]">*</span>
                    </label>
                    {citiesForRegion.length > 0 ? (
                      <SelectField id="city" label="" required={false}
                        placeholder={isRTL ? 'اختر مدينتك' : 'Sélectionner votre ville'}
                        value={form.city} onChange={(v) => handleChange('city', v)}
                        onBlur={() => handleBlur('city')} error={errors.city} touched={touched.city}
                        options={citiesForRegion} disabled={!form.region}
                      />
                    ) : (
                      <InputField id="city" label="" required={false}
                        placeholder={form.region ? (isRTL ? 'أدخل مدينتك' : 'Saisir votre ville') : (isRTL ? 'اختر الجهة أولاً' : 'Sélectionnez d\'abord votre région')}
                        value={form.city} onChange={(e) => handleChange('city', e.target.value)}
                        onBlur={() => handleBlur('city')} error={errors.city} touched={touched.city}
                        disabled={!form.region} autoComplete="address-level2"
                      />
                    )}
                    {/* Shipping cost indicator */}
                    {form.city && (
                      <div className="mt-2 flex items-center gap-1.5">
                        <Truck size={11} strokeWidth={1.75} className="text-[var(--color-success)] flex-none" />
                        <span className="text-[11.5px] text-[var(--color-success)] font-medium">
                          {shippingCost === 0
                            ? (isRTL ? 'توصيل مجاني!' : 'Livraison gratuite !')
                            : (isRTL ? `تكلفة التوصيل: ${formatPrice(shippingCost)}` : `Frais de livraison : ${formatPrice(shippingCost)}`)}
                        </span>
                        {getZoneLabel(form.city) && (
                          <span className="text-[10.5px] text-[var(--color-text-subtle)]">({getZoneLabel(form.city)})</span>
                        )}
                      </div>
                    )}
                  </div>

                  <InputField id="addressLine1" label={isRTL ? 'العنوان' : 'Adresse'} required
                    placeholder={isRTL ? 'رقم الشارع، الحي' : 'N° et nom de la rue, quartier'}
                    value={form.addressLine1} onChange={(e) => handleChange('addressLine1', e.target.value)}
                    onBlur={() => handleBlur('addressLine1')} error={errors.addressLine1} touched={touched.addressLine1}
                    autoComplete="street-address"
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <InputField id="addressLine2" label={isRTL ? 'تفاصيل إضافية' : 'Complément'} hint={isRTL ? '(اختياري)' : '(facultatif)'}
                      placeholder={isRTL ? 'شقة، طابق...' : 'Appt., étage...'}
                      value={form.addressLine2} onChange={(e) => handleChange('addressLine2', e.target.value)}
                      autoComplete="address-line2"
                    />
                    <InputField id="postalCode" label={isRTL ? 'الرمز البريدي' : 'Code postal'} hint={isRTL ? '(اختياري)' : '(facultatif)'}
                      placeholder="20000" value={form.postalCode}
                      onChange={(e) => handleChange('postalCode', e.target.value)}
                      autoComplete="postal-code" inputMode="numeric" maxLength={5}
                    />
                  </div>
                </div>
              </Section>

              {/* ── Payment ── */}
              <Section number={3} title={isRTL ? 'طريقة الدفع' : 'Mode de paiement'}>
                <PaymentSelector value={form.paymentMethod} onChange={(v) => handleChange('paymentMethod', v)} />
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
                  <OrderSummary items={items} subtotal={realSubtotal} shippingCost={shippingCost} discount={realDiscount} total={total} couponCode={couponCode} city={form.city} onRemoveItem={removeItem} />
                </div>
                <div className="hidden lg:block text-[12.5px] text-[var(--color-text-muted)]">
                  Visible dans le panneau de droite →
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
                      {form.paymentMethod === 'cod' && (
                        <span className="text-white/60 text-[12px] font-normal">{isRTL ? '(عند التسليم)' : '(à la livraison)'}</span>
                      )}
                    </>
                  )}
                </button>
                <p className="text-center text-[11px] text-[var(--color-text-subtle)] mt-3">
                  {isRTL ? 'بالطلب، أنت توافق على ' : 'En commandant, vous acceptez nos '}
                  <Link href={`/${locale}`} className="underline hover:text-[var(--color-text-primary)]">
                    {isRTL ? 'شروط الاستخدام' : 'conditions d\'utilisation'}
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
                <OrderSummary items={items} subtotal={realSubtotal} shippingCost={shippingCost} discount={realDiscount} total={total} couponCode={couponCode} city={form.city} onRemoveItem={removeItem} />
              </div>
            </div>
          </aside>

        </div>
      </main>
    </div>
  );
}
