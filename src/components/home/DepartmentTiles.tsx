'use client';

/** DepartmentTiles — the drawing of CommerceUniverses (« Tous les rayons »). No hooks. */

import { LayoutGrid } from 'lucide-react';
import Link from '@/components/ui/ShopLink';
import TileImage from '@/components/ui/TileImage';
import { SectionShell } from '@/components/ui/commerce';
import { cn } from '@/lib/utils';
import HomeSectionHeading from './HomeSectionHeading';

export interface DepartmentTile {
  slug:   string;
  name:   string;
  /** "85 produits" */
  count:  string;
  photo?: string;
}

interface DepartmentTilesProps {
  locale: string;
  tiles:  DepartmentTile[];
  id?:    string;
}

export default function DepartmentTiles({ locale, tiles, id }: DepartmentTilesProps) {
  const isAr  = locale === 'ar';
  const title = isAr ? 'كل الأقسام' : 'Tous les rayons';

  // Complete rows of 4 (computer) and 2 (phone): the first tile and the
  // "all categories" one fill what is missing.
  const missing = (4 - (tiles.length % 4)) % 4;
  const showAll = missing > 0;

  return (
    <SectionShell id={id} tier="base" bg="white" dir={isAr ? 'rtl' : 'ltr'} label={title} className="scroll-mt-24">
      <HomeSectionHeading
        title={title}
        sub={isAr
          ? 'من أغطية الهواتف إلى الشواحن والسماعات وإكسسوارات الحاسوب.'
          : 'Des coques de téléphone aux chargeurs, écouteurs et accessoires PC.'}
        isRTL={isAr}
      />

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {tiles.map((tile, i) => (
          <li key={tile.slug} className={i === 0 && missing > 1 ? 'lg:col-span-2' : undefined}>
            <Link href={`/${locale}/category/${tile.slug}`} className="group dept">
              <span className="dept-photo" aria-hidden="true">
                {tile.photo && <TileImage src={tile.photo} alt="" sizes="(max-width: 1023px) 45vw, 290px" maxWidth={384} />}
              </span>
              <span className="dept-name">{tile.name}</span>
              <span className="dept-count">{tile.count}</span>
            </Link>
          </li>
        ))}
        {showAll && (
          <li className={cn(tiles.length % 2 === 0 && 'col-span-2', missing === 3 ? 'lg:col-span-2' : 'lg:col-span-1')}>
            <Link href={`/${locale}/plan-du-site`} className="group dept dept-all">
              <LayoutGrid size={26} strokeWidth={1.75} aria-hidden="true" />
              <span className="dept-name">{isAr ? 'كل الفئات والمنتجات' : 'Toutes les catégories'}</span>
              <span className="dept-count">{isAr ? 'حسب الماركة والنوع' : 'Par marque et par type'}</span>
            </Link>
          </li>
        )}
      </ul>
    </SectionShell>
  );
}
