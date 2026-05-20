'use client';

/**
 * ProductInfo — Apple-inspired PDP buy panel.
 *
 * Features:
 *  • Brand chip, name, rating
 *  • Price hierarchy (weight + size, never red)
 *  • Variant selectors (color swatches or text chips)
 *  • Quantity stepper
 *  • Animated ATC button (idle → loading → success → reset)
 *  • "Commander maintenant" secondary CTA
 *  • WhatsAppWidget — human-feeling agent CTA
 *  • CODReassurance — "pay at delivery" psychology block
 *  • DeliveryBlock — city-aware delivery estimate + COD row
 *  • SecurePaymentBlock — payment methods + SSL
 *  • TrustBadges (horizontal grid)
 *  • StickyBuyBar (mobile, IntersectionObserver-driven)
 *  • Stock urgency signal
 */

import { useState, useRef } from 'react';
import { Check, ShoppingBag, ChevronRight, Minus, Plus } from 'lucide-react';
import { cn, formatPrice, getDiscountPercent } from '@/lib/utils';
import { getAddToCartUrl, getCheckoutUrl } from '@/lib/woocommerce.client';
import { stockConfig } from '@/lib/product/config';
import DeliveryBlock      from '@/components/product/DeliveryBlock';
import TrustBadges        from '@/components/product/TrustBadges';
import StickyBuyBar       from '@/components/product/StickyBuyBar';
import WhatsAppWidget     from '@/components/trust/WhatsAppWidget';
import CODReassurance     from '@/components/trust/CODReassurance';
import SecurePaymentBlock from '@/components/trust/SecurePaymentBlock';
import type { Product, ProductVariantGroup, ProductVariant } from '@/types';

// ── Props ─────────────────────────────────────────────────────────────────────

interface ProductInfoProps {
  product:   Product;
  locale:    string;
  isRTL:     boolean;
  /** Full canonical URL of this PDP — used in WhatsApp message */
  productUrl?: string;
}

// ── ATC button state ──────────────────────────────────────────────────────────

type ATCState = 'idle' | 'loading' | 'success';

// ── Variant group selector ────────────────────────────────────────────────────

interface VariantGroupSelectorProps {
  group:    ProductVariantGroup;
  selected: string | undefined;
  onSelect: (variantId: string) => void;
  isRTL:    boolean;
}

