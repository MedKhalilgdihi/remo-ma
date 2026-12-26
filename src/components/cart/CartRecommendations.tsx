'use client';

/**
 * CartRecommendations — "Vous aimerez aussi" / Cross-sell intelligence.
 * ─────────────────────────────────────────────────────────────────────────────
 * Reads current cart items from Zustand, fetches scored recommendations
 * for the primary cart item from /api/recommendations, then surfaces
 * complementary products and bundle suggestions.
 *
 * Design principles:
 *  - Server-side intelligence, client-side render (no leaking scoring logic)
 *  - Shows at most 4 products (non-intrusive, high relevance)
 *  - Only visible when cart has items + pool has non-empty results
 *  - Lazy: only fetches when cart is open / component mounts
 *
 * React 19 compliance:
 *  - useReducer replaces dual useState to prevent cascading renders
 *  - Single dispatch() per effect branch (no set-state-in-effect violation)
 *  - AbortController for effect cleanup / stale-fetch prevention
 */

import { useEffect, useReducer } from 'react';
import Image      from 'next/image';
import Link       from '@/components/ui/ShopLink';
import { ShoppingCart, Plus, Sparkles } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { useCartStore }    from '@/store/cartStore';
import type { Product }    from '@/types';

// ── Types ─────────────────────────────────────────────────────────────────────

interface RecommendedProduct {
  product: Product;
  score:   number;
  reasons: string[];
}

interface BundleData {
  anchor:      Product;
  companions:  Product[];
  totalPrice:  number;
  tagline:     { fr: string; ar: string };
}

interface RecoResponse {
  recommendations: RecommendedProduct[];
  bundle:          BundleData | null;
}

// ── Reducer ───────────────────────────────────────────────────────────────────

type RecoState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; data: RecoResponse }
  | { status: 'error' };

type RecoAction =
  | { type: 'START' }
  | { type: 'SUCCESS'; data: RecoResponse }
  | { type: 'RESET' };

