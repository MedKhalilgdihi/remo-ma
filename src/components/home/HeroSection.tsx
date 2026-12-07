/**
 * HeroSection — light, product-first homepage hero.
 *
 * RSC: rendered in the server HTML, visible immediately (the previous
 * client hero started at opacity 0 and stayed blank until hydration).
 *
 * Everything shown is real:
 *  • product tiles  → products fetched for the hero section (homepage.config)
 *  • brand names    → WooCommerce case sub-categories that hold products
 *  • catalogue size → sum of top-level category counts, rounded down
 *  • trust facts    → lib/geo/facts.ts (same values as checkout)
 *
 * Search is a plain GET form to /[locale]/search — works without JavaScript.
 */

import Link from 'next/link';
import Image from 'next/image';
import { Search, Truck, Banknote, RotateCcw } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import {
  DELIVERY_DAYS_TYPICAL,
  RETURN_WINDOW_DAYS,
  SHIPPING_FEE_MIN,
  PAYMENT_OPTIONS,
  daysFr,
  withinDaysAr,
} from '@/lib/geo/facts';
import { brandNames } from '@/lib/catalog/phone-brands';
import type { Category, Product } from '@/types';

interface HeroSectionProps {
  locale:          string;
  /** Real products for the tiles (only those with an image are used) */
  products:        Product[];
  /** Case sub-categories with products, biggest first */
  phoneCategories: Category[];
  /** Rounded catalogue size, or null to omit the number */
  catalogSize:     number | null;
}

interface TrustFact {
  Icon:   LucideIcon;
  title:  string;
  detail: string;
}

function joinFr(items: string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} et ${items[items.length - 1]}`;
}

function joinAr(items: string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join('، ')} و${items[items.length - 1]}`;
}

