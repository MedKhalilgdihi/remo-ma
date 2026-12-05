'use client';

/**
 * Cart Page — /[locale]/cart
 *
 * Design principles:
 *  • Full cart state from Zustand (persisted, hydrated immediately)
 *  • Two-column layout on desktop: item list (left) + order summary (right)
 *  • Single column on mobile with summary pinned below items
 *  • COD-first UX: no forced registration, no complex shipping options
 *  • Coupon code collapsible to reduce cognitive load
 *  • Empty state: clear CTA back to homepage
 *
 * Conversion focus:
 *  • Free shipping progress bar (incentivizes adding more items)
 *  • COD trust badge in summary
 *  • "Commander maintenant" CTA is the primary action
 */

import { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import {
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  Tag,
  ChevronRight,
  ArrowLeft,
  Truck,
  ShieldCheck,
  Package,
} from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { useCartStore }        from '@/store/cartStore';
import CartRecommendations     from '@/components/cart/CartRecommendations';

// ─── Constants ────────────────────────────────────────────────────────────────

const SHIPPING_THRESHOLD = 500; // MAD — free shipping above this

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyCart({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="flex flex-col items-center justify-center py-24 px-6 text-center"
    >
      <div className="w-20 h-20 rounded-full bg-[var(--color-surface-muted)] flex items-center justify-center mb-6">
        <ShoppingBag size={32} strokeWidth={1.5} className="text-[var(--color-text-muted)]" />
      </div>
      <h1 className="text-[var(--text-section-sm)] font-bold text-[var(--color-text-primary)] mb-2">
        {isRTL ? 'سلة التسوق فارغة' : 'Votre panier est vide'}
      </h1>
      <p className="text-[14px] text-[var(--color-text-muted)] mb-8 max-w-[280px]">
        {isRTL
          ? 'أضف منتجات لتبدأ تسوقك'
          : 'Ajoutez des produits pour commencer vos achats'}
      </p>
      <Link
        href={`/${locale}`}
        className={cn(
          'inline-flex items-center gap-2 px-6 py-3 rounded-full',
          'bg-[var(--color-text-primary)] text-white',
          'text-[14px] font-semibold',
          'hover:bg-[var(--color-secondary-dark)] transition-colors',
          isRTL && 'flex-row-reverse',
        )}
      >
        {isRTL ? <ChevronRight size={16} /> : <ArrowLeft size={16} />}
        {isRTL ? 'العودة للتسوق' : 'Continuer mes achats'}
      </Link>
    </div>
  );
}

// ─── Free Shipping Progress Bar ───────────────────────────────────────────────

function FreeShippingBar({ subtotal, isRTL }: { subtotal: number; isRTL: boolean }) {
  const remaining = Math.max(0, SHIPPING_THRESHOLD - subtotal);
  const progress  = Math.min(100, (subtotal / SHIPPING_THRESHOLD) * 100);
  const isFree    = subtotal >= SHIPPING_THRESHOLD;

  return (
    <div className={cn('px-4 py-3 bg-[var(--color-surface-warm)] rounded-[var(--radius-md)]', isRTL && 'text-right')}>
      <p className="text-[12.5px] text-[var(--color-text-secondary)] mb-2">
        {isFree ? (
          <span className="font-semibold text-[var(--color-success)]">
            🎉 {isRTL ? 'التوصيل مجاني!' : 'Livraison offerte !'}
          </span>
        ) : (
          <>
            {isRTL
              ? `أضف ${formatPrice(remaining)} للحصول على توصيل مجاني`
              : `Ajoutez ${formatPrice(remaining)} pour la livraison gratuite`}
          </>
        )}
      </p>
      <div className="h-1.5 bg-[var(--color-surface-border)] rounded-full overflow-hidden">
        <div
          className="h-full bg-[var(--color-success)] rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

// ─── Cart Item Row ────────────────────────────────────────────────────────────

interface CartItemRowProps {
  item:         ReturnType<typeof useCartStore.getState>['items'][number];
  isRTL:        boolean;
  locale:       string;
  onRemove:     (id: string) => void;
  onUpdateQty:  (id: string, qty: number) => void;
}

function CartItemRow({ item, isRTL, locale, onRemove, onUpdateQty }: CartItemRowProps) {
  const name  = isRTL ? item.product.name.ar  : item.product.name.fr;
  const image = item.product.images[0];

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className={cn(
        'flex gap-4 py-5 border-b border-[var(--color-surface-border)]',
        'last:border-b-0',
      )}
    >
      {/* Product image */}
      <Link href={`/${locale}/product/${item.product.slug}`} className="flex-none">
        <div className="w-[80px] h-[80px] sm:w-[100px] sm:h-[100px] rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] overflow-hidden">
          {image ? (
            <Image
              unoptimized
              src={image.url}
              alt={image.alt || name}
              width={100}
              height={100}
              quality={65}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Package size={28} className="text-[var(--color-text-subtle)]" />
            </div>
          )}
        </div>
      </Link>

      {/* Details */}
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        {/* Name */}
        <Link
          href={`/${locale}/product/${item.product.slug}`}
          className="text-[13.5px] font-semibold text-[var(--color-text-primary)] leading-snug line-clamp-2 hover:underline"
        >
          {name}
        </Link>

        {/* Variants */}
        {item.selectedVariants && Object.keys(item.selectedVariants).length > 0 && (
          <p className="text-[11.5px] text-[var(--color-text-muted)]">
            {Object.values(item.selectedVariants).join(' · ')}
          </p>
        )}

        {/* Price + qty controls */}
        <div className={cn('flex items-center justify-between mt-auto', isRTL && 'flex-row-reverse')}>
          {/* Qty stepper */}
          <div className={cn('flex items-center gap-0 rounded-full border border-[var(--color-surface-border)] overflow-hidden', 'h-[34px]')}>
            <button
              onClick={() => onUpdateQty(item.id, item.quantity - 1)}
              aria-label={isRTL ? 'تقليل' : 'Diminuer'}
              className="w-[34px] h-full flex items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)] transition-colors"
            >
              <Minus size={14} strokeWidth={2} />
            </button>
            <span className="w-[32px] text-center text-[13px] font-semibold tabular-nums select-none">
              {item.quantity}
            </span>
            <button
              onClick={() => onUpdateQty(item.id, item.quantity + 1)}
              aria-label={isRTL ? 'زيادة' : 'Augmenter'}
              className="w-[34px] h-full flex items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)] transition-colors"
            >
              <Plus size={14} strokeWidth={2} />
            </button>
          </div>

          {/* Price + remove */}
          <div className={cn('flex items-center gap-3', isRTL && 'flex-row-reverse')}>
            <span className="text-[15px] font-black tabular-nums text-[var(--color-text-primary)]">
              {formatPrice(item.totalPrice)}
            </span>
            <button
              onClick={() => onRemove(item.id)}
              aria-label={isRTL ? 'حذف' : 'Supprimer'}
              className="text-[var(--color-text-subtle)] hover:text-[var(--color-error)] transition-colors p-1"
            >
              <Trash2 size={15} strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Order Summary ─────────────────────────────────────────────────────────────

interface OrderSummaryProps {
  subtotal:    number;
  shippingCost: number;
  discount:    number;
  total:       number;
  couponCode?: string;
  isRTL:       boolean;
  locale:      string;
  onCheckout:  () => void;
}

function OrderSummary({
  subtotal, discount, couponCode, isRTL, onCheckout,
}: OrderSummaryProps) {
  const [couponInput, setCouponInput] = useState(couponCode ?? '');
  const [couponOpen,  setCouponOpen]  = useState(false);
  const applyCoupon = useCartStore(s => s.applyCoupon);

  const handleApplyCoupon = () => {
    if (couponInput.trim()) applyCoupon(couponInput.trim().toUpperCase());
  };

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className={cn(
        'rounded-[var(--radius-lg)] border border-[var(--color-surface-border)]',
        'bg-white p-5 space-y-4',
        'shadow-[var(--shadow-card)]',
      )}
    >
      <h2 className="text-[16px] font-bold text-[var(--color-text-primary)]">
        {isRTL ? 'ملخص الطلب' : 'Récapitulatif'}
      </h2>

      {/* Line items */}
      <div className="space-y-3 text-[13.5px]">
        <div className={cn('flex justify-between text-[var(--color-text-secondary)]', isRTL && 'flex-row-reverse')}>
          <span>{isRTL ? 'المجموع الفرعي' : 'Sous-total'}</span>
          <span className="tabular-nums">{formatPrice(subtotal)}</span>
        </div>

        <div className={cn('flex justify-between text-[var(--color-text-secondary)]', isRTL && 'flex-row-reverse')}>
          <span>{isRTL ? 'التوصيل' : 'Livraison'}</span>
          <span className="tabular-nums">
            {subtotal >= 500
              ? <span className="text-[var(--color-success)] font-semibold">{isRTL ? 'مجاني' : 'Gratuit'}</span>
              : <span className="text-[var(--color-text-muted)] text-[12px]">{isRTL ? 'حسب منطقتك' : 'Selon votre région'}</span>
            }
          </span>
        </div>

        {discount > 0 && (
          <div className={cn('flex justify-between text-[var(--color-success)]', isRTL && 'flex-row-reverse')}>
            <span>{isRTL ? 'خصم الكوبون' : 'Réduction'}</span>
            <span className="tabular-nums">−{formatPrice(discount)}</span>
          </div>
        )}
      </div>

      <div className="border-t border-[var(--color-surface-border)] pt-3">
        <div className={cn('flex justify-between items-center', isRTL && 'flex-row-reverse')}>
          <span className="text-[15px] font-bold text-[var(--color-text-primary)]">
            {isRTL ? 'المجموع' : 'Total'}
          </span>
          <span className="text-[var(--text-price-lg)] font-black tabular-nums text-[var(--color-text-primary)]">
            {formatPrice(subtotal - discount)}
          </span>
        </div>
        <p className="text-[11px] text-[var(--color-text-muted)] mt-1 text-center">
          {isRTL ? 'التوصيل يُحسب عند الطلب' : 'Livraison calculée lors du paiement'}
        </p>
      </div>

      {/* Coupon code */}
      <div>
        <button
          onClick={() => setCouponOpen(o => !o)}
          className={cn(
            'flex items-center gap-1.5 text-[12.5px] text-[var(--color-text-muted)]',
            'hover:text-[var(--color-text-primary)] transition-colors',
            isRTL && 'flex-row-reverse',
          )}
        >
          <Tag size={13} />
          {isRTL ? 'لديك كوبون خصم؟' : 'Vous avez un code promo ?'}
        </button>
        {couponOpen && (
          <div className={cn('flex gap-2 mt-2', isRTL && 'flex-row-reverse')}>
            <input
              type="text"
              value={couponInput}
              onChange={e => setCouponInput(e.target.value)}
              placeholder={isRTL ? 'أدخل الكوبون' : 'Code promo'}
              className={cn(
                'flex-1 px-3 h-[38px] rounded-[8px]',
                'border border-[var(--color-surface-border)]',
                'text-[13px] text-[var(--color-text-primary)]',
                'focus:outline-none focus:border-[var(--color-text-primary)]',
                'placeholder:text-[var(--color-text-subtle)]',
                'bg-[var(--color-surface-warm)]',
              )}
            />
            <button
              onClick={handleApplyCoupon}
              className="px-3 h-[38px] rounded-[8px] bg-[var(--color-text-primary)] text-white text-[12.5px] font-semibold whitespace-nowrap"
            >
              {isRTL ? 'تطبيق' : 'Appliquer'}
            </button>
          </div>
        )}
      </div>

      {/* CTA */}
      <button
        onClick={onCheckout}
        className={cn(
          'w-full h-[50px] rounded-full',
          'bg-[var(--color-text-primary)] text-white',
          'text-[15px] font-bold',
          'flex items-center justify-center gap-2',
          'hover:bg-[var(--color-secondary-dark)] active:scale-[0.98] transition-all',
          isRTL && 'flex-row-reverse',
        )}
      >
        {isRTL ? 'متابعة للدفع' : 'Passer la commande'}
        {isRTL ? <ArrowLeft size={16} /> : <ChevronRight size={16} />}
      </button>

      {/* COD trust row */}
      <div className={cn('flex items-center justify-center gap-4 pt-1', isRTL && 'flex-row-reverse')}>
        <div className={cn('flex items-center gap-1.5 text-[11px] text-[var(--color-text-muted)]', isRTL && 'flex-row-reverse')}>
          <Truck size={13} />
          {isRTL ? 'الدفع عند الاستلام' : 'Paiement à la livraison'}
        </div>
        <div className={cn('flex items-center gap-1.5 text-[11px] text-[var(--color-text-muted)]', isRTL && 'flex-row-reverse')}>
          <ShieldCheck size={13} />
          {isRTL ? 'مضمون وآمن' : 'Achat sécurisé'}
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CartPage() {
  const params = useParams();
  const router = useRouter();
  const locale = (params?.locale as string) || 'fr';
  const isRTL  = locale === 'ar';

  const items          = useCartStore(s => s.items);
  const couponCode     = useCartStore(s => s.couponCode);
  const removeItem     = useCartStore(s => s.removeItem);
  const updateQuantity = useCartStore(s => s.updateQuantity);

  // Compute from items directly — bypass Zustand partialize hydration issue
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setMounted(true); }, []);

  const computedSubtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
  const computedDiscount = couponCode === 'REMO10' ? Math.round(computedSubtotal * 0.1) : 0;
  const subtotal    = mounted ? computedSubtotal : 0;
  const discount    = mounted ? computedDiscount : 0;
  const shippingCost = 0; // shown as "Selon votre région" in cart — calculated at checkout
  const total       = subtotal - discount;

  const handleCheckout = useCallback(() => {
    router.push(`/${locale}/checkout`);
  }, [locale, router]);

  if (items.length === 0) {
    return <EmptyCart locale={locale} isRTL={isRTL} />;
  }

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[var(--color-surface-warm)]"
    >
      <div className="container-remo py-6 sm:py-10">

        {/* Page header */}
        <div className={cn('flex items-center gap-3 mb-8', isRTL && 'flex-row-reverse')}>
          <Link
            href={`/${locale}`}
            className="text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
            aria-label={isRTL ? 'العودة للتسوق' : 'Continuer mes achats'}
          >
            {isRTL ? <ChevronRight size={20} /> : <ArrowLeft size={20} />}
          </Link>
          <h1 className="text-[var(--text-section-lg)] sm:text-[var(--text-section-xl)] font-black text-[var(--color-text-primary)]">
            {isRTL ? 'سلة التسوق' : 'Mon panier'}
          </h1>
          <span className="text-[13px] text-[var(--color-text-muted)] font-medium">
            ({items.reduce((s, i) => s + i.quantity, 0)} {isRTL ? 'منتج' : 'article(s)'})
          </span>
        </div>

        {/* Free shipping progress */}
        <div className="mb-6">
          <FreeShippingBar subtotal={subtotal} isRTL={isRTL} />
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">

          {/* Item list */}
          <div className={cn(
            'bg-white rounded-[var(--radius-lg)] border border-[var(--color-surface-border)]',
            'shadow-[var(--shadow-card)] px-5',
          )}>
            {items.map(item => (
              <CartItemRow
                key={item.id}
                item={item}
                isRTL={isRTL}
                locale={locale}
                onRemove={removeItem}
                onUpdateQty={updateQuantity}
              />
            ))}
          </div>

          {/* Order summary — sticky on desktop */}
          <div className="lg:sticky lg:top-[80px]">
            <OrderSummary
              subtotal={subtotal}
              shippingCost={shippingCost}
              discount={discount}
              total={total}
              couponCode={couponCode}
              isRTL={isRTL}
              locale={locale}
              onCheckout={handleCheckout}
            />
          </div>
        </div>

        {/* Cross-sell recommendations */}
        <CartRecommendations locale={locale} isRTL={isRTL} className="mt-6" />

        {/* Continue shopping link */}
        <div className={cn('mt-8 text-center', isRTL && 'text-right')}>
          <Link
            href={`/${locale}`}
            className={cn(
              'inline-flex items-center gap-1.5 text-[13px] text-[var(--color-text-muted)]',
              'hover:text-[var(--color-text-primary)] transition-colors',
              isRTL && 'flex-row-reverse',
            )}
          >
            {isRTL ? <ChevronRight size={14} /> : <ArrowLeft size={14} />}
            {isRTL ? 'مواصلة التسوق' : 'Continuer mes achats'}
          </Link>
        </div>
      </div>
    </div>
  );
}
