/**
 * ProductGridSection — clean product grid for the homepage.
 *
 * RSC wrapper around ProductCard. No rank numbers, no "trending" labels:
 * only the product, its real price and its real promotion.
 *
 * Complete rows only: the number of visible cards is trimmed per
 * breakpoint (2 / 3 / 4 columns) so a row is never left half-empty.
 */

import ProductCard from '@/components/product/ProductCard';
import { SectionShell } from '@/components/ui/commerce';
import { cn } from '@/lib/utils';
import HomeSectionHeading from './HomeSectionHeading';
import { toCardProduct } from '@/lib/product/card';
import type { Product } from '@/types';

interface ProductGridSectionProps {
  locale:              string;
  title:               string;
  sub?:                string;
  products:            Product[];
  href?:               string;
  linkLabel?:          string;
  limit?:              number;
  bg?:                 'white' | 'warm';
  alwaysShowDiscount?: boolean;
  className?:          string;
}

/** Visibility classes so each breakpoint only shows complete rows. */
function rowFitClass(index: number, total: number): string {
  const fit = (cols: number) => (total >= cols ? Math.floor(total / cols) * cols : total);
  return cn(
    index >= fit(2) ? 'hidden' : 'block',
    index >= fit(3) ? 'sm:hidden' : 'sm:block',
    index >= fit(4) ? 'lg:hidden' : 'lg:block',
  );
}

export default function ProductGridSection({
  locale,
  title,
  sub,
  products,
  href,
  linkLabel,
  limit = 8,
  bg = 'white',
  alwaysShowDiscount = false,
  className,
}: ProductGridSectionProps) {
  const isRTL = locale === 'ar';
  const items = products.filter(p => !!p.images[0]?.url).slice(0, limit);
  if (items.length < 2) return null;

  return (
    <SectionShell
      tier="base"
      bg={bg}
      dir={isRTL ? 'rtl' : 'ltr'}
      label={title}
      className={className}
    >
      <HomeSectionHeading
        title={title}
        sub={sub}
        href={href}
        linkLabel={linkLabel}
        isRTL={isRTL}
      />

      <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
        {items.map((product, i) => (
          <li key={product.id} className={rowFitClass(i, items.length)}>
            <ProductCard product={toCardProduct(product)} alwaysShowDiscount={alwaysShowDiscount} />
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}
