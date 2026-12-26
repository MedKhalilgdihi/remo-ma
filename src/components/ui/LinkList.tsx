'use client';

/**
 * LinkList — a long list of links (phone models, site map).
 *
 * No hooks: 'use client' so that the page holds the list once as HTML plus its
 * data in the shortest form, instead of the whole markup twice (the site map
 * weighed 560 KB). The look comes from the list's class (app/components.css).
 */

import Link from '@/components/ui/ShopLink';

/** End of the address, text, and a note after it ("12 coques") */
export type LinkItem = [path: string, label: string, note?: string | number];

interface LinkListProps {
  /** Start of every address: "/fr/product/" */
  base:       string;
  items:      LinkItem[];
  className:  string;
  /** Direction of the names: model names stay left to right in Arabic */
  dir?:       'ltr';
  prefetch?:  false;
}

export default function LinkList({ base, items, className, dir, prefetch }: LinkListProps) {
  return (
    <ul className={className}>
      {items.map(([path, label, note]) => (
        <li key={path}>
          {note === undefined
            ? <Link href={base + path} prefetch={prefetch} dir={dir}>{label}</Link>
            : <Link href={base + path} prefetch={prefetch}><span dir={dir}>{label}</span><small>{note}</small></Link>}
        </li>
      ))}
    </ul>
  );
}
