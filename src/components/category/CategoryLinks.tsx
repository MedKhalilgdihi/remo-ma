'use client';

/**
 * CategoryLinks — the three blocks under the products of a category: pages of
 * its phone models, questions, categories with the same parent.
 *
 * No hooks: 'use client' only so that the page carries each block once, with
 * its data in the shortest form. All of it is in the HTML search engines read.
 */

import type { ReactNode } from 'react';
import Link from '@/components/ui/ShopLink';
import LinkList, { type LinkItem } from '@/components/ui/LinkList';

function Block({ id, title, isRTL, speakable, children }: {
  id:         string;
  title:      string;
  isRTL:      boolean;
  speakable?: string;
  children:   ReactNode;
}) {
  return (
    <section
      dir={isRTL ? 'rtl' : 'ltr'}
      data-speakable={speakable}
      aria-labelledby={id}
      className="border-t border-[var(--color-surface-border)]"
    >
      <div className="container-remo py-8 sm:py-10">
        <h2 id={id} className="text-[17px] font-bold text-[var(--color-text-primary)]">{title}</h2>
        {children}
      </div>
    </section>
  );
}

export function ModelLinks({ locale, title, basePath, models }: {
  locale:   string;
  title:    string;
  /** Start of the address of a model page */
  basePath: string;
  /** [model key, name, products in stock] */
  models:   LinkItem[];
}) {
  const isAr = locale === 'ar';
  return (
    <Block id="models-links" title={title} isRTL={isAr}>
      <LinkList
        base={basePath}
        items={models}
        className="model-links mt-3 grid grid-cols-2 gap-x-5 sm:grid-cols-3 lg:grid-cols-4"
        dir="ltr"
        prefetch={false}
      />
      <Link
        href={`/${locale}/compatibilite`}
        className="mt-3 inline-flex h-10 items-center text-[13.5px] font-semibold text-[var(--color-primary)] hover:underline"
      >
        {isAr ? 'كل الموديلات' : 'Tous les modèles'}
      </Link>
    </Block>
  );
}

export function CategoryFaq({ isRTL, faqs }: { isRTL: boolean; faqs: { q: string; a: string }[] }) {
  return (
    <Block id="category-faq" title={isRTL ? 'أسئلة شائعة' : 'Questions fréquentes'} isRTL={isRTL} speakable="faq">
      {/* reading width: long answers stay one comfortable line length */}
      <div className="mt-4 max-w-[860px] divide-y divide-[var(--color-surface-border)] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-surface-border)]">
        {faqs.map(({ q, a }) => (
          <div key={q} className="bg-[var(--color-bg)] p-4">
            <h3 className="mb-1.5 text-[14px] font-bold text-[var(--color-text-primary)]">{q}</h3>
            <p className="text-[13px] leading-[1.7] text-[var(--color-text-muted)]">{a}</p>
          </div>
        ))}
      </div>
    </Block>
  );
}

export function SiblingCategories({ locale, parent, categories }: {
  locale:     string;
  parent:     [slug: string, name: string];
  categories: [slug: string, name: string, productCount?: number][];
}) {
  const isAr = locale === 'ar';
  const [parentSlug, parentName] = parent;
  return (
    <Block id="related-categories" title={isAr ? `المزيد في ${parentName}` : `Voir aussi dans ${parentName}`} isRTL={isAr}>
      <ul className="mt-4 flex flex-wrap gap-2">
        {categories.map(([slug, name, productCount]) => (
          <li key={slug}>
            <Link href={`/${locale}/category/${slug}`} className="sib-link">
              {name}
              <span>{productCount}</span>
            </Link>
          </li>
        ))}
        <li>
          <Link
            href={`/${locale}/category/${parentSlug}`}
            className="inline-flex h-10 items-center rounded-full px-4 text-[13.5px] font-semibold text-[var(--color-primary)] hover:underline"
          >
            {isAr ? `كل ${parentName}` : `Tout ${parentName}`}
          </Link>
        </li>
      </ul>
    </Block>
  );
}
