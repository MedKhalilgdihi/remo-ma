'use client';

/**
 * FBTSection — "Fréquemment achetés ensemble" section for the PDP.
 * ─────────────────────────────────────────────────────────────────────────────
 * Renders below the product description tabs and above the related products
 * rail. Fetches bundle data from /api/recommendations on mount.
 *
 * Layout:
 *   [ Anchor product ] + [ Companion 1 ] + [ Companion 2 ] → [ Add all ]
 *
 * Design decisions:
 *  - Shows anchor + up to 2 companions (3 products max — avoids overwhelm)
 *  - Combined total price displayed prominently
 *  - Individual checkboxes let users deselect companions
 *  - "Ajouter la sélection" adds only checked items to cart
 *  - Skeleton shown on first load
 *
 * React 19 compliance:
 *  - useReducer for fetch state (no multiple setState in effect)
 *  - AbortController for cleanup
 *  - Single dispatch() per branch
 */

import { useEffect, useReducer, useState } from 'react';
import Image from 'next/image';
import Link  from '@/components/ui/ShopLink';
import { Plus, ShoppingBag, Zap } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { useCartStore } from '@/store/cartStore';
import type { Product } from '@/types';

// ── Types ─────────────────────────────────────────────────────────────────────

interface RecommendedProduct { product: Product; score: number; reasons: string[]; }
interface BundleData {
  anchor:     Product;
  companions: Product[];
  totalPrice: number;
  tagline:    { fr: string; ar: string };
}
interface RecoResponse {
  recommendations: RecommendedProduct[];
  bundle:          BundleData | null;
}

// ── Reducer ───────────────────────────────────────────────────────────────────

type FBTState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; bundle: BundleData }
  | { status: 'empty' };

type FBTAction =
  | { type: 'START' }
  | { type: 'SUCCESS'; bundle: BundleData }
  | { type: 'EMPTY' }
  | { type: 'RESET' };