function VariantGroupSelector({ group, selected, onSelect, isRTL }: VariantGroupSelectorProps) {
  const groupName = isRTL ? group.name.ar : group.name.fr;
  const isColorGroup =
    groupName.toLowerCase().includes('couleur') ||
    groupName.toLowerCase().includes('color')  ||
    groupName.toLowerCase().includes('لون');

  const selectedVariant = group.variants.find(v => v.id === selected);
  const selectedLabel   = selectedVariant
    ? (isRTL ? selectedVariant.name.ar : selectedVariant.name.fr)
    : '';

  return (
    <div className="space-y-2.5">
      <p
        className={cn(
          'text-[12px] font-semibold uppercase tracking-[0.08em]',
          'text-[var(--color-text-muted)]',
        )}
      >
        {groupName}
        {selectedLabel && (
          <span className="ms-1.5 normal-case tracking-normal font-normal text-[var(--color-text-primary)]">
            {selectedLabel}
          </span>
        )}
      </p>

      <div className="flex flex-wrap gap-2">
        {group.variants.map((variant) => {
          const label     = isRTL ? variant.name.ar : variant.name.fr;
          const isSelected    = selected === variant.id;
          const isOutOfStock  = variant.stock === 0;
          const looksLikeColor =
            isColorGroup &&
            (variant.value.startsWith('#') || /^[a-z]+$/i.test(variant.value));

          if (looksLikeColor) {
            return (
              <button
                key={variant.id}
                onClick={() => !isOutOfStock && onSelect(variant.id)}
                disabled={isOutOfStock}
                title={label}
                aria-label={label}
                aria-pressed={isSelected}
                className={cn(
                  'relative w-8 h-8 rounded-full border-2 transition-all duration-150',
                  isSelected
                    ? 'border-[var(--color-text-primary)] scale-110 ring-2 ring-offset-2 ring-[var(--color-text-primary)]'
                    : 'border-transparent hover:scale-105',
                  isOutOfStock && 'opacity-30 cursor-not-allowed',
                )}
                style={{ backgroundColor: variant.value }}
              >
                {isSelected && (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <Check size={12} strokeWidth={3} className="text-white drop-shadow-md" />
                  </span>
                )}
              </button>
            );
          }

          return (
            <button
              key={variant.id}
              onClick={() => !isOutOfStock && onSelect(variant.id)}
              disabled={isOutOfStock}
              aria-pressed={isSelected}
              className={cn(
                'px-3.5 py-1.5 rounded-[9px]',
                'text-[12.5px] font-semibold leading-none',
                'border transition-all duration-150',
                isSelected
                  ? 'border-[var(--color-text-primary)] bg-[var(--color-text-primary)] text-white'
                  : 'border-[var(--color-surface-border)] text-[var(--color-text-primary)] hover:border-[var(--color-text-primary)]',
                isOutOfStock && 'opacity-30 cursor-not-allowed line-through',
              )}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── Quantity stepper ──────────────────────────────────────────────────────────

function QuantityStepper({
  value,
  onChange,
  max,
  isRTL,
}: {
  value:    number;
  onChange: (v: number) => void;
  max:      number;
  isRTL:    boolean;
}) {
  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className={cn(
        'inline-flex items-center h-[44px]',
        'border border-[var(--color-surface-border)] rounded-[11px] overflow-hidden',
      )}
    >
      <button
        onClick={() => onChange(Math.max(1, value - 1))}
        disabled={value <= 1}
        aria-label={isRTL ? 'إنقاص الكمية' : 'Diminuer'}
        className={cn(
          'w-11 h-full flex items-center justify-center',
          'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]',
          'hover:bg-[var(--color-surface-muted)] transition-colors',
          'disabled:opacity-30 disabled:cursor-not-allowed',
        )}
      >
        <Minus size={14} strokeWidth={2.5} />
      </button>
      <span className="w-9 text-center text-[14px] font-bold text-[var(--color-text-primary)] tabular-nums select-none">
        {value}
      </span>
      <button
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={isRTL ? 'زيادة الكمية' : 'Augmenter'}
        className={cn(
          'w-11 h-full flex items-center justify-center',
          'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]',
          'hover:bg-[var(--color-surface-muted)] transition-colors',
          'disabled:opacity-30 disabled:cursor-not-allowed',
        )}
      >
        <Plus size={14} strokeWidth={2.5} />
      </button>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function ProductInfo({
  product,
  locale,
  isRTL,
  productUrl = '',
}: ProductInfoProps) {
  const name       = isRTL ? product.name.ar  : product.name.fr;
  const shortDesc  = product.shortDescription
    ? (isRTL ? product.shortDescription.ar : product.shortDescription.fr)
    : undefined;

  const isOnSale   = !!product.originalPrice && product.originalPrice > product.price;
  const discount   = isOnSale ? getDiscountPercent(product.originalPrice!, product.price) : 0;
  const isSoldOut  = product.status === 'out_of_stock' || product.stock === 0;
  const savings    = isOnSale && product.originalPrice ? product.originalPrice - product.price : 0;

  // Variant state
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [quantity,          setQuantity]         = useState(1);
  const [atcState,          setAtcState]         = useState<ATCState>('idle');

  const hasVariants         = !!product.variantGroups?.length;
  const allVariantsSelected = !hasVariants ||
    product.variantGroups!.every(g => selectedVariants[g.id]);

  // Effective price from selected variant
  const selectedVariantPrice = (() => {
    if (!hasVariants) return null;
    for (const group of product.variantGroups!) {
      const v = group.variants.find(v => v.id === selectedVariants[group.id]);
      if (v?.price != null) return v.price;
    }
    return null;
  })();
  const displayPrice = selectedVariantPrice ?? product.price;

  // URLs
  const cartUrl     = getAddToCartUrl(product.id, quantity);
  const checkoutUrl = getCheckoutUrl();

  // Stock signal
  const stock = product.stock;
  const stockSignal = (() => {
    if (isSoldOut) return null;
    if (stock <= stockConfig.criticalThreshold) {
      return {
        level: 'critical' as const,
        label: isRTL
          ? `تبقى ${stock} فقط!`
          : `Plus que ${stock} en stock !`,
      };
    }
    if (stock <= stockConfig.lowStockThreshold) {
      return {
        level: 'low' as const,
        label: isRTL
          ? `${stock} متبقية فقط`
          : `${stock} articles restants`,
      };
    }
    return {
      level: 'ok' as const,
      label: isRTL ? 'متوفر في المخزن' : 'En stock',
    };
  })();

  // Sentinel ref for StickyBuyBar
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Animated ATC handler
  const handleATC = (e: React.MouseEvent) => {
    if (!allVariantsSelected || isSoldOut) { e.preventDefault(); return; }
    e.preventDefault();
    setAtcState('loading');
    setTimeout(() => {
      setAtcState('success');
      setTimeout(() => setAtcState('idle'), 1800);
    }, 600);
    // Navigate after animation
    setTimeout(() => { window.location.href = cartUrl; }, 2400);
  };

  // WhatsApp URL
  // WhatsApp URL built by WhatsAppWidget component

  return (
    <>
      <div
        className="flex flex-col gap-[20px]"
        dir={isRTL ? 'rtl' : 'ltr'}
      >
        {/* ── Brand chip ── */}
        {product.brand && (
          <span
            className={cn(
              'self-start px-2.5 py-1 rounded-full',
              'text-[10.5px] font-bold uppercase tracking-[0.1em]',
              'bg-[var(--color-surface-muted)] border border-[var(--color-surface-border)]',
              'text-[var(--color-text-muted)]',
            )}
          >
            {product.brand}
          </span>
        )}

        {/* ── Name ── */}
        <h1 className="text-[22px] sm:text-[26px] font-bold leading-[1.2] tracking-[-0.025em] text-[var(--color-text-primary)]">
          {name}
        </h1>

        {/* ── Rating ── */}
        {product.rating && product.rating >= 3.5 && product.reviewCount && product.reviewCount >= 3 && (
          <div className="flex items-center gap-2 -mt-1">
            <div className="flex gap-[2px]" aria-hidden="true">
              {[1,2,3,4,5].map(s => (
                <span
                  key={s}
                  className={cn(
                    'text-[13px]',
                    s <= Math.round(product.rating!)
                      ? 'text-amber-400'
                      : 'text-[var(--color-surface-border)]',
                  )}
                >
                  ★
                </span>
              ))}
            </div>
            <span className="text-[13px] font-semibold text-[var(--color-text-primary)] tabular-nums">
              {product.rating.toFixed(1)}
            </span>
            <span className="text-[12px] text-[var(--color-text-muted)]">
              ({product.reviewCount} {isRTL ? 'تقييم' : 'avis'})
            </span>
          </div>
        )}

        {/* ── Price block ── */}
        <div className="flex items-baseline gap-3 flex-wrap">
          <span className="text-[28px] sm:text-[32px] font-bold tracking-[-0.03em] text-[var(--color-text-primary)] tabular-nums">
            {formatPrice(displayPrice)}
          </span>
          {isOnSale && (
            <>
              <span className="text-[17px] text-[var(--color-text-muted)] line-through opacity-50 font-normal tabular-nums">
                {formatPrice(product.originalPrice!)}
              </span>
              <span className="inline-flex items-center px-2 py-1 rounded-full text-[11px] font-bold text-white bg-[rgba(0,0,0,0.60)] leading-none">
                −{discount}%
              </span>
            </>
          )}
        </div>

        {/* Savings */}
        {savings >= 20 && !isSoldOut && (
          <p className="text-[13px] font-semibold text-emerald-600 -mt-2">
            {isRTL
              ? `وفّرت ${Math.round(savings)} د.م`
              : `Économie de ${Math.round(savings)} DH`}
          </p>
        )}

        {/* ── Short description ── */}
        {shortDesc && (
          <div
            className="text-[14px] leading-[1.7] text-[var(--color-text-muted)] -mt-1 prose-remo"
            dangerouslySetInnerHTML={{ __html: shortDesc }}
          />
        )}

        {/* ── Variants ── */}
        {hasVariants && (
          <div className="flex flex-col gap-4">
            {product.variantGroups!.map(group => (
              <VariantGroupSelector
                key={group.id}
                group={group}
                selected={selectedVariants[group.id]}
                onSelect={id => setSelectedVariants(p => ({ ...p, [group.id]: id }))}
                isRTL={isRTL}
              />
            ))}
          </div>
        )}

        {/* ── Quantity + stock ── */}
        <div className="flex items-center gap-4">
          <QuantityStepper
            value={quantity}
            onChange={setQuantity}
            max={Math.min(product.stock, 20)}
            isRTL={isRTL}
          />
          {stockSignal && (
            <p
              className={cn(
                'text-[12.5px] font-semibold',
                stockSignal.level === 'critical' && 'text-red-600',
                stockSignal.level === 'low'      && 'text-amber-600',
                stockSignal.level === 'ok'       && 'text-emerald-600',
              )}
            >
              {stockSignal.level === 'critical' && (
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500 me-1.5 mb-[1px] animate-pulse" aria-hidden="true" />
              )}
              {stockSignal.label}
            </p>
          )}
        </div>

        {/* ── Variant selection reminder ── */}
        {hasVariants && !allVariantsSelected && (
          <p className="text-[12px] text-amber-600 font-medium -mt-1">
            {isRTL
              ? 'الرجاء اختيار جميع الخيارات قبل الإضافة للسلة'
              : "Veuillez sélectionner toutes les options avant d'ajouter au panier"}
          </p>
        )}

        {/* ── CTAs ── */}
        <div className="flex flex-col gap-2.5">
          {/* Primary: Animated ATC */}
          {isSoldOut ? (
            <div className={cn(
              'h-[54px] rounded-[14px]',
              'flex items-center justify-center',
              'bg-[var(--color-surface-muted)] border border-[var(--color-surface-border)]',
              'text-[14px] font-bold text-[var(--color-text-muted)]',
            )}>
              {isRTL ? 'نفد المخزون' : 'Rupture de stock'}
            </div>
          ) : (
            <button
              onClick={handleATC}
              disabled={!allVariantsSelected || atcState !== 'idle'}
              aria-label={isRTL ? 'إضافة للسلة' : 'Ajouter au panier'}
              className={cn(
                'relative h-[54px] rounded-[14px] w-full overflow-hidden',
                'text-[14.5px] font-bold tracking-[-0.01em]',
                'transition-all duration-200',
                atcState === 'success'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[var(--color-text-primary)] text-white hover:opacity-90 active:scale-[0.99]',
                !allVariantsSelected && 'opacity-40 cursor-not-allowed',
              )}
            >
              <span
                className={cn(
                  'absolute inset-0 flex items-center justify-center gap-2',
                  'transition-all duration-200',
                  atcState === 'idle' ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2',
                )}
              >
                <ShoppingBag size={17} strokeWidth={2} />
                {isRTL ? 'إضافة للسلة' : 'Ajouter au panier'}
              </span>

              <span
                className={cn(
                  'absolute inset-0 flex items-center justify-center gap-2',
                  'transition-all duration-200',
                  atcState === 'loading' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2',
                )}
              >
                <span className="flex gap-1" aria-label="Chargement">
                  {[0,1,2].map(i => (
                    <span
                      key={i}
                      className="w-1.5 h-1.5 rounded-full bg-white animate-bounce"
                      style={{ animationDelay: `${i * 0.12}s` }}
                    />
                  ))}
                </span>
              </span>

              <span
                className={cn(
                  'absolute inset-0 flex items-center justify-center gap-2',
                  'transition-all duration-200',
                  atcState === 'success' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2',
                )}
              >
                <Check size={18} strokeWidth={2.5} />
                {isRTL ? 'تمت الإضافة!' : 'Ajouté !'}
              </span>
            </button>
          )}

          {/* Secondary: Buy now */}
          {!isSoldOut && (
            <a
              href={checkoutUrl}
              onClick={e => !allVariantsSelected && e.preventDefault()}
              className={cn(
                'h-[50px] rounded-[14px] w-full',
                'flex items-center justify-center gap-1.5',
                'border border-[var(--color-surface-border)]',
                'text-[14px] font-semibold text-[var(--color-text-primary)]',
                'hover:bg-[var(--color-surface-muted)] active:scale-[0.99]',
                'transition-all duration-150',
                !allVariantsSelected && 'opacity-40 cursor-not-allowed',
              )}
            >
              {isRTL ? 'اشتر الآن' : 'Commander maintenant'}
              <ChevronRight size={15} strokeWidth={2} className={isRTL ? 'rotate-180' : ''} />
            </a>
          )}
        </div>

        {/* Sentinel for StickyBuyBar */}
        <div ref={sentinelRef} aria-hidden="true" />

        {/* ── WhatsApp — human-feeling agent CTA ── */}
        <WhatsAppWidget
          isRTL={isRTL}
          productName={name}
          productUrl={productUrl}
        />

        {/* ── COD reassurance — #1 Morocco trust lever ── */}
        <CODReassurance isRTL={isRTL} variant="card" />

        {/* ── Delivery estimate with city picker ── */}
        <DeliveryBlock isRTL={isRTL} price={displayPrice} />

        {/* ── Secure payment methods ── */}
        <SecurePaymentBlock isRTL={isRTL} />

        {/* ── Trust badges ── */}
        <TrustBadges isRTL={isRTL} layout="grid" />

      </div>

      {/* ── Sticky mobile buy bar ── */}
      <StickyBuyBar
        productName={name}
        price={displayPrice}
        cartUrl={cartUrl}
        checkoutUrl={checkoutUrl}
        isSoldOut={isSoldOut}
        isRTL={isRTL}
        sentinelRef={sentinelRef}
      />
    </>
  );
}
