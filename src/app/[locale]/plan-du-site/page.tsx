/**
 * /[locale]/plan-du-site — HTML site map.
 *
 * Every category and every product on one page, linked from the footer of
 * every page. Products deep in the category pagination are then two clicks
 * from anywhere on the site — for visitors and for crawlers (Google, Bing,
 * AI engines). Real WooCommerce data only, refreshed hourly.
 */

import type { Metadata } from 'next';
import Link from '@/components/ui/ShopLink';
import {
  getCategories,
  getProductLinks,
  type ProductLink,
} from '@/lib/woocommerce.server';
import Breadcrumb from '@/components/ui/Breadcrumb';
import { phoneCategoryLabel, withProducts } from '@/lib/catalog/phone-brands';
import type { Category } from '@/types';
import { shareMetadata } from '@/lib/seo/share-metadata';

// Stored one hour, like the WooCommerce listings it is made from (wcFetch)
export const revalidate = 3600;

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';
  const title = isAr ? 'خريطة الموقع' : 'Plan du site';
  const description = isAr
    ? 'كل أقسام ومنتجات Remo.ma في صفحة واحدة: أغطية وحافظات حسب ماركة الهاتف.'
    : 'Toutes les catégories et tous les produits de Remo.ma sur une page : coques et pochettes par marque de téléphone.';

  return {
    title,
    description,
    alternates: {
      canonical: `https://remo.ma/${locale}/plan-du-site`,
      languages: { fr: '/fr/plan-du-site', ar: '/ar/plan-du-site', 'x-default': '/fr/plan-du-site' },
    },
    ...shareMetadata({ locale, path: '/plan-du-site', title, description }),
  };
}

const PAGES = [
  { href: '',              fr: 'Accueil',              ar: 'الرئيسية' },
  { href: '/deals',        fr: 'Promotions',           ar: 'العروض' },
  { href: '/livraison',    fr: 'Livraison et frais',   ar: 'التوصيل والرسوم' },
  { href: '/track-order',  fr: 'Suivi de commande',    ar: 'تتبع طلبي' },
  { href: '/compatibilite', fr: 'Coques par téléphone', ar: 'أغطية حسب الهاتف' },
  { href: '/a-propos',     fr: 'À propos de Remo.ma',  ar: 'من نحن' },
  { href: '/contact',      fr: 'Contact',             ar: 'اتصل بنا' },
  { href: '/confidentialite', fr: 'Confidentialité',   ar: 'سياسة الخصوصية' },
  { href: '/conditions-generales', fr: 'Conditions générales de vente', ar: 'شروط البيع العامة' },
];

export default async function SiteMapPage({ params }: PageProps) {
  const { locale } = await params;
  const isAr = locale === 'ar';

  const [categories, products] = await Promise.all([
    getCategories({ per_page: 100 }, { revalidate: 3600 }).catch(() => [] as Category[]),
    getProductLinks().catch(() => [] as ProductLink[]),
  ]);

  const byId     = new Map(categories.map(c => [c.id, c]));
  const parents  = new Set(categories.map(c => c.parentId).filter((id): id is string => !!id));
  const label    = (cat: Category) => phoneCategoryLabel(cat, locale).title;

  // Each product under its most specific category ("Coques iPhone" rather
  // than its parent "Protection"), so no product is listed twice
  const groups = new Map<string, ProductLink[]>();
  const others: ProductLink[] = [];
  for (const product of products) {
    const own  = product.categoryIds.map(id => byId.get(id)).filter((c): c is Category => !!c);
    const leaf = own.find(c => !parents.has(c.id)) ?? own[0];
    if (!leaf) { others.push(product); continue; }
    groups.set(leaf.id, [...(groups.get(leaf.id) ?? []), product]);
  }
  const sections = [...groups.entries()]
    .map(([id, items]) => ({ category: byId.get(id) as Category, items }))
    .sort((a, b) => b.items.length - a.items.length);

  const shownCategories = withProducts(categories).filter(c => c.slug !== 'uncategorized');

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="container-remo py-8 sm:py-12">
      <Breadcrumb
        isRTL={isAr}
        className="mb-6"
        items={[
          { label: isAr ? 'الرئيسية' : 'Accueil', href: `/${locale}` },
          { label: isAr ? 'خريطة الموقع' : 'Plan du site' },
        ]}
      />

      <h1 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold tracking-[-0.03em] text-[var(--color-text-primary)]">
        {isAr ? 'خريطة الموقع' : 'Plan du site'}
      </h1>
      <p className="mt-3 max-w-[640px] text-[15px] leading-[1.6] text-[var(--color-text-secondary)]">
        {isAr
          ? `كل أقسام Remo.ma و${products.length} منتجاً في صفحة واحدة.`
          : `Toutes les catégories de Remo.ma et ses ${products.length} produits sur une seule page.`}
      </p>

      {/* Useful pages + categories */}
      <div className="mt-10 grid gap-10 md:grid-cols-[1fr_2fr]">
        <section aria-labelledby="sitemap-pages">
          <h2 id="sitemap-pages" className="mb-4 text-[17px] font-bold text-[var(--color-text-primary)]">
            {isAr ? 'صفحات مفيدة' : 'Pages utiles'}
          </h2>
          <ul className="flex flex-col gap-2.5">
            {PAGES.map(page => (
              <li key={page.href}>
                <Link href={`/${locale}${page.href}`} className="text-[14px] text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]">
                  {isAr ? page.ar : page.fr}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="sitemap-categories">
          <h2 id="sitemap-categories" className="mb-4 text-[17px] font-bold text-[var(--color-text-primary)]">
            {isAr ? 'الأقسام' : 'Catégories'}
          </h2>
          <ul className="grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
            {shownCategories.map(cat => (
              <li key={cat.id}>
                <Link href={`/${locale}/category/${cat.slug}`} className="text-[14px] text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]">
                  {label(cat)}
                  <span className="ms-1.5 text-[12.5px] text-[var(--color-text-muted)]">({cat.productCount})</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Every product, by category */}
      <div className="mt-12 flex flex-col gap-10">
        {sections.map(({ category, items }) => (
          <section key={category.id} aria-labelledby={`sitemap-${category.slug}`} className="border-t border-[var(--color-surface-border)] pt-8">
            <h2 id={`sitemap-${category.slug}`} className="mb-4 text-[17px] font-bold text-[var(--color-text-primary)]">
              <Link href={`/${locale}/category/${category.slug}`} className="hover:text-[var(--color-primary)]">
                {label(category)}
              </Link>
              <span className="ms-2 text-[13px] font-medium text-[var(--color-text-muted)]">({items.length})</span>
            </h2>
            <ul className="columns-1 gap-8 sm:columns-2 lg:columns-3">
              {items.map(product => (
                <li key={product.id} className="mb-2 break-inside-avoid">
                  <Link href={`/${locale}/product/${product.slug}`} className="text-[13.5px] leading-[1.5] text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]">
                    {product.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {others.length > 0 && (
          <section aria-labelledby="sitemap-others" className="border-t border-[var(--color-surface-border)] pt-8">
            <h2 id="sitemap-others" className="mb-4 text-[17px] font-bold text-[var(--color-text-primary)]">
              {isAr ? 'منتجات أخرى' : 'Autres produits'}
            </h2>
            <ul className="columns-1 gap-8 sm:columns-2 lg:columns-3">
              {others.map(product => (
                <li key={product.id} className="mb-2 break-inside-avoid">
                  <Link href={`/${locale}/product/${product.slug}`} className="text-[13.5px] leading-[1.5] text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]">
                    {product.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