function fbtReducer(_state: FBTState, action: FBTAction): FBTState {
  switch (action.type) {
    case 'START':   return { status: 'loading' };
    case 'SUCCESS': return { status: 'ready', bundle: action.bundle };
    case 'EMPTY':
    case 'RESET':   return { status: 'empty' };
    default:        return { status: 'idle' };
  }
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function ProductThumb({
  product,
  locale,
  isRTL,
  checked,
  onToggle,
  isAnchor,
}: {
  product:  Product;
  locale:   string;
  isRTL:    boolean;
  checked:  boolean;
  onToggle: () => void;
  isAnchor: boolean;
}) {
  const name  = isRTL ? product.name.ar  : product.name.fr;
  const image = product.images[0]?.url;

  return (
    <div
      className={cn(
        'flex flex-col items-center gap-2',
        'w-[110px] sm:w-[130px] flex-none',
        !checked && 'opacity-50',
      )}
    >
      {/* Image + checkbox */}
      <div className="relative">
        <Link href={`/${locale}/product/${product.slug}`}>
          <div
            className={cn(
              'w-[100px] h-[100px] sm:w-[120px] sm:h-[120px]',
              'rounded-[var(--radius-md)] overflow-hidden',
              'bg-[var(--color-surface-warm)]',
              'border-2 transition-colors duration-150',
              checked
                ? 'border-[var(--color-text-primary)]'
                : 'border-[var(--color-surface-border)]',
            )}
          >
            {image ? (
              <Image
              unoptimized
                src={image}
                alt={name}
                fill
                className="object-contain p-2"
                sizes="120px"
                quality={70}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-3xl">
                📦
              </div>
            )}
          </div>
        </Link>

        {/* Checkbox — anchor is always checked and disabled */}
        {!isAnchor && (
          <button
            onClick={onToggle}
            aria-label={checked
              ? (isRTL ? `إزالة ${name}` : `Retirer ${name}`)
              : (isRTL ? `اختيار ${name}` : `Sélectionner ${name}`)}
            className={cn(
              'absolute -top-2 -right-2',
              'w-5 h-5 rounded-full border-2 flex items-center justify-center',
              'transition-colors duration-150',
              checked
                ? 'bg-[var(--color-text-primary)] border-[var(--color-text-primary)] text-white'
                : 'bg-white border-[var(--color-surface-border)]',
            )}
          >
            {checked && (
              <svg width="8" height="8" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                <path d="M2 5.5l2 2 4-4" stroke="currentColor" strokeWidth="1.8"
                  strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        )}
      </div>

      {/* Name + price */}
      <div className={cn('text-center', isRTL && 'text-right')}>
        <p className="text-[11px] font-medium text-[var(--color-text-muted)] line-clamp-2 leading-[1.3] mb-0.5">
          {name}
        </p>
        <p className="text-[12px] font-bold text-[var(--color-text-primary)]">
          {formatPrice(product.price)} MAD
        </p>
      </div>
    </div>
  );
}

function SkeletonFBT() {
  return (
    <div className="flex items-center gap-3 animate-pulse overflow-x-auto pb-2">
      {[0, 1, 2].map(i => (
        <div key={i} className="flex items-center gap-3">
          <div className="w-[110px] flex flex-col items-center gap-2 flex-none">
            <div className="w-[100px] h-[100px] rounded-[var(--radius-md)] bg-[var(--color-surface-muted)]" />
            <div className="w-16 h-2.5 bg-[var(--color-surface-muted)] rounded" />
            <div className="w-10 h-2.5 bg-[var(--color-surface-muted)] rounded" />
          </div>
          {i < 2 && (
            <div className="w-6 h-6 rounded-full bg-[var(--color-surface-muted)] flex-none" />
          )}
        </div>
      ))}
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

interface FBTSectionProps {
  productId:  string | number;
  locale:     string;
  isRTL?:     boolean;
  className?: string;
}

export default function FBTSection({
  productId,
  locale,
  isRTL = false,
  className,
}: FBTSectionProps) {
  const [state, dispatch]    = useReducer(fbtReducer, { status: 'idle' });
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const addItem = useCartStore(s => s.addItem);

  useEffect(() => {
    const controller = new AbortController();
    dispatch({ type: 'START' });

    void (async () => {
      try {
        const res = await fetch(
          `/api/recommendations/${productId}?limit=2&bundle=true`,
          { signal: controller.signal },
        );
        if (!res.ok || controller.signal.aborted) { dispatch({ type: 'EMPTY' }); return; }

        const data: RecoResponse = await res.json() as RecoResponse;

        if (!data.bundle || data.bundle.companions.length === 0) {
          dispatch({ type: 'EMPTY' });
          return;
        }

        // Pre-check all companions
        setChecked(new Set(data.bundle.companions.map(p => p.id)));
        dispatch({ type: 'SUCCESS', bundle: data.bundle });
      } catch (err) {
        if ((err as Error).name !== 'AbortError') dispatch({ type: 'RESET' });
      }
    })();

    return () => { controller.abort(); };
  }, [productId]);

  if (state.status === 'empty' || state.status === 'idle') return null;
  if (state.status === 'loading') {
    return (
      <div className={cn('py-6', className)}>
        <div className="h-4 w-40 bg-[var(--color-surface-muted)] rounded animate-pulse mb-4" />
        <SkeletonFBT />
      </div>
    );
  }

  const { bundle } = state;
  const allProducts = [bundle.anchor, ...bundle.companions];
  const checkedCompanions = bundle.companions.filter(p => checked.has(p.id));
  const selectedTotal = bundle.anchor.price + checkedCompanions.reduce((s, p) => s + p.price, 0);
  const itemCount = 1 + checkedCompanions.length;

  const handleToggle = (productId: string) => {
    setChecked(prev => {
      const next = new Set(prev);
      if (next.has(productId)) next.delete(productId);
      else next.add(productId);
      return next;
    });
  };

  const handleAddAll = () => {
    checkedCompanions.forEach(p => addItem(p, 1));
  };

  return (
    <div
      className={cn(
        'bg-[var(--color-surface-warm)] rounded-[var(--radius-lg)]',
        'border border-[var(--color-surface-border)] p-5',
        className,
      )}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Header */}
      <div className={cn('flex items-center gap-2 mb-4', isRTL && 'flex-row-reverse')}>
        <Zap size={14} className="text-amber-500 flex-none" aria-hidden="true" />
        <h2 className="text-[12px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-subtle)]">
          {isRTL ? 'يُشترى معاً في الغالب' : 'Fréquemment achetés ensemble'}
        </h2>
      </div>

      {/* Products row */}
      <div
        className={cn(
          'flex items-center gap-2 sm:gap-3',
          'overflow-x-auto pb-2',
          isRTL && 'flex-row-reverse',
        )}
      >
        {allProducts.map((product, idx) => (
          <div key={product.id} className="flex items-center gap-2 sm:gap-3">
            <ProductThumb
              product={product}
              locale={locale}
              isRTL={isRTL}
              checked={idx === 0 ? true : checked.has(product.id)}
              onToggle={() => handleToggle(product.id)}
              isAnchor={idx === 0}
            />
            {idx < allProducts.length - 1 && (
              <div
                className={cn(
                  'w-6 h-6 rounded-full',
                  'bg-[var(--color-surface-border)] text-[var(--color-text-muted)]',
                  'flex items-center justify-center flex-none',
                )}
                aria-hidden="true"
              >
                <Plus size={11} strokeWidth={2.5} />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Tagline + CTA */}
      <div
        className={cn(
          'mt-4 pt-4 border-t border-[var(--color-surface-border)]',
          'flex flex-col sm:flex-row sm:items-center gap-3',
          isRTL && 'sm:flex-row-reverse',
        )}
      >
        <div className={cn('flex-1', isRTL && 'text-right')}>
          <p className="text-[12px] font-semibold text-[var(--color-text-primary)]">
            {isRTL ? bundle.tagline.ar : bundle.tagline.fr}
          </p>
          <p className="text-[11.5px] text-[var(--color-text-muted)] mt-0.5">
            {isRTL
              ? `${itemCount} منتجات — المجموع: ${formatPrice(selectedTotal)} MAD`
              : `${itemCount} produit${itemCount > 1 ? 's' : ''} — Total : ${formatPrice(selectedTotal)} MAD`}
          </p>
        </div>

        {checkedCompanions.length > 0 && (
          <button
            onClick={handleAddAll}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5',
              'bg-[var(--color-text-primary)] text-white',
              'rounded-[var(--radius-md)] text-[12.5px] font-semibold',
              'hover:bg-[var(--color-brand)] transition-colors duration-150',
              'whitespace-nowrap flex-none',
            )}
          >
            <ShoppingBag size={13} aria-hidden="true" />
            {isRTL ? 'أضف المحددات للسلة' : 'Ajouter la sélection'}
          </button>
        )}
      </div>
    </div>
  );
}
