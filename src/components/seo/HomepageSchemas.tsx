/**
 * HomepageSchemas — Server Component
 *
 * Renders a unified @graph JSON-LD block for the homepage.
 * Includes homepage-specific schemas: WebPage + FAQPage + HowTo, and the
 * products shown with their prices: one top-level Product node each (Offer,
 * MAD) plus an ItemList that keeps their order on the page.
 * Note: Organization + WebSite + LocalBusiness are in SiteSchemas (layout).
 *
 * Single @graph = best practice for AI/AEO answer engines.
 */

import JsonLd from './JsonLd';
import {
  buildWebPageSchema,
  buildFAQSchema,
  buildProductOffersGraph,
  getHomepageFAQ,
  SITE_URL,
} from '@/lib/seo/schemas';
import type { Category, Product } from '@/types';
import { deliverySentence, paymentSentence } from '@/lib/geo/facts';
import { offerBoxCopy, secondItemFact } from '@/lib/offers/second-item';

interface HomepageSchemasProps {
  locale: string;
  /** Products rendered on the homepage — listed with their prices (Offer) */
  products?: Product[];
  /** Departments shown on the page (#rayons) */
  departments?: Category[];
}

export default function HomepageSchemas({ locale, products = [], departments = [] }: HomepageSchemasProps) {
  const isAr       = locale === 'ar';
  const faqEntries = getHomepageFAQ(locale);
  const webpage    = buildWebPageSchema(locale, departments);
  const faq        = buildFAQSchema(faqEntries, locale);
  const offers     = buildProductOffersGraph(products, locale);
  const promo      = offerBoxCopy(isAr);

  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      webpage,
      faq,
      ...(offers ? [offers.list, ...offers.products] : []),
      // The multi-buy offer of the visible box (OfferBox), from two items
      ...(promo
        ? [{
            '@type': 'Offer',
            '@id': `${SITE_URL}/#offre-2-articles`,
            name: promo.label,
            description: secondItemFact(isAr ? 'ar' : 'fr'),
            url: `${SITE_URL}/${locale}`,
            eligibleQuantity: { '@type': 'QuantitativeValue', minValue: 2, unitCode: 'C62' },
            eligibleRegion: { '@type': 'Country', name: 'MA' },
            offeredBy: { '@id': `${SITE_URL}/#organization` },
          }]
        : []),
      // HowTo — answers "comment commander / كيف أطلب" for AI engines
      {
        '@type': 'HowTo',
        '@id': `${SITE_URL}/${locale}#howto-order`,
        name: isAr ? 'كيف تطلب من ريمو.ما' : 'Comment commander sur Remo.ma',
        description: isAr
          ? 'خطوات بسيطة للطلب من متجر ريمو'
          : 'Étapes simples pour passer une commande sur Remo.ma',
        step: isAr
          ? [
              { '@type': 'HowToStep', position: 1, name: 'اختر منتجاتك',    text: 'تصفح الكتالوج وأضف المنتجات إلى سلة الشراء' },
              { '@type': 'HowToStep', position: 2, name: 'أدخل بياناتك',    text: 'أدخل اسمك، عنوانك ورقم هاتفك' },
              { '@type': 'HowToStep', position: 3, name: 'اختر طريقة الدفع', text: paymentSentence('ar') },
              { '@type': 'HowToStep', position: 4, name: 'استقبل طلبك',     text: deliverySentence('ar') },
            ]
          : [
              { '@type': 'HowToStep', position: 1, name: 'Choisissez vos produits',   text: 'Parcourez le catalogue et ajoutez des articles au panier' },
              { '@type': 'HowToStep', position: 2, name: 'Renseignez vos coordonnées', text: 'Entrez votre nom, adresse de livraison et téléphone' },
              { '@type': 'HowToStep', position: 3, name: 'Choisissez le paiement',     text: paymentSentence('fr') },
              { '@type': 'HowToStep', position: 4, name: 'Recevez votre commande',     text: deliverySentence('fr') },
            ],
      },
    ],
  };

  return <JsonLd id="schema-homepage-graph" schema={graph} />;
}
