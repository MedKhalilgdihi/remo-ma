/**
 * lib/geo/category-markdown.server.ts — a category page as Markdown, for AI
 * agents: the same sentence, products and links as the HTML page, 24 products
 * at a time, in 5 KB instead of 190.
 */

import { getCategoryBySlug, getProductsByCategory } from '@/lib/woocommerce.server';
import { categoryDisplayName } from '@/lib/catalog/phone-brands';
import { CATEGORY_PAGE_SIZE, categorySummary, getCategoryPriceRange } from '@/lib/catalog/category-summary.server';
import type { Product } from '@/types';
import { SITE_URL, markdownUrl, pageUrl, storeFactsMarkdown, type MdLocale } from './markdown';

const price = (value: number) => (Number.isInteger(value) ? String(value) : value.toFixed(2));

function productLine(product: Product, locale: MdLocale): string {
  const isAr = locale === 'ar';
  const cur  = isAr ? 'درهم' : 'MAD';
  const old  = product.originalPrice && product.originalPrice > product.price
    ? (isAr ? ` (بدلاً من ${price(product.originalPrice)} ${cur})` : ` (au lieu de ${price(product.originalPrice)} ${cur})`)
    : '';
  const stock = product.status === 'out_of_stock'
    ? (isAr ? 'غير متوفر حالياً' : 'rupture de stock')
    : (isAr ? 'متوفر' : 'en stock');
  const name  = isAr ? product.name.ar : product.name.fr;
  // "[" and "]" would end the link early
  return `- [${name.replace(/[[\]]/g, '')}](${pageUrl(locale, 'product', product.slug)}): ${price(product.price)} ${cur}${old}, ${stock}`;
}

/** Null when the category, or this page of it, does not exist. */
export async function buildCategoryMarkdown(slug: string, locale: MdLocale, page = 1): Promise<string | null> {
  const category = await getCategoryBySlug(slug);
  if (!category) return null;

  const [products, range] = await Promise.all([
    getProductsByCategory(category.id, { per_page: CATEGORY_PAGE_SIZE, page }),
    getCategoryPriceRange(category.id),
  ]);
  if (!products.length && page > 1) return null;

  const isAr  = locale === 'ar';
  const name  = categoryDisplayName(slug, locale) ?? (isAr ? category.name.ar : category.name.fr);
  const about = (isAr ? category.description?.ar : category.description?.fr)?.replace(/<[^>]+>/g, '').trim();
  const pages = category.productCount ? Math.max(1, Math.ceil(category.productCount / CATEGORY_PAGE_SIZE)) : page;
  const link  = (label: string, n: number) =>
    `- ${label}: ${markdownUrl(locale, 'category', slug)}${n > 1 ? `?page=${n}` : ''}`;

  return [
    `# ${name}${page > 1 ? ` (${page}/${pages})` : ''}`,
    `> ${categorySummary(slug, name, category.productCount, range, isAr)}`,
    about,
    products.length
      ? `${isAr ? '## المنتجات' : '## Produits'}\n${products.map(p => productLine(p, locale)).join('\n')}`
      : (isAr ? 'لا توجد منتجات في هذا القسم حالياً.' : 'Aucun produit dans cette catégorie pour le moment.'),
    [
      isAr ? '## روابط' : '## Liens',
      `- ${isAr ? 'صفحة القسم' : 'Page de la catégorie'}: ${pageUrl(locale, 'category', slug)}${page > 1 ? `?page=${page}` : ''}`,
      ...(page > 1     ? [link(isAr ? 'الصفحة السابقة' : 'Page précédente', page - 1)] : []),
      ...(page < pages ? [link(isAr ? 'الصفحة التالية' : 'Page suivante', page + 1)] : []),
      `- ${isAr ? 'البحث حسب موديل الهاتف' : 'Recherche par modèle de téléphone'}: ${SITE_URL}/${locale}/compatibilite`,
    ].join('\n'),
    storeFactsMarkdown(locale),
  ].filter(Boolean).join('\n\n') + '\n';
}