export default function HeroSection({
  locale,
  products,
  phoneCategories,
  catalogSize,
}: HeroSectionProps) {
  const isAr  = locale === 'ar';
  const tiles = products.filter(p => !!p.images[0]?.url).slice(0, 4);
  const hasTiles = tiles.length >= 2;

  const brands = brandNames(phoneCategories, locale, 5);
  const brandList = isAr ? joinAr(brands) : joinFr(brands);
  const t = DELIVERY_DAYS_TYPICAL;

  const sub = isAr
    ? `${catalogSize ? `أكثر من ${catalogSize} منتج` : 'أغطية وحافظات'}${brandList ? ` لهواتف ${brandList}` : ''}. توصيل خلال ${t.min} إلى ${t.max} أيام إلى جميع المدن المغربية، والدفع عند الاستلام.`
    : `${catalogSize ? `Plus de ${catalogSize} modèles` : 'Des coques et pochettes'}${brandList ? ` pour ${brandList}` : ''}. Livraison en ${t.min} à ${t.max} jours partout au Maroc, paiement à la livraison.`;

  const trust: TrustFact[] = [
    {
      Icon:   Truck,
      title:  isAr ? `توصيل خلال ${t.min} إلى ${t.max} أيام` : `Livraison en ${t.min} à ${t.max} jours`,
      detail: isAr ? `لكل المدن، ابتداءً من ${SHIPPING_FEE_MIN} دراهم` : `Partout au Maroc, dès ${SHIPPING_FEE_MIN} DH`,
    },
    {
      Icon:   Banknote,
      title:  isAr ? 'الدفع عند الاستلام' : 'Paiement à la livraison',
      detail: PAYMENT_OPTIONS.card
        ? (isAr ? 'نقداً أو بالبطاقة البنكية' : 'En espèces ou par carte')
        : (isAr ? 'نقداً عند الاستلام' : 'En espèces à la réception'),
    },
    {
      Icon:   RotateCcw,
      title:  isAr ? 'إرجاع مجاني' : 'Retour gratuit',
      detail: isAr ? withinDaysAr(RETURN_WINDOW_DAYS) : `Sous ${daysFr(RETURN_WINDOW_DAYS)}`,
    },
  ];

  return (
    <section
      dir={isAr ? 'rtl' : 'ltr'}
      aria-labelledby="hero-headline"
      className="border-b border-[var(--color-surface-border)] bg-gradient-to-b from-[var(--color-surface-warm)] to-white"
    >
      <div className="container-remo py-9 sm:py-12 lg:py-16">
        <div className={cn('grid items-center gap-9 lg:gap-14', hasTiles && 'lg:grid-cols-[1.08fr_1fr]')}>

          {/* ── Text column ─────────────────────────────────────────── */}
          <div className="min-w-0 max-w-[640px]">
            <p className="inline-flex items-center gap-2 rounded-full border border-[var(--color-surface-border)] bg-white px-3 py-1.5 text-[12px] font-medium text-[var(--color-text-secondary)]">
              <span className="h-1.5 w-1.5 flex-none rounded-full bg-[var(--color-success)]" aria-hidden="true" />
              {isAr ? 'توصيل لكل المدن المغربية · الدفع عند الاستلام' : 'Livraison partout au Maroc · Paiement à la livraison'}
            </p>

            <h1
              id="hero-headline"
              data-speakable="true"
              className="mt-5 text-[clamp(2rem,4.6vw,3.25rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-[var(--color-text-primary)]"
            >
              {isAr ? 'أغطية وحافظات لهاتفك الذكي' : 'Coques et pochettes pour votre smartphone'}
            </h1>

            <p
              data-speakable="true"
              className="mt-4 max-w-[560px] text-[15px] leading-[1.65] text-[var(--color-text-secondary)] sm:text-[17px]"
            >
              {sub}
            </p>

            {/* Search — plain GET form, no JavaScript needed */}
            <form action={`/${locale}/search`} method="get" role="search" className="mt-7 max-w-[560px]">
              <label htmlFor="hero-search" className="sr-only">
                {isAr ? 'ابحث عن منتج' : 'Rechercher un produit'}
              </label>
              <div className="flex h-[54px] items-center gap-2 rounded-[14px] border border-[var(--color-surface-border)] bg-white pe-1.5 ps-4 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.05)] transition-colors focus-within:border-[var(--color-text-primary)]">
                <Search size={18} strokeWidth={2} className="flex-none text-[var(--color-text-muted)]" aria-hidden="true" />
                <input
                  id="hero-search"
                  type="search"
                  name="q"
                  required
                  minLength={2}
                  autoComplete="off"
                  placeholder={isAr ? 'مثال: غطاء آيفون 15 برو' : 'Ex. : coque iPhone 15 Pro'}
                  className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-muted)]"
                />
                <button
                  type="submit"
                  className="h-[42px] flex-none rounded-[10px] bg-[var(--color-cta)] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[var(--color-cta-hover)]"
                >
                  {isAr ? 'بحث' : 'Rechercher'}
                </button>
              </div>
            </form>

            {/* (Brand navigation lives in "Choisissez votre téléphone", right
                below the hero — not repeated here as chips.) */}

            {/* Trust facts — same values as checkout */}
            <ul className="mt-7 grid grid-cols-3 gap-3 border-t border-[var(--color-surface-border)] pt-6 sm:gap-5">
              {trust.map(({ Icon, title, detail }) => (
                <li key={title} className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-2.5">
                  <Icon size={19} strokeWidth={1.75} className="flex-none text-[var(--color-primary)] sm:mt-0.5" aria-hidden="true" />
                  <span className="text-[12.5px] leading-snug text-[var(--color-text-secondary)] sm:text-[13px]">
                    <strong className="block font-semibold text-[var(--color-text-primary)]">{title}</strong>
                    <span className="hidden sm:inline">{detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Product tiles — real products ───────────────────────── */}
          {hasTiles && (
            <ul
              aria-label={isAr ? 'منتجات مختارة' : 'Quelques produits'}
              className="scroll-hide -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0"
            >
              {tiles.map((product, i) => (
                <li key={product.id} className="w-[44vw] max-w-[220px] flex-none snap-start sm:w-auto sm:max-w-none">
                  <HeroProductTile product={product} locale={locale} priority={i < 2} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

function HeroProductTile({
  product,
  locale,
  priority,
}: {
  product:  Product;
  locale:   string;
  priority: boolean;
}) {
  const name  = locale === 'ar' ? product.name.ar : product.name.fr;
  const image = product.images[0];
  const isOnSale = !!product.originalPrice && product.originalPrice > product.price;

  return (
    <Link
      href={`/${locale}/product/${product.slug}`}
      className="group block rounded-[18px] border border-[var(--color-surface-border)] bg-white p-2.5 transition-shadow duration-200 hover:shadow-[var(--shadow-lifted)]"
    >
      <div className="relative aspect-square overflow-hidden rounded-[12px] bg-[var(--color-surface-product)]">
        <Image
          unoptimized
          src={image.url}
          alt={image.alt || name}
          fill
          priority={priority}
          sizes="(max-width: 640px) 44vw, (max-width: 1024px) 45vw, 260px"
          className="object-contain p-4 mix-blend-multiply transition-transform duration-500 group-hover:scale-[1.04]"
        />
      </div>
      <div className="px-1 pb-1 pt-2.5">
        <p className="line-clamp-1 text-[13px] text-[var(--color-text-secondary)]">{name}</p>
        <p className="mt-0.5 flex items-baseline gap-2">
          <span className="text-[14.5px] font-semibold text-[var(--color-text-primary)]">{formatPrice(product.price)}</span>
          {isOnSale && (
            <span className="text-[12px] text-[var(--color-text-muted)] line-through">{formatPrice(product.originalPrice!)}</span>
          )}
        </p>
      </div>
    </Link>
  );
}
