'use client';

/**
 * Checkout Page — /[locale]/checkout
 *
 * UX principles:
 *  - Single-page form (no multi-step wizard) → less friction on mobile
 *  - COD (cash on delivery) as primary payment — default selected
 *  - Sticky order summary on desktop, collapsed below form on mobile
 *  - Real-time form validation with inline error messages
 *  - Moroccan phone number validation (06/07 format)
 *  - Moroccan city/region selector (pre-populated)
 *  - Free shipping incentive carried from cart
 *  - After submit → redirect to /order-confirmation?id=ORDER_ID
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Truck,
  ShieldCheck,
  CreditCard,
  Banknote,
  ChevronDown,
  ChevronUp,
  Package,
  CheckCircle2,
  AlertCircle,
  Loader2,
  MapPin,
  Phone,
  User,
  Mail,
  FileText,
} from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { useCartStore } from '@/store/cartStore';
import type { CartItem } from '@/types';
import type { CheckoutPayload } from '@/app/api/orders/route';

// ─── Moroccan Regions + Cities ────────────────────────────────────────────────

const MOROCCAN_REGIONS: Record<string, string[]> = {
  'Casablanca-Settat': ['Casablanca', 'Mohammedia', 'Settat', 'Berrechid', 'Benslimane', 'Médiouna', 'Nouaceur'],
  'Rabat-Salé-Kénitra': ['Rabat', 'Salé', 'Kénitra', 'Skhirate', 'Témara', 'Sidi Kacem'],
  'Marrakech-Safi': ['Marrakech', 'Safi', 'El Kelaa des Sraghna', 'Essaouira', 'Chichaoua'],
  'Fès-Meknès': ['Fès', 'Meknès', 'Taza', 'Ifrane', 'Sefrou', 'Moulay Yacoub'],
  'Tanger-Tétouan-Al Hoceïma': ['Tanger', 'Tétouan', 'Al Hoceïma', 'Chefchaouen', 'Larache', 'Assilah'],
  'Souss-Massa': ['Agadir', 'Tiznit', 'Taroudant', 'Inezgane-Aït Melloul', 'Chtouka-Aït Baha'],
  'Oriental': ['Oujda', 'Nador', 'Berkane', 'Taourirt', 'Driouch'],
  'Béni Mellal-Khénifra': ['Béni Mellal', 'Khénifra', 'Azilal', 'Fquih Ben Salah'],
  'Drâa-Tafilalet': ['Errachidia', 'Ouarzazate', 'Zagora', 'Tinghir'],
  'Guelmim-Oued Noun': ['Guelmim', 'Sidi Ifni', 'Tan-Tan'],
  'Laâyoune-Sakia El Hamra': ['Laâyoune', 'Boujdour', 'Es-Semara'],
  'Dakhla-Oued Ed-Dahab': ['Dakhla', 'Aousserd'],
};

const ALL_REGIONS = Object.keys(MOROCCAN_REGIONS);

// ─── Form types ───────────────────────────────────────────────────────────────

interface FormValues {
  fullName: string;
  phone: string;
  email: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  region: string;
  postalCode: string;
  paymentMethod: 'cod' | 'card';
  notes: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const INITIAL_FORM: FormValues = {
  fullName:     '',
  phone:        '',
  email:        '',
  addressLine1: '',
  addressLine2: '',
  city:         '',
  region:       '',
  postalCode:   '',
  paymentMethod: 'cod',
  notes:        '',
};

const SHIPPING_THRESHOLD = 500;
const SHIPPING_COST      = 39;

// ─── Validation ───────────────────────────────────────────────────────────────

function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.fullName.trim()) {
    errors.fullName = 'Veuillez saisir votre nom complet';
  } else if (values.fullName.trim().split(/\s+/).length < 2) {
    errors.fullName = 'Veuillez saisir votre prénom et nom';
  }

  const phone = values.phone.replace(/[\s\-\.]/g, '');
  if (!phone) {
    errors.phone = 'Veuillez saisir votre numéro de téléphone';
  } else if (!/^(\+212|00212|0)[67]\d{8}$/.test(phone)) {
    errors.phone = 'Numéro invalide (ex: 06 XX XX XX XX)';
  }

  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = 'Adresse email invalide';
  }

  if (!values.addressLine1.trim()) {
    errors.addressLine1 = 'Veuillez saisir votre adresse';
  }

  if (!values.city) {
    errors.city = 'Veuillez sélectionner votre ville';
  }

  if (!values.region) {
    errors.region = 'Veuillez sélectionner votre région';
  }

  return errors;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function FieldLabel({ htmlFor, children, required }: { htmlFor: string; children: React.ReactNode; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-medium text-gray-700 mb-1.5">
      {children}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
      <AlertCircle className="w-3.5 h-3.5 flex-none" />
      {message}
    </p>
  );
}

function InputBase({
  className,
  hasError,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean }) {
  return (
    <input
      className={cn(
        'w-full px-4 py-3 rounded-xl border text-sm bg-white',
        'placeholder:text-gray-400 outline-none transition-all duration-150',
        'focus:ring-2 focus:ring-offset-0',
        hasError
          ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
          : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100',
        className
      )}
      {...props}
    />
  );
}

function SelectBase({
  className,
  hasError,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { hasError?: boolean }) {
  return (
    <select
      className={cn(
        'w-full px-4 py-3 rounded-xl border text-sm bg-white appearance-none',
        'outline-none transition-all duration-150 cursor-pointer',
        'focus:ring-2 focus:ring-offset-0',
        hasError
          ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
          : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100',
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

// ─── Order Summary (sidebar / mobile collapse) ────────────────────────────────

function OrderSummary({
  items,
  subtotal,
  shippingCost,
  discount,
  total,
  couponCode,
}: {
  items: CartItem[];
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  couponCode?: string;
}) {
  return (
    <div className="space-y-4">
      {/* Items */}
      <div className="divide-y divide-gray-100">
        {items.map(item => (
          <div key={item.id} className="flex items-center gap-3 py-3">
            {/* Product image */}
            <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-gray-50 flex-none border border-gray-100">
              {item.product.images[0] ? (
                <Image
                  src={item.product.images[0].url}
                  alt={item.product.images[0].alt ?? item.product.name.fr}
                  fill
                  className="object-cover"
                  sizes="56px"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Package className="w-5 h-5 text-gray-300" />
                </div>
              )}
              {/* Quantity badge */}
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-gray-700 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {item.quantity}
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 line-clamp-1">
                {item.product.name.fr}
              </p>
              {item.selectedVariants && Object.keys(item.selectedVariants).length > 0 && (
                <p className="text-xs text-gray-400 mt-0.5">
                  {Object.values(item.selectedVariants).join(', ')}
                </p>
              )}
            </div>

            <span className="text-sm font-semibold text-gray-900 flex-none">
              {formatPrice(item.totalPrice)}
            </span>
          </div>
        ))}
      </div>

      {/* Totals */}
      <div className="space-y-2.5 pt-3 border-t border-gray-100">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Sous-total</span>
          <span>{formatPrice(subtotal)}</span>
        </div>

        {discount > 0 && (
          <div className="flex justify-between text-sm text-green-600">
            <span>Réduction {couponCode && <span className="font-mono text-xs bg-green-50 px-1.5 py-0.5 rounded">{couponCode}</span>}</span>
            <span>-{formatPrice(discount)}</span>
          </div>
        )}

        <div className="flex justify-between text-sm text-gray-600">
          <span>Livraison</span>
          {shippingCost === 0 ? (
            <span className="text-green-600 font-medium">Gratuite</span>
          ) : (
            <span>{formatPrice(shippingCost)}</span>
          )}
        </div>

        <div className="flex justify-between text-base font-bold text-gray-900 pt-2.5 border-t border-gray-200">
          <span>Total</span>
          <span className="text-blue-600">{formatPrice(total)}</span>
        </div>
      </div>

      {/* Trust badges */}
      <div className="grid grid-cols-2 gap-2 pt-3 border-t border-gray-100">
        {[
          { icon: ShieldCheck, label: 'Paiement sécurisé', color: 'text-green-600' },
          { icon: Truck,       label: 'Livraison rapide',  color: 'text-blue-600'  },
        ].map(({ icon: Icon, label, color }) => (
          <div key={label} className="flex items-center gap-2 bg-gray-50 rounded-lg px-2.5 py-2">
            <Icon className={cn('w-4 h-4 flex-none', color)} />
            <span className="text-xs text-gray-600 font-medium">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Payment Method Selector ──────────────────────────────────────────────────

function PaymentSelector({
  value,
  onChange,
}: {
  value: 'cod' | 'card';
  onChange: (method: 'cod' | 'card') => void;
}) {
  const options = [
    {
      id: 'cod' as const,
      icon: Banknote,
      title: 'Paiement à la livraison',
      subtitle: 'Payez en espèces à la réception de votre commande',
      badge: 'Recommandé',
      badgeColor: 'bg-green-100 text-green-700',
    },
    {
      id: 'card' as const,
      icon: CreditCard,
      title: 'Carte bancaire',
      subtitle: 'Paiement sécurisé par carte (Visa, Mastercard, CMI)',
      badge: null,
      badgeColor: '',
    },
  ];

  return (
    <div className="space-y-3">
      {options.map(opt => {
        const Icon = opt.icon;
        const selected = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={cn(
              'w-full flex items-start gap-4 p-4 rounded-xl border-2 text-left transition-all duration-150',
              selected
                ? 'border-blue-500 bg-blue-50/50'
                : 'border-gray-200 bg-white hover:border-gray-300'
            )}
          >
            {/* Radio dot */}
            <div className={cn(
              'w-5 h-5 rounded-full border-2 flex-none mt-0.5 transition-colors flex items-center justify-center',
              selected ? 'border-blue-500' : 'border-gray-300'
            )}>
              {selected && <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />}
            </div>

            <Icon className={cn('w-5 h-5 flex-none mt-0.5', selected ? 'text-blue-600' : 'text-gray-400')} />

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={cn('text-sm font-semibold', selected ? 'text-gray-900' : 'text-gray-700')}>
                  {opt.title}
                </span>
                {opt.badge && (
                  <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', opt.badgeColor)}>
                    {opt.badge}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-0.5">{opt.subtitle}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

// ─── Main Checkout Page ───────────────────────────────────────────────────────

export default function CheckoutPage() {
  const params = useParams<{ locale: string }>();
  const locale = params?.locale ?? 'fr';
  const isRTL  = locale === 'ar';
  const router = useRouter();

  const { items, subtotal, shippingCost, discount, total, couponCode, clearCart } = useCartStore();

  const [form, setForm]           = useState<FormValues>(INITIAL_FORM);
  const [errors, setErrors]       = useState<FormErrors>({});
  const [touched, setTouched]     = useState<Partial<Record<keyof FormValues, boolean>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false); // mobile order summary toggle
  const firstErrorRef = useRef<HTMLDivElement>(null);

  // Redirect to cart if cart is empty
  useEffect(() => {
    if (items.length === 0) {
      router.replace(`/${locale}/cart`);
    }
  }, [items.length, locale, router]);

  // Update city options when region changes
  const citiesForRegion = form.region ? (MOROCCAN_REGIONS[form.region] ?? []) : [];

  // ── Field change handler ─────────────────────────────────────────────────
  const handleChange = useCallback((field: keyof FormValues, value: string) => {
    setForm(prev => {
      const next = { ...prev, [field]: value };
      // Reset city when region changes
      if (field === 'region') next.city = '';
      return next;
    });
    // Clear error on change if field was touched
    if (touched[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  }, [touched]);

  const handleBlur = useCallback((field: keyof FormValues) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    const fieldErrors = validateForm(form);
    setErrors(prev => ({ ...prev, [field]: fieldErrors[field] }));
  }, [form]);

  // ── Submit ───────────────────────────────────────────────────────────────
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched
    const allTouched = Object.keys(form).reduce(
      (acc, k) => ({ ...acc, [k]: true }),
      {} as Record<keyof FormValues, boolean>
    );
    setTouched(allTouched);

    const validationErrors = validateForm(form);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      // Scroll to first error
      setTimeout(() => {
        firstErrorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const payload: CheckoutPayload = {
        formData: {
          fullName:      form.fullName.trim(),
          phone:         form.phone.replace(/[\s\-\.]/g, ''),
          email:         form.email.trim() || undefined,
          addressLine1:  form.addressLine1.trim(),
          addressLine2:  form.addressLine2.trim() || undefined,
          city:          form.city,
          region:        form.region,
          postalCode:    form.postalCode.trim() || undefined,
          paymentMethod: form.paymentMethod,
          notes:         form.notes.trim() || undefined,
          couponCode:    couponCode,
        },
        items: items.map(item => ({
          productId:   item.productId,
          sku:         item.product.sku,
          productName: item.product.name.fr,
          quantity:    item.quantity,
          unitPrice:   item.unitPrice,
        })),
        subtotal,
        shippingCost,
        discount,
        total,
      };

      const res = await fetch('/api/orders', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error ?? 'Une erreur est survenue.');
      }

      // Success — clear cart and redirect to confirmation
      clearCart();
      router.push(`/${locale}/order-confirmation?id=${data.orderId}&number=${data.orderNumber}&total=${data.total}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Une erreur est survenue.';
      setSubmitError(message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  }, [form, items, subtotal, shippingCost, discount, total, couponCode, clearCart, router, locale]);

  // Guard render while redirecting
  if (items.length === 0) {
    return null;
  }

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="min-h-screen bg-gray-50">

      {/* ── Top bar ── */}
      <header className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href={`/${locale}/cart`}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Retour au panier</span>
          </Link>

          <span className="text-lg font-bold text-gray-900">Finaliser la commande</span>

          {/* Mobile: collapsible order summary toggle */}
          <button
            type="button"
            onClick={() => setSummaryOpen(v => !v)}
            className="flex items-center gap-1.5 text-sm font-medium text-blue-600 lg:hidden"
          >
            <span>{formatPrice(total)}</span>
            {summaryOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {/* Desktop spacer */}
          <div className="hidden lg:block w-32" />
        </div>

        {/* Mobile order summary collapse */}
        {summaryOpen && (
          <div className="lg:hidden border-t border-gray-200 bg-white px-4 py-4 shadow-md">
            <OrderSummary
              items={items}
              subtotal={subtotal}
              shippingCost={shippingCost}
              discount={discount}
              total={total}
              couponCode={couponCode}
            />
          </div>
        )}
      </header>

      {/* ── Main content ── */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">

          {/* ── Left: Form ── */}
          <div className="flex-1 min-w-0">

            {/* Global error */}
            {submitError && (
              <div className="mb-6 flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
                <AlertCircle className="w-5 h-5 text-red-500 flex-none mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-red-800">Une erreur est survenue</p>
                  <p className="text-sm text-red-700 mt-0.5">{submitError}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-6">

              {/* ── Section: Contact ── */}
              <section className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                  <div className="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center flex-none">
                    <span className="text-xs font-bold text-white">1</span>
                  </div>
                  <h2 className="text-base font-bold text-gray-900">Informations de contact</h2>
                </div>

                <div className="p-6 space-y-5">
                  {/* Full name */}
                  <div ref={errors.fullName && touched.fullName ? firstErrorRef : undefined}>
                    <FieldLabel htmlFor="fullName" required>Nom complet</FieldLabel>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                      <InputBase
                        id="fullName"
                        type="text"
                        placeholder="Prénom Nom"
                        value={form.fullName}
                        onChange={e => handleChange('fullName', e.target.value)}
                        onBlur={() => handleBlur('fullName')}
                        hasError={!!(errors.fullName && touched.fullName)}
                        autoComplete="name"
                        className="pl-10"
                      />
                    </div>
                    {touched.fullName && <FieldError message={errors.fullName} />}
                  </div>

                  {/* Phone */}
                  <div>
                    <FieldLabel htmlFor="phone" required>Numéro de téléphone</FieldLabel>
                    <div className="relative">
                      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5 pointer-events-none">
                        <span className="text-sm">🇲🇦</span>
                        <Phone className="w-4 h-4 text-gray-400" />
                      </div>
                      <InputBase
                        id="phone"
                        type="tel"
                        placeholder="06 XX XX XX XX"
                        value={form.phone}
                        onChange={e => handleChange('phone', e.target.value)}
                        onBlur={() => handleBlur('phone')}
                        hasError={!!(errors.phone && touched.phone)}
                        autoComplete="tel"
                        inputMode="tel"
                        className="pl-16"
                      />
                    </div>
                    {touched.phone && <FieldError message={errors.phone} />}
                  </div>

                  {/* Email (optional) */}
                  <div>
                    <FieldLabel htmlFor="email">
                      Email <span className="text-gray-400 text-xs font-normal">(facultatif — pour le suivi de commande)</span>
                    </FieldLabel>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                      <InputBase
                        id="email"
                        type="email"
                        placeholder="votre@email.com"
                        value={form.email}
                        onChange={e => handleChange('email', e.target.value)}
                        onBlur={() => handleBlur('email')}
                        hasError={!!(errors.email && touched.email)}
                        autoComplete="email"
                        inputMode="email"
                        className="pl-10"
                      />
                    </div>
                    {touched.email && <FieldError message={errors.email} />}
                  </div>
                </div>
              </section>

              {/* ── Section: Delivery Address ── */}
              <section className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                  <div className="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center flex-none">
                    <span className="text-xs font-bold text-white">2</span>
                  </div>
                  <h2 className="text-base font-bold text-gray-900">Adresse de livraison</h2>
                </div>

                <div className="p-6 space-y-5">
                  {/* Region */}
                  <div>
                    <FieldLabel htmlFor="region" required>Région</FieldLabel>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                      <SelectBase
                        id="region"
                        value={form.region}
                        onChange={e => handleChange('region', e.target.value)}
                        onBlur={() => handleBlur('region')}
                        hasError={!!(errors.region && touched.region)}
                        className="pl-10 pr-10"
                      >
                        <option value="">Sélectionner votre région</option>
                        {ALL_REGIONS.map(r => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </SelectBase>
                      <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                    {touched.region && <FieldError message={errors.region} />}
                  </div>

                  {/* City */}
                  <div>
                    <FieldLabel htmlFor="city" required>Ville</FieldLabel>
                    <div className="relative">
                      {citiesForRegion.length > 0 ? (
                        <>
                          <SelectBase
                            id="city"
                            value={form.city}
                            onChange={e => handleChange('city', e.target.value)}
                            onBlur={() => handleBlur('city')}
                            hasError={!!(errors.city && touched.city)}
                            className="pr-10"
                            disabled={!form.region}
                          >
                            <option value="">Sélectionner votre ville</option>
                            {citiesForRegion.map(c => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </SelectBase>
                          <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </>
                      ) : (
                        <InputBase
                          id="city"
                          type="text"
                          placeholder={form.region ? 'Saisir votre ville' : 'Sélectionnez d\'abord votre région'}
                          value={form.city}
                          onChange={e => handleChange('city', e.target.value)}
                          onBlur={() => handleBlur('city')}
                          hasError={!!(errors.city && touched.city)}
                          disabled={!form.region}
                          autoComplete="address-level2"
                        />
                      )}
                    </div>
                    {touched.city && <FieldError message={errors.city} />}
                  </div>

                  {/* Address line 1 */}
                  <div>
                    <FieldLabel htmlFor="addressLine1" required>Adresse</FieldLabel>
                    <InputBase
                      id="addressLine1"
                      type="text"
                      placeholder="N° et nom de la rue, quartier"
                      value={form.addressLine1}
                      onChange={e => handleChange('addressLine1', e.target.value)}
                      onBlur={() => handleBlur('addressLine1')}
                      hasError={!!(errors.addressLine1 && touched.addressLine1)}
                      autoComplete="street-address"
                    />
                    {touched.addressLine1 && <FieldError message={errors.addressLine1} />}
                  </div>

                  {/* Address line 2 (optional) */}
                  <div>
                    <FieldLabel htmlFor="addressLine2">
                      Complément d&apos;adresse <span className="text-gray-400 text-xs font-normal">(facultatif)</span>
                    </FieldLabel>
                    <InputBase
                      id="addressLine2"
                      type="text"
                      placeholder="Appartement, étage, bâtiment..."
                      value={form.addressLine2}
                      onChange={e => handleChange('addressLine2', e.target.value)}
                      autoComplete="address-line2"
                    />
                  </div>

                  {/* Postal code (optional) */}
                  <div>
                    <FieldLabel htmlFor="postalCode">
                      Code postal <span className="text-gray-400 text-xs font-normal">(facultatif)</span>
                    </FieldLabel>
                    <InputBase
                      id="postalCode"
                      type="text"
                      placeholder="Ex: 20000"
                      value={form.postalCode}
                      onChange={e => handleChange('postalCode', e.target.value)}
                      autoComplete="postal-code"
                      inputMode="numeric"
                      maxLength={5}
                    />
                  </div>
                </div>
              </section>

              {/* ── Section: Payment ── */}
              <section className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                  <div className="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center flex-none">
                    <span className="text-xs font-bold text-white">3</span>
                  </div>
                  <h2 className="text-base font-bold text-gray-900">Mode de paiement</h2>
                </div>
                <div className="p-6">
                  <PaymentSelector
                    value={form.paymentMethod}
                    onChange={v => handleChange('paymentMethod', v)}
                  />
                </div>
              </section>

              {/* ── Section: Order notes (optional) ── */}
              <section className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                  <div className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center flex-none">
                    <FileText className="w-4 h-4 text-gray-500" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-900">
                      Notes de commande <span className="text-gray-400 text-xs font-normal">(facultatif)</span>
                    </h2>
                  </div>
                </div>
                <div className="p-6">
                  <textarea
                    id="notes"
                    rows={3}
                    placeholder="Instructions de livraison, informations supplémentaires..."
                    value={form.notes}
                    onChange={e => handleChange('notes', e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm bg-white placeholder:text-gray-400 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-100 resize-none"
                  />
                </div>
              </section>

              {/* ── Mobile-only order summary ── */}
              <section className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden lg:hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                  <Package className="w-5 h-5 text-gray-500" />
                  <h2 className="text-base font-bold text-gray-900">Récapitulatif de commande</h2>
                </div>
                <div className="p-6">
                  <OrderSummary
                    items={items}
                    subtotal={subtotal}
                    shippingCost={shippingCost}
                    discount={discount}
                    total={total}
                    couponCode={couponCode}
                  />
                </div>
              </section>

              {/* ── Submit button ── */}
              <div className="sticky bottom-0 bg-white/95 backdrop-blur-sm border-t border-gray-200 -mx-4 sm:-mx-6 px-4 sm:px-6 py-4 lg:static lg:bg-transparent lg:border-0 lg:mx-0 lg:px-0 lg:py-0">
                <button
                  type="submit"
                  disabled={submitting}
                  className={cn(
                    'w-full flex items-center justify-center gap-3 py-4 px-6 rounded-2xl text-base font-bold',
                    'bg-blue-600 text-white shadow-lg shadow-blue-200',
                    'transition-all duration-200',
                    submitting
                      ? 'opacity-70 cursor-not-allowed'
                      : 'hover:bg-blue-700 active:scale-[0.98]'
                  )}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Traitement en cours...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-5 h-5" />
                      <span>
                        Commander — {formatPrice(total)}
                        {form.paymentMethod === 'cod' && (
                          <span className="font-normal text-blue-200 text-sm ml-1">(à la livraison)</span>
                        )}
                      </span>
                    </>
                  )}
                </button>

                <p className="text-center text-xs text-gray-400 mt-3">
                  En commandant, vous acceptez nos{' '}
                  <Link href={`/${locale}`} className="underline hover:text-gray-600">conditions d&apos;utilisation</Link>
                </p>
              </div>
            </form>
          </div>

          {/* ── Right: Order Summary (desktop) ── */}
          <aside className="hidden lg:block w-80 flex-none">
            <div className="sticky top-24 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                <Package className="w-5 h-5 text-gray-500" />
                <h2 className="text-base font-bold text-gray-900">Votre commande</h2>
              </div>
              <div className="p-6">
                <OrderSummary
                  items={items}
                  subtotal={subtotal}
                  shippingCost={shippingCost}
                  discount={discount}
                  total={total}
                  couponCode={couponCode}
                />
              </div>
            </div>

            {/* Free shipping progress (if not already free) */}
            {shippingCost > 0 && (
              <div className="mt-4 bg-amber-50 border border-amber-200 rounded-2xl p-4">
                <div className="flex items-start gap-2.5">
                  <Truck className="w-4 h-4 text-amber-600 flex-none mt-0.5" />
                  <p className="text-xs text-amber-800">
                    Ajoutez <span className="font-bold">{formatPrice(SHIPPING_THRESHOLD - subtotal)}</span> pour bénéficier de la livraison gratuite !
                  </p>
                </div>
                <div className="mt-2.5 h-1.5 bg-amber-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full transition-all"
                    style={{ width: `${Math.min(100, (subtotal / SHIPPING_THRESHOLD) * 100)}%` }}
                  />
                </div>
              </div>
            )}
          </aside>

        </div>
      </main>
    </div>
  );
}