'use client';

/**
 * Compare Page — /[locale]/compare
 * Side-by-side product comparison table (2–4 products).
 * Accessible from CompareBar at bottom of screen.
 */

import Image from 'next/image';
import Link from '@/components/ui/ShopLink';
import { X, GitCompareArrows, ArrowRight, Star, ShoppingBag } from 'lucide-react';
import { useLocale } from 'next-intl';
import { cn, formatPrice } from '@/lib/utils';
import { useCompareStore } from '@/store/compareStore';
import { useCartStore }    from '@/store/cartStore';
import { useToastStore }   from '@/store/toastStore';

/* ─── Row helper ─────────────────────────────────────────────────────────── */
function Row({
  label,
  children,
  highlight,
}: {
  label: string;
  children: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <div className={cn('grid border-b border-[var(--color-surface-border)] last:border-0', highlight && 'bg-[var(--color-surface-warm)]')} style={{ gridTemplateColumns: '160px repeat(var(--cols), 1fr)' }}>
      <div className="px-4 py-3.5 text-[11.5px] font-bold uppercase tracking-wide text-[var(--color-text-muted)] flex items-center border-e border-[var(--color-surface-border)]">
        {label}
      </div>
      {children}
    </div>
  );
}

function Cell({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-4 py-3.5 text-[13px] text-[var(--color-text-primary)] flex items-center border-e border-[var(--color-surface-border)] last:border-e-0">
      {children}
    </div>
  );
}