function recoReducer(state: RecoState, action: RecoAction): RecoState {
  switch (action.type) {
    case 'START':   return { status: 'loading' };
    case 'SUCCESS': return { status: 'ready', data: action.data };
    case 'RESET':   return { status: 'idle' };
    default:        return state;
  }
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function RecoProductCard({
  product,
  locale,
  isRTL,
  onAdd,
}: {
  product:  Product;
  locale:   string;
  isRTL:    boolean;
  onAdd:    (p: Product) => void;
}) {
  const name  = isRTL ? product.name.ar  : product.name.fr;
  const image = product.images[0]?.url;

  return (
    <div
      className={cn(
        'flex items-center gap-3 py-3',
        'border-b border-[var(--color-surface-border)] last:border-none',
        isRTL && 'flex-row-reverse',
      )}
    >
      {/* Thumbnail */}
      <Link href={`/${locale}/product/${product.slug}`} className="flex-none">
        <div className="w-14 h-14 rounded-[var(--radius-md)] overflow-hidden bg-[var(--color-surface-warm)] border border-[var(--color-surface-border)] relative flex-none">
          {image ? (
            <Image
              src={image}
              alt={name}
              fill
              className="object-contain p-1"
              sizes="56px"
              quality={60}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-2xl">
              &#128717;
            </div>
          )}
        </div>
      </Link>

      {/* Name + price */}
      <div className={cn('flex-1 min-w-0', isRTL && 'text-right')}>
        <Link href={`/${locale}/product/${product.slug}`}>
          <p className="text-[12.5px] font-semibold text-[var(--color-text-primary)] line-clamp-2 leading-[1.4] hover:underline">
            {name}
          </p>
        </Link>
        <p className="text-[12px] font-bold text-[var(--color-brand)] mt-0.5">
          {formatPrice(product.price)} MAD
        </p>
      </div>

      {/* Add to cart */}
      <button
        onClick={() => onAdd(product)}
        aria-label={isRTL ? `\u0623\u0636\u0641 ${name} \u0644\u0644\u0633\u0644\u0629` : `Ajouter ${name} au panier`}
        className={cn(
          'flex-none w-8 h-8 rounded-full',
          'bg-[var(--color-text-primary)] text-white',
          'flex items-center justify-center',
          'hover:bg-[var(--color-brand)] transition-colors duration-150',
        )}
      >
        <Plus size={14} strokeWidth={2.5} />
      </button>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

interface CartRecommendationsProps {
  locale:    string;
  isRTL?:    boolean;
  className?: string;
}

export default function CartRecommendations({
  locale,
  isRTL = false,
  className,
}: CartRecommendationsProps) {
  const { items, addItem } = useCartStore();
  const [state, dispatch]  = useReducer(recoReducer, { status: 'idle' });

  // Use first cart item as anchor for recommendations
  const anchor   = items[0]?.product ?? null;
  const anchorId = anchor?.id ?? null;

  // Fetch recommendations when anchor product changes.
  // useReducer + single dispatch() per branch — no cascading renders.
  useEffect(() => {
    if (!anchorId) return;

    const controller = new AbortController();

    dispatch({ type: 'START' });

    void (async () => {
      try {
        const res = await fetch(
          `/api/recommendations/${anchorId}?limit=4&bundle=true`,
          { signal: controller.signal },
        );
        if (controller.signal.aborted) return;
        // An error answer used to leave the skeleton on screen forever
        // (state stayed 'loading'): hide the block instead.
        if (!res.ok) { dispatch({ type: 'RESET' }); return; }

        const data: RecoResponse = await res.json() as RecoResponse;

        // Filter out products already in cart (snapshot at fetch time)
        const cartIds = new Set(items.map(i => i.productId));
        data.recommendations = data.recommendations.filter(
          r => !cartIds.has(r.product.id),
        );

        dispatch({ type: 'SUCCESS', data });
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          dispatch({ type: 'RESET' });
        }
      }
    })();

    return () => { controller.abort(); };
  }, [anchorId]); // eslint-disable-line react-hooks/exhaustive-deps
  // ^ items intentionally omitted: re-filtering on every cart mutation
  //   adds unnecessary fetches; anchor-ID change is the meaningful signal.

  // Don't render if cart is empty or nothing loaded yet
  const isLoading = state.status === 'loading';
  const hasRecs   = state.status === 'ready' && state.data.recommendations.length > 0;

  if (!anchor || (!hasRecs && !isLoading)) return null;

  const handleAdd = (product: Product) => { addItem(product, 1); };

  const recoData = state.status === 'ready' ? state.data : null;

  return (
    <div
      className={cn(
        'bg-white rounded-[var(--radius-lg)]',
        'border border-[var(--color-surface-border)]',
        'shadow-[var(--shadow-card)] p-5',
        className,
      )}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Header */}
      <div className={cn('flex items-center gap-2 mb-4', isRTL && 'flex-row-reverse')}>
        <Sparkles size={15} className="text-[var(--color-brand)] flex-none" aria-hidden="true" />
        <h2 className={cn(
          'text-[12px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-subtle)]',
        )}>
          {/* Not "Souvent achetés avec": these are similar products, not real co-purchase data */}
          {isRTL ? 'قد يعجبك أيضاً' : 'Vous aimerez aussi'}
        </h2>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map(i => (
            <div key={i} className="flex items-center gap-3 py-3 border-b border-[var(--color-surface-border)] last:border-none">
              <div className="w-14 h-14 rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] animate-pulse flex-none" />
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-[var(--color-surface-muted)] animate-pulse rounded w-3/4" />
                <div className="h-3 bg-[var(--color-surface-muted)] animate-pulse rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Recommendations list */}
          <div>
            {recoData?.recommendations.slice(0, 4).map(({ product }) => (
              <RecoProductCard
                key={product.id}
                product={product}
                locale={locale}
                isRTL={isRTL}
                onAdd={handleAdd}
              />
            ))}
          </div>

          {/* Bundle CTA — only if bundle has companions */}
          {recoData?.bundle && recoData.bundle.companions.length > 0 && (
            <div
              className={cn(
                'mt-4 p-3.5 rounded-[var(--radius-md)]',
                'bg-gradient-to-r from-[var(--color-brand)]/5 to-transparent',
                'border border-[var(--color-brand)]/20',
              )}
            >
              <div className={cn('flex items-start gap-2', isRTL && 'flex-row-reverse')}>
                <ShoppingCart size={14} className="text-[var(--color-brand)] mt-0.5 flex-none" aria-hidden="true" />
                <div className={cn(isRTL && 'text-right')}>
                  <p className="text-[11.5px] font-bold text-[var(--color-text-primary)] mb-0.5">
                    {isRTL ? recoData.bundle.tagline.ar : recoData.bundle.tagline.fr}
                  </p>
                  <p className="text-[11px] text-[var(--color-text-muted)]">
                    {isRTL
                      ? `${recoData.bundle.companions.length} \u0645\u0646\u062a\u0648\u062c \u0645\u0643\u0645\u0651\u0644 \u2014 ${formatPrice(recoData.bundle.totalPrice)} MAD \u0627\u0644\u0645\u062c\u0645\u0648\u0639`
                      : `${recoData.bundle.companions.length} produit${recoData.bundle.companions.length > 1 ? 's' : ''} compl\u00e9mentaire${recoData.bundle.companions.length > 1 ? 's' : ''} \u2014 ${formatPrice(recoData.bundle.totalPrice)} MAD au total`}
                  </p>
                  <button
                    onClick={() => recoData.bundle?.companions.forEach(p => handleAdd(p))}
                    className={cn(
                      'mt-2 text-[11px] font-semibold text-[var(--color-brand)]',
                      'hover:underline transition-all',
                    )}
                  >
                    {isRTL ? '\u0623\u0636\u0641 \u0627\u0644\u0643\u0644 \u0644\u0644\u0633\u0644\u0629 \u2190' : 'Ajouter tout au panier \u2192'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
