/**
 * PriceBlock — a coloured banner followed by a row of products
 * (e.g. "Petits prix — 50 DH ou moins").
 *
 * RSC. Products come from a real WooCommerce query (homepage.config source,
 * e.g. 'under:50'): the banner promise is exactly the query.
 */

import Link from '@/components/ui/ShopLink';
import { ArrowRight, BadgePercent } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SectionShell } from '@/components/ui/commerce';
import ProductCard from '@/components/product/ProductCard';
import { toCardProduct } from '@/lib/product/card';
import type { Product } from '@/types';

interface PriceBlockProps {
  locale:    string;
  title:     string;
  sub?:      string;
  products:  Product[];
  href?:     string;
}

export default function PriceBlock({ locale, title, sub, products, href }: PriceBlockProps) {
  const isAr  = locale === 'ar';
  const items = products.filter(p => !!p.images[0]?.url).slice(0, 4);
  if (items.length < 2) return null;

  return (
    <SectionShell tier="base" bg="white" dir={isAr ? 'rtl' : 'ltr'} label={title}>
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,3.2fr)]">
        {/* Banner */}
        <div className="flex flex-col justify-between gap-6 rounded-[24px] bg-gradient-to-br from-[#064E3B] to-[#047857] p-6 text-white sm:p-8">
          <div>
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15">
              <BadgePercent size={22} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-[30px] font-extrabold leading-tight tracking-[-0.02em]">{title}</h2>
            {sub && <p className="mt-2 text-[15px] leading-[1.6] text-white/85">{sub}</p>}
          </div>
          {href && (
            <Link
              href={href}
              className="keep-light inline-flex h-11 w-fit items-center gap-2 rounded-full bg-white px-5 text-[14.5px] font-semibold text-[var(--color-primary)] transition-colors hover:bg-[var(--color-brand-soft)]"
            >
              {isAr ? 'عرض الكل' : 'Voir tout'}
              <ArrowRight size={16} className={cn(isAr && 'rotate-180')} aria-hidden="true" />
            </Link>
          )}
        </div>

        {/* Products */}
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          {items.map(product => (
            <li key={product.id}>
              <ProductCard product={toCardProduct(product)} />
            </li>
          ))}
        </ul>
      </div>
    </SectionShell>
  );
}