/* ─── Page ───────────────────────────────────────────────────────────────── */
export default function ComparePage() {
  const locale   = useLocale();
  const isRTL    = locale === 'ar';
  const items    = useCompareStore((s) => s.items);
  const remove   = useCompareStore((s) => s.remove);
  const clear    = useCompareStore((s) => s.clear);
  const addItem  = useCartStore((s) => s.addItem);
  const pushToast = useToastStore((s) => s.push);

  const handleATC = (product: (typeof items)[0]) => {
    addItem(product, 1);
    pushToast({
      type:    'cart',
      titleFr: 'Ajouté au panier !',
      titleAr: 'تمت الإضافة للسلة!',
      descFr:  isRTL ? product.name.ar : product.name.fr,
      descAr:  product.name.ar,
      action:  { labelFr: 'Voir le panier', labelAr: 'عرض السلة', href: `/${locale}/cart` },
      duration: 4000,
    });
  };

  /* ── Empty state ── */
  if (items.length === 0) {
    return (
      <div dir={isRTL ? 'rtl' : 'ltr'} className="container-remo py-20 flex flex-col items-center gap-5 min-h-[60vh]">
        <GitCompareArrows size={52} strokeWidth={1.2} className="text-[var(--color-surface-border)]" />
        <h1 className="text-[length:var(--text-section-sm)] font-black text-[var(--color-text-primary)]">
          {isRTL ? 'لا توجد منتجات للمقارنة' : 'Aucun produit à comparer'}
        </h1>
        <p className="text-[13.5px] text-[var(--color-text-muted)] text-center max-w-[280px]">
          {isRTL
            ? 'أضف منتجات من خلال أيقونة المقارنة في بطاقات المنتجات'
            : 'Ajoutez des produits via l\'icône de comparaison sur les fiches produit'}
        </p>
        <Link
          href={`/${locale}`}
          className={cn(
            'inline-flex items-center gap-2 h-11 px-6 rounded-[var(--radius-md)]',
            'bg-[var(--color-text-primary)] text-white text-[13px] font-semibold',
            'hover:opacity-90 transition-opacity',
            isRTL && 'flex-row-reverse',
          )}
        >
          {isRTL ? 'تصفح المتجر' : 'Explorer le magasin'}
          <ArrowRight size={14} className={isRTL ? 'rotate-180' : ''} />
        </Link>
      </div>
    );
  }

  const cols = items.length;

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="container-remo py-8 pb-24 min-h-[60vh]">
      {/* Header */}
      <div className={cn('flex items-center justify-between mb-6', isRTL && 'flex-row-reverse')}>
        <div className={cn('flex items-center gap-3', isRTL && 'flex-row-reverse')}>
          <GitCompareArrows size={22} strokeWidth={1.75} className="text-[var(--color-text-primary)]" />
          <div>
            <h1 className="text-[length:var(--text-section-lg)] font-black text-[var(--color-text-primary)] tracking-tight">
              {isRTL ? 'مقارنة المنتجات' : 'Comparateur de produits'}
            </h1>
            <p className="text-[12.5px] text-[var(--color-text-muted)]">
              {isRTL ? `${cols} منتجات` : `${cols} produit${cols > 1 ? 's' : ''}`}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={clear}
          className="text-[12px] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer underline underline-offset-2"
        >
          {isRTL ? 'مسح الكل' : 'Tout effacer'}
        </button>
      </div>

      {/* Table */}
      <div
        className="bg-white border border-[var(--color-surface-border)] rounded-[var(--radius-lg)] overflow-hidden overflow-x-auto"
        style={{ '--cols': cols } as React.CSSProperties}
      >
        {/* Product images + remove */}
        <div className="grid border-b border-[var(--color-surface-border)] bg-[var(--color-surface-warm)]" style={{ gridTemplateColumns: '160px repeat(' + cols + ', 1fr)' }}>
          <div className="px-4 py-4 border-e border-[var(--color-surface-border)]" />
          {items.map((product) => {
            const img  = product.images[0]?.url;
            const name = isRTL ? product.name.ar : product.name.fr;
            return (
              <div key={product.id} className="relative px-4 py-4 flex flex-col items-center gap-2 border-e border-[var(--color-surface-border)] last:border-e-0">
                {/* Remove */}
                <button
                  type="button"
                  onClick={() => remove(product.id)}
                  className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white border border-[var(--color-surface-border)] flex items-center justify-center hover:bg-[var(--color-surface-muted)] transition-colors cursor-pointer"
                >
                  <X size={11} strokeWidth={2.5} />
                </button>

                {/* Image */}
                <div className="w-20 h-20 rounded-[var(--radius-md)] bg-white border border-[var(--color-surface-border)] flex items-center justify-center overflow-hidden">
                  {img ? (
                    <Image
              unoptimized src={img} alt={name} width={80} height={80} quality={65} className="object-contain p-2" />
                  ) : (
                    <span className="text-3xl">📦</span>
                  )}
                </div>

                {/* Name */}
                <p className="text-[12.5px] font-semibold text-[var(--color-text-primary)] text-center leading-snug line-clamp-2">
                  {name}
                </p>

                {/* Link */}
                <Link
                  href={`/${locale}/product/${product.slug}`}
                  className="text-[11px] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] underline underline-offset-2 transition-colors"
                >
                  {isRTL ? 'عرض المنتج' : 'Voir le produit'}
                </Link>
              </div>
            );
          })}
        </div>

        {/* Price */}
        <Row label={isRTL ? 'السعر' : 'Prix'} highlight>
          {items.map((p) => (
            <Cell key={p.id}>
              <div className="flex flex-col gap-0.5">
                <span className="text-[16px] font-black text-[var(--color-text-primary)]">
                  {formatPrice(p.price)}
                </span>
                {p.originalPrice && p.originalPrice > p.price && (
                  <span className="text-[11.5px] text-[var(--color-text-muted)] line-through">
                    {formatPrice(p.originalPrice)}
                  </span>
                )}
              </div>
            </Cell>
          ))}
        </Row>

        {/* Rating */}
        <Row label={isRTL ? 'التقييم' : 'Avis'}>
          {items.map((p) => (
            <Cell key={p.id}>
              {p.rating ? (
                <div className="flex items-center gap-1.5">
                  <div className="flex gap-[2px]">
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star
                        key={i}
                        size={12}
                        className={i < Math.floor(p.rating!) ? 'fill-[var(--color-gold)] text-[var(--color-gold)]' : 'fill-[var(--color-surface-border)] text-[var(--color-surface-border)]'}
                      />
                    ))}
                  </div>
                  <span className="text-[11.5px] text-[var(--color-text-muted)]">{p.rating}</span>
                </div>
              ) : (
                <span className="text-[var(--color-text-muted)]">—</span>
              )}
            </Cell>
          ))}
        </Row>

        {/* Brand */}
        <Row label={isRTL ? 'الماركة' : 'Marque'} highlight>
          {items.map((p) => (
            <Cell key={p.id}>
              <span className="font-semibold">{p.brand ?? '—'}</span>
            </Cell>
          ))}
        </Row>

        {/* Status */}
        <Row label={isRTL ? 'التوفر' : 'Disponibilité'}>
          {items.map((p) => (
            <Cell key={p.id}>
              {p.status === 'out_of_stock' ? (
                <span className="text-[12px] font-semibold text-[var(--color-primary)]">
                  {isRTL ? 'نفذ' : 'Rupture'}
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--color-success)]">
                  <span className="w-2 h-2 rounded-full bg-[var(--color-success)]" />
                  {isRTL ? 'متوفر' : 'En stock'}
                </span>
              )}
            </Cell>
          ))}
        </Row>

        {/* Discount */}
        <Row label={isRTL ? 'التخفيض' : 'Remise'} highlight>
          {items.map((p) => (
            <Cell key={p.id}>
              {p.originalPrice && p.originalPrice > p.price ? (
                <span className="px-2 py-0.5 rounded-full bg-[var(--color-primary)] text-white text-[11px] font-bold">
                  -{Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)}%
                </span>
              ) : (
                <span className="text-[var(--color-text-muted)]">—</span>
              )}
            </Cell>
          ))}
        </Row>

        {/* SKU */}
        <Row label="SKU">
          {items.map((p) => (
            <Cell key={p.id}>
              <span className="text-[11.5px] font-mono text-[var(--color-text-muted)]">{p.sku || '—'}</span>
            </Cell>
          ))}
        </Row>

        {/* ATC buttons */}
        <div className="grid border-t-2 border-[var(--color-surface-border)] bg-white" style={{ gridTemplateColumns: '160px repeat(' + cols + ', 1fr)' }}>
          <div className="px-4 py-4 border-e border-[var(--color-surface-border)]" />
          {items.map((p) => (
            <div key={p.id} className="px-4 py-4 border-e border-[var(--color-surface-border)] last:border-e-0">
              <button
                type="button"
                disabled={p.status === 'out_of_stock'}
                onClick={() => handleATC(p)}
                className={cn(
                  'w-full flex items-center justify-center gap-2 h-10 rounded-[var(--radius-md)]',
                  'text-[12.5px] font-bold transition-opacity cursor-pointer',
                  p.status === 'out_of_stock'
                    ? 'bg-[var(--color-surface-muted)] text-[var(--color-text-muted)] cursor-not-allowed'
                    : 'bg-[var(--color-text-primary)] text-white hover:opacity-90',
                )}
              >
                <ShoppingBag size={14} strokeWidth={2} />
                {p.status === 'out_of_stock'
                  ? (isRTL ? 'نفذ' : 'Rupture')
                  : (isRTL ? 'أضف للسلة' : 'Ajouter')}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
