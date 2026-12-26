'use client';

/**
 * SubcategoryTiles — the drawing of SubcategoriesStrip ("Choose your phone"),
 * which prepares the texts and decides what each tile shows. No hooks.
 */

import { Smartphone } from 'lucide-react';
import Link from '@/components/ui/ShopLink';
import TileImage from '@/components/ui/TileImage';
import BrandLogo from '@/components/ui/BrandLogo';
import { SpriteIcon } from '@/components/ui/IconSprite';
import { SectionShell } from '@/components/ui/commerce';
import { cn } from '@/lib/utils';
import type { BrandLogoImage } from '@/lib/catalog/brand-logos';
import HomeSectionHeading from './HomeSectionHeading';

export interface PhoneTile {
  slug:   string;
  /** "Samsung" */
  name:   string;
  /** "Coques · 218 modèles" */
  count:  string;
  logo?:  BrandLogoImage;
  /** Product photo of a category without a logo */
  photo?: string;
}

interface SubcategoryTilesProps {
  locale:     string;
  title:      string;
  tiles:      PhoneTile[];
  sub?:       string;
  href?:      string;
  id?:        string;
  className?: string;
}

/** Brand logo in one colour (no per-brand rainbow); a real product photo when
 *  the brand has no logo; a phone icon last. */
function TilePicture({ logo, photo }: PhoneTile) {
  if (logo) return <span className="phone-logo" aria-hidden="true"><BrandLogo {...logo} /></span>;
  if (photo) {
    return (
      <span className="phone-photo" aria-hidden="true">
        <TileImage
          src={photo}
          alt=""
          sizes="64px"
          maxWidth={256}
          className="p-1.5 transition-transform duration-300 group-hover:scale-110"
        />
      </span>
    );
  }
  return (
    <span
      className="flex h-16 w-16 flex-none items-center justify-center rounded-[14px] bg-[var(--color-brand-soft)] text-[var(--color-primary)]"
      aria-hidden="true"
    >
      <Smartphone size={22} strokeWidth={1.75} />
    </span>
  );
}

export default function SubcategoryTiles({ locale, title, tiles, sub, href, id, className }: SubcategoryTilesProps) {
  const isRTL = locale === 'ar';
  return (
    <SectionShell id={id} tier="base" bg="white" dir={isRTL ? 'rtl' : 'ltr'} label={title} className={cn('scroll-mt-24', className)}>
      <HomeSectionHeading title={title} sub={sub} href={href} isRTL={isRTL} />

      <ul className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4 lg:gap-4">
        {tiles.map(tile => (
          <li key={tile.slug}>
            <Link href={`/${locale}/category/${tile.slug}`} className="group phone-tile">
              <TilePicture {...tile} />
              <span className="min-w-0 flex-1">
                <span className="phone-name">{tile.name}</span>
                <span className="phone-count">{tile.count}</span>
              </span>
              <SpriteIcon name="arrow" size={16} className="phone-arrow" />
            </Link>
          </li>
        ))}
      </ul>

      {tiles.some(tile => tile.logo) && (
        <p className="mt-4 text-[12px] leading-relaxed text-[var(--color-text-muted)]">
          {isRTL
            ? 'الشعارات للدلالة على توافق الإكسسوارات فقط. ريمو.ما متجر مستقل وغير تابع لهذه العلامات.'
            : 'Logos affichés pour indiquer la compatibilité. Remo.ma est une boutique indépendante, non affiliée à ces marques.'}
        </p>
      )}
    </SectionShell>
  );
}
