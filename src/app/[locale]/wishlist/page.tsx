'use client';

import Link from '@/components/ui/ShopLink';
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { useLocale } from 'next-intl';
import { cn } from '@/lib/utils';
import { useWishlistStore } from '@/store/wishlistStore';
import { useCartStore }     from '@/store/cartStore';
import { useToastStore }    from '@/store/toastStore';
import ProductCard          from '@/components/product/ProductCard';

export default function WishlistPage() {
  const locale    = useLocale();
  const isRTL     = locale === 'ar';
  const items     = useWishlistStore((s) => s.items);
  const remove    = useWishlistStore((s) => s.remove);
  const clear     = useWishlistStore((s) => s.clear);
  const addItem   = useCartStore((s) => s.addItem);
  const pushToast = useToastStore((s) => s.push);

  const moveAllToCart = () => {
    items.forEach((p) => addItem(p, 1));
    clear();
    pushToast({
      type:    'cart',
      titleFr: `${items.length} articles ajoutés au panier`,
      titleAr: `تمت إضافة ${items.length} منتجات للسلة`,
      action:  { labelFr: 'Voir le panier', labelAr: 'عرض السلة', href: `/${locale}/cart` },
    });
  };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="container-remo py-10 min-h-[60vh]">

      {/* ── Header ── */}
      <div className={cn('flex items-center justify-between mb-8', isRTL && 'flex-row-reverse')}>
        <div className={cn('flex items-center gap-3', isRTL && 'flex-row-reverse')}>
          <Heart size={22} strokeWidth={1.75} className="text-[var(--color-primary)]" />
          <div>
            <h1 className="text-[length:var(--text-section-lg)] font-black text-[var(--color-text-primary)] tracking-tight">
              {isRTL ? 'المفضلة' : 'Mes favoris'}
            </h1>
            <p className="text-[12.5px] text-[var(--color-text-muted)] mt-0.5">
              {items.length === 0
                ? (isRTL ? 'قائمتك فارغة' : 'Votre liste est vide')
                : isRTL
                  ? `${items.length} منتج محفوظ`
                  : `${items.length} article${items.length > 1 ? 's' : ''} enregistré${items.length > 1 ? 's' : ''}`
              }
            </p>
          </div>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={moveAllToCart}
            className={cn(
              'flex items-center gap-2 h-10 px-4 rounded-[var(--radius-md)]',
              'bg-[var(--color-text-primary)] text-white',
              'text-[12.5px] font-semibold',
              'hover:opacity-90 transition-opacity cursor-pointer',
              isRTL && 'flex-row-reverse',
            )}
          >
            <ShoppingBag size={14} strokeWidth={2} />
            {isRTL ? 'نقل الكل للسلة' : 'Tout ajouter au panier'}
          </button>
        )}
      </div>

      {/* ── Empty state ── */}
      {items.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 gap-5">
          <Heart size={52} strokeWidth={1.2} className="text-[var(--color-surface-border)]" />
          <p className="text-[15px] text-[var(--color-text-muted)] text-center max-w-[280px] leading-relaxed">
            {isRTL
              ? 'أضف المنتجات التي تعجبك بالضغط على أيقونة القلب'
              : "Appuyez sur l'icône cœur pour sauvegarder vos produits préférés"}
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
      )}

      {/* ── Product grid ── */}
      {items.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {items.map((product) => (
            <div key={product.id} className="relative group/wish">
              <ProductCard product={product} />
              {/* Remove button overlay */}
              <button
                type="button"
                onClick={() => remove(product.id)}
                title={isRTL ? 'إزالة من المفضلة' : 'Retirer des favoris'}
                className={cn(
                  'absolute top-2 z-30',
                  isRTL ? 'left-2' : 'right-2',
                  'w-7 h-7 rounded-full flex items-center justify-center',
                  'bg-white/90 backdrop-blur-sm text-[var(--color-primary)]',
                  'opacity-0 group-hover/wish:opacity-100 transition-opacity duration-150',
                  'shadow-sm cursor-pointer',
                )}
              >
                <Trash2 size={12} strokeWidth={2} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
