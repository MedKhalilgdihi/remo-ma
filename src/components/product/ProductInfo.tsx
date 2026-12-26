'use client';

/**
 * ProductInfo — PDP buy panel.
 *
 * Order (decision first, details after):
 *  brand → title → rating → price → options → quantity → CTAs
 *  → 3 store guarantees → short description (clamped) → delivery
 *  → share / WhatsApp (only with a real number)
 *
 * Honesty rules:
 *  • no invented numbers (the old "15 regardent maintenant / 20 achetés
 *    cette semaine" bar was random — removed)
 *  • every delivery / return value comes from lib/geo/facts.ts
 *  • stock messages use the real WooCommerce stock quantity
 */

import { useState, useRef, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from '@/components/ui/ShopLink';
import { Check, ShoppingBag, ChevronRight, Minus, Plus, Truck, MapPin } from 'lucide-react';
import { cn, formatPrice, getDiscountPercent } from '@/lib/utils';
import { useCartStore } from '@/store/cartStore';
import { useToastStore } from '@/store/toastStore';
import { trackViewItem } from '@/lib/analytics';
import { stockConfig } from '@/lib/product/config';
import {
  DELIVERY_DAYS_TYPICAL,
  RETURN_WINDOW_DAYS,
  SHIPPING_FEE_MIN,
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE_MAX,
  daysFr,
  withinDaysAr,
} from '@/lib/geo/facts';
import Stars              from '@/components/reviews/Stars';
import StickyBuyBar       from '@/components/product/StickyBuyBar';
import WhatsAppWidget     from '@/components/trust/WhatsAppWidget';
import ShareButton        from '@/components/smo/ShareButton';
import { SecondItemPitch } from '@/components/offers/SecondItemNotice';
import { buildProductShareTarget } from '@/lib/smo';
import type { Product, ProductVariantGroup } from '@/types';

// ── Props ─────────────────────────────────────────────────────────────────────

interface ProductInfoProps {
  product:     Product;
  locale:      string;
  isRTL:       boolean;
  /** Full canonical URL of this PDP — used in WhatsApp message */
  productUrl?: string;
  /** Phone models the title names ("iPhone 15 Plus") — shown as "Compatible :",
   *  linked to the model's page (/compatibilite/…) when it is indexed */
  compatibleModels?: Array<{ label: string; href?: string }>;
}

type ATCState = 'idle' | 'loading' | 'success';

/** Plain text of a small HTML fragment (for length checks / comparisons). */
function plainText(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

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
      <p className="text-[13px] font-semibold text-[var(--color-text-primary)]">
        {groupName}
        {selectedLabel && (
          <span className="ms-1.5 font-normal text-[var(--color-text-secondary)]">
            : {selectedLabel}
          </span>
        )}
      </p>

      <div className="flex flex-wrap gap-2">
        {group.variants.map((variant) => {
          const label        = isRTL ? variant.name.ar : variant.name.fr;
          const isSelected   = selected === variant.id;
          const isOutOfStock = variant.stock === 0;
          const looksLikeColor =
            isColorGroup &&
            (variant.value.startsWith('#') || /^[a-z]+$/i.test(variant.value));

          if (looksLikeColor) {
            return (
              <button
                key={variant.id}
                type="button"
                onClick={() => !isOutOfStock && onSelect(variant.id)}
                disabled={isOutOfStock}
                title={label}
                aria-label={label}
                aria-pressed={isSelected}
                className={cn(
                  'relative w-9 h-9 rounded-full border-2 transition-all duration-150',
                  isSelected
                    ? 'border-[var(--color-text-primary)] ring-2 ring-offset-2 ring-[var(--color-text-primary)]'
                    : 'border-[var(--color-surface-border)] hover:scale-105',
                  isOutOfStock && 'opacity-30 cursor-not-allowed',
                )}
                style={{ backgroundColor: variant.value }}
              >
                {isSelected && (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <Check size={13} strokeWidth={3} className="text-white drop-shadow-md" />
                  </span>
                )}
              </button>
            );
          }

          return (
            <button
              key={variant.id}
              type="button"
              onClick={() => !isOutOfStock && onSelect(variant.id)}
              disabled={isOutOfStock}
              aria-pressed={isSelected}
              className={cn(
                'min-h-[40px] px-4 rounded-[10px]',
                'text-[13.5px] font-medium',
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
    <div className="inline-flex h-[48px] items-center overflow-hidden rounded-[12px] border border-[var(--color-surface-border)]">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, value - 1))}
        disabled={value <= 1}
        aria-label={isRTL ? 'إنقاص الكمية' : 'Diminuer'}
        className="flex h-full w-11 items-center justify-center text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text-primary)] disabled:cursor-not-allowed disabled:opacity-30"
      >
        <Minus size={15} strokeWidth={2.25} />
      </button>
      <span className="w-10 select-none text-center text-[15px] font-semibold tabular-nums text-[var(--color-text-primary)]" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={isRTL ? 'زيادة الكمية' : 'Augmenter'}
        className="flex h-full w-11 items-center justify-center text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text-primary)] disabled:cursor-not-allowed disabled:opacity-30"
      >
        <Plus size={15} strokeWidth={2.25} />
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
  compatibleModels = [],
}: ProductInfoProps) {
  const router = useRouter();
  const name   = isRTL ? product.name.ar : product.name.fr;

  // Short description — skipped when it merely repeats the description start
  const shortDesc = product.shortDescription
    ? (isRTL ? product.shortDescription.ar : product.shortDescription.fr)
    : '';
  const { showShort, longShort } = useMemo(() => {
    const short = plainText(shortDesc);
    const desc  = plainText(isRTL ? product.description.ar : product.description.fr);
    const repeats = short.length > 0 && desc.startsWith(short.slice(0, 120));
    return { showShort: short.length > 0 && !repeats, longShort: short.length > 260 };
  }, [shortDesc, isRTL, product.description]);

  const isOnSale  = !!product.originalPrice && product.originalPrice > product.price;
  const discount  = isOnSale ? getDiscountPercent(product.originalPrice!, product.price) : 0;
  const isSoldOut = product.status === 'out_of_stock' || product.stock === 0;
  const savings   = isOnSale && product.originalPrice ? product.originalPrice - product.price : 0;

  // Variant state
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [quantity,         setQuantity]         = useState(1);
  const [atcState,         setAtcState]         = useState<ATCState>('idle');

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

  // Cart store + toast
  const addItem   = useCartStore((s) => s.addItem);
  const pushToast = useToastStore((s) => s.push);
  const cartUrl   = `/${locale}/cart`;

  // Real stock signal (WooCommerce quantity)
  const stock = product.stock;
  const stockSignal = (() => {
    if (isSoldOut) return null;
    if (stock <= stockConfig.criticalThreshold) {
      return { level: 'critical' as const, label: isRTL ? `تبقّى ${stock} فقط` : `Plus que ${stock} en stock` };
    }
    if (stock <= stockConfig.lowStockThreshold) {
      return { level: 'low' as const, label: isRTL ? `${stock} قطع متبقية` : `${stock} articles restants` };
    }
    return { level: 'ok' as const, label: isRTL ? 'متوفر' : 'En stock' };
  })();

  // Funnel step 1: product seen (once per product, whatever re-renders)
  const viewedId = useRef<string | null>(null);
  useEffect(() => {
    if (viewedId.current === product.id) return;
    viewedId.current = product.id;
    trackViewItem(product);
  }, [product]);

  // Sentinel ref for StickyBuyBar
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const handleATC = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!allVariantsSelected || isSoldOut) return;
    addItem(product, quantity, selectedVariants);
    setAtcState('loading');
    setTimeout(() => {
      setAtcState('success');
      pushToast({
        type:    'cart',
        titleFr: 'Produit ajouté au panier !',
        titleAr: 'تمت إضافة المنتج إلى السلة!',
        descFr:  product.name.fr,
        descAr:  product.name.ar,
        action:  { labelFr: 'Voir le panier', labelAr: 'عرض السلة', href: cartUrl },
        duration: 5000,
      });
      setTimeout(() => setAtcState('idle'), 2000);
    }, 450);
  };

  // "Commander" used to link to an EMPTY checkout: it now adds the product
  // (with the chosen options and quantity) before going to checkout.
  const handleBuyNow = () => {
    if (!allVariantsSelected || isSoldOut) return;
    addItem(product, quantity, selectedVariants);
    router.push(`/${locale}/checkout`);
  };

  const t = DELIVERY_DAYS_TYPICAL;
  const guarantees: string[] = [
    isRTL ? 'الدفع عند الاستلام' : 'Paiement à la livraison',
    isRTL ? `توصيل خلال ${t.min} إلى ${t.max} أيام عمل` : `Livraison en ${t.min} à ${t.max} jours ouvrés`,
    isRTL ? `إرجاع مجاني ${withinDaysAr(RETURN_WINDOW_DAYS)}` : `Retour gratuit sous ${daysFr(RETURN_WINDOW_DAYS)}`,
  ];

  return (
    <>
      <div className="flex flex-col">
        {/* ── Brand ── */}
        {product.brand && (
          <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">
            {product.brand}
          </p>
        )}

        {/* ── Title ── */}
        <h1 className="text-[24px] font-bold leading-[1.25] tracking-[-0.02em] text-[var(--color-text-primary)] sm:text-[28px] lg:text-[30px]">
          {name}
        </h1>

        {/* ── Compatibility — models named in the title only ── */}
        {compatibleModels.length > 0 && (
          <div className="mt-2.5 rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] px-3 py-2">
            <p className="flex items-start gap-1.5 text-[13.5px] font-semibold text-[var(--color-text-primary)]">
              <Check size={15} strokeWidth={2.5} className="mt-[2px] flex-none text-[var(--color-success)]" aria-hidden="true" />
              <span>
                {isRTL ? 'متوافق مع: ' : 'Compatible : '}
                <span dir="ltr">
                  {compatibleModels.map((model, i) => (
                    <span key={model.label}>
                      {i > 0 && ', '}
                      {model.href ? (
                        <Link
                          href={model.href}
                          className="underline decoration-[var(--color-surface-border)] underline-offset-2 hover:decoration-current"
                          title={isRTL ? `كل أغطية ${model.label}` : `Toutes les coques ${model.label}`}
                        >
                          {model.label}
                        </Link>
                      ) : model.label}
                    </span>
                  ))}
                </span>
              </span>
            </p>
            <p className="mt-1 text-[11.5px] leading-snug text-[var(--color-text-muted)]">
              {isRTL
                ? 'لا تعرف موديل هاتفك؟ الإعدادات ثم «حول الهاتف» (آيفون: الإعدادات ثم عام ثم «حول»).'
                : 'Votre modèle exact : Paramètres › À propos du téléphone (iPhone : Réglages › Général › Informations).'}
            </p>
          </div>
        )}

        {/* ── Rating — verified reviews (delivered orders), any score ── */}
        {product.rating && product.reviewCount && (
          <a href="#avis" className="mt-2.5 inline-flex min-h-6 items-center gap-2">
            <Stars rating={product.rating} />
            <span className="text-[13px] font-semibold tabular-nums text-[var(--color-text-primary)]">
              {product.rating.toFixed(1)}
            </span>
            <span className="text-[12.5px] text-[var(--color-text-muted)] underline underline-offset-2">
              {isRTL ? `(${product.reviewCount}) تقييم موثق` : `(${product.reviewCount}) avis vérifié${product.reviewCount > 1 ? 's' : ''}`}
            </span>
          </a>
        )}

        {/* ── Price ── */}
        <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-[28px] font-bold tabular-nums tracking-[-0.02em] text-[var(--color-text-primary)] sm:text-[30px]">
            {formatPrice(displayPrice)}
          </span>
          {isOnSale && (
            <>
              <span className="text-[16px] tabular-nums text-[var(--color-text-muted)] line-through">
                {formatPrice(product.originalPrice!)}
              </span>
              <span className="inline-flex items-center rounded-full bg-[var(--color-sale)] px-2 py-1 text-[12px] font-bold leading-none text-white">
                −{discount}%
              </span>
            </>
          )}
        </div>
        {savings >= 20 && !isSoldOut && (
          <p className="mt-1 text-[13px] font-semibold text-[var(--color-success)]">
            {isRTL ? `توفير ${Math.round(savings)} درهم` : `Vous économisez ${Math.round(savings)} DH`}
          </p>
        )}

        {/* ── 2nd item offer — cases and screen protectors only ── */}
        {product.inSecondItemOffer && !isSoldOut && (
          <SecondItemPitch price={displayPrice} isRTL={isRTL} className="mt-4" />
        )}

        {/* ── Options ── */}
        {hasVariants && (
          <div id="product-options" className="mt-6 flex scroll-mt-28 flex-col gap-5">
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
        {!isSoldOut && (
          <div className="mt-6 flex items-center gap-4">
            <QuantityStepper
              value={quantity}
              onChange={setQuantity}
              max={Math.max(1, Math.min(product.stock, 20))}
              isRTL={isRTL}
            />
            {stockSignal && (
              <p
                className={cn(
                  'text-[13px] font-medium',
                  stockSignal.level === 'critical' && 'text-red-600',
                  stockSignal.level === 'low'      && 'text-amber-700',
                  stockSignal.level === 'ok'       && 'text-[var(--color-success)]',
                )}
              >
                {stockSignal.label}
              </p>
            )}
          </div>
        )}

        {hasVariants && !allVariantsSelected && !isSoldOut && (
          <p className="mt-3 text-[12.5px] font-medium text-amber-700">
            {isRTL
              ? 'اختر الخيارات أعلاه قبل الإضافة إلى السلة'
              : 'Choisissez les options ci-dessus avant d’ajouter au panier'}
          </p>
        )}

        {/* ── CTAs ── */}
        <div className="mt-5 flex flex-col gap-2.5">
          {isSoldOut ? (
            <div className="flex h-[54px] items-center justify-center rounded-[14px] border border-[var(--color-surface-border)] bg-[var(--color-surface-muted)] text-[15px] font-semibold text-[var(--color-text-muted)]">
              {isRTL ? 'نفد المخزون' : 'Rupture de stock'}
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={handleATC}
                disabled={!allVariantsSelected || atcState !== 'idle'}
                className={cn(
                  'relative h-[54px] w-full overflow-hidden rounded-[14px]',
                  'text-[15px] font-semibold',
                  'transition-all duration-200',
                  atcState === 'success'
                    ? 'bg-[var(--color-success)] text-white'
                    : 'bg-[var(--color-cta)] text-white hover:bg-[var(--color-cta-hover)] active:scale-[0.99]',
                  !allVariantsSelected && 'cursor-not-allowed opacity-40',
                )}
              >
                <span className={cn('absolute inset-0 flex items-center justify-center gap-2 transition-all duration-200', atcState === 'idle' ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2')}>
                  <ShoppingBag size={18} strokeWidth={2} aria-hidden="true" />
                  {isRTL ? 'أضف إلى السلة' : 'Ajouter au panier'}
                </span>
                <span className={cn('absolute inset-0 flex items-center justify-center transition-all duration-200', atcState === 'loading' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2')} aria-hidden={atcState !== 'loading'}>
                  <span className="flex gap-1">
                    {[0, 1, 2].map(i => (
                      <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-white" style={{ animationDelay: `${i * 0.12}s` }} />
                    ))}
                  </span>
                </span>
                <span className={cn('absolute inset-0 flex items-center justify-center gap-2 transition-all duration-200', atcState === 'success' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2')} aria-hidden={atcState !== 'success'}>
                  <Check size={18} strokeWidth={2.5} aria-hidden="true" />
                  {isRTL ? 'تمت الإضافة' : 'Ajouté au panier'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={!allVariantsSelected}
                className={cn(
                  'flex h-[50px] w-full items-center justify-center gap-1.5 rounded-[14px]',
                  'border border-[var(--color-text-primary)] bg-white',
                  'text-[15px] font-semibold text-[var(--color-text-primary)]',
                  'transition-colors duration-150 hover:bg-[var(--color-surface-muted)]',
                  !allVariantsSelected && 'cursor-not-allowed opacity-40',
                )}
              >
                {isRTL ? 'اطلب الآن' : 'Commander maintenant'}
                <ChevronRight size={16} strokeWidth={2} className={cn(isRTL && 'rotate-180')} aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        {/* Sentinel for StickyBuyBar (mobile bar appears once the CTAs scroll away) */}
        <div ref={sentinelRef} aria-hidden="true" />

        {/* ── Store guarantees — facts.ts values ── */}
        <ul className="mt-5 grid gap-2">
          {guarantees.map(label => (
            <li key={label} className="flex items-center gap-2.5 text-[13.5px] text-[var(--color-text-secondary)]">
              <Check size={15} strokeWidth={2.5} className="flex-none text-[var(--color-success)]" aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>

        {/* ── Short description — clamped, full text in the tabs below ── */}
        {showShort && (
          <div className="mt-6 border-t border-[var(--color-surface-border)] pt-5">
            <div
              className={cn(
                'text-[14px] leading-[1.7] text-[var(--color-text-secondary)]',
                '[&_p]:mb-2 [&_ul]:list-disc [&_ul]:ps-5 [&_li]:mb-1',
                longShort && 'relative max-h-[8.5em] overflow-hidden after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-10 after:bg-gradient-to-t after:from-[var(--color-bg)] after:to-transparent',
              )}
              dangerouslySetInnerHTML={{ __html: shortDesc }}
            />
            {longShort && (
              <a href="#product-details" className="mt-2 inline-block text-[13.5px] font-semibold text-[var(--color-text-primary)] underline underline-offset-4">
                {isRTL ? 'اقرأ الوصف الكامل' : 'Lire la description complète'}
              </a>
            )}
          </div>
        )}

        {/* ── Delivery — real fees and delays ── */}
        <div className="mt-6 rounded-[16px] border border-[var(--color-surface-border)] p-4">
          <div className="flex items-start gap-3">
            <Truck size={19} strokeWidth={1.75} className="mt-0.5 flex-none text-[var(--color-text-primary)]" aria-hidden="true" />
            <div className="min-w-0 text-[13.5px] leading-relaxed">
              <p className="font-semibold text-[var(--color-text-primary)]">
                {isRTL ? 'توصيل لكل المدن المغربية' : 'Livraison partout au Maroc'}
              </p>
              <p className="text-[var(--color-text-secondary)]">
                {isRTL
                  ? `خلال ${t.min} إلى ${t.max} أيام عمل · من ${SHIPPING_FEE_MIN} إلى ${SHIPPING_FEE_MAX} درهماً حسب المدينة · مجاني من ${FREE_SHIPPING_THRESHOLD} درهم`
                  : `${t.min} à ${t.max} jours ouvrés · ${SHIPPING_FEE_MIN} à ${SHIPPING_FEE_MAX} DH selon la ville · gratuite dès ${FREE_SHIPPING_THRESHOLD} DH`}
              </p>
              <p className="text-[var(--color-text-secondary)]">
                {isRTL ? 'الدفع نقداً عند الاستلام' : 'Paiement en espèces à la livraison'}
              </p>
            </div>
          </div>
          <Link
            href={`/${locale}/livraison`}
            className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--color-text-primary)] underline-offset-4 hover:underline"
          >
            <MapPin size={14} strokeWidth={1.75} aria-hidden="true" />
            {isRTL ? 'رسوم التوصيل حسب المدينة' : 'Frais de livraison par ville'}
          </Link>
        </div>

        {/* ── WhatsApp (only with a real number) + share ── */}
        <WhatsAppWidget
          isRTL={isRTL}
          productName={name}
          productUrl={productUrl}
          className="mt-4"
        />
        <div className="mt-4">
          <ShareButton
            target={buildProductShareTarget(product, locale)}
            locale={locale}
            compact
          />
        </div>
      </div>

      {/* ── Sticky mobile buy bar ── */}
      <StickyBuyBar
        product={product}
        isSoldOut={isSoldOut}
        isRTL={isRTL}
        sentinelRef={sentinelRef}
        requiresOptions={hasVariants}
        quantity={quantity}
        selectedVariants={selectedVariants}
        optionsReady={allVariantsSelected}
      />
    </>
  );
}
