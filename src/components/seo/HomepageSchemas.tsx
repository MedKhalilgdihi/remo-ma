/**
 * HomepageSchemas — Server Component
 *
 * Renders a unified @graph JSON-LD block for the homepage.
 * Includes homepage-specific schemas: WebPage + FAQPage + HowTo.
 * Note: Organization + WebSite + LocalBusiness are in SiteSchemas (layout).
 *
 * Single @graph = best practice for AI/AEO answer engines.
 */

import JsonLd from './JsonLd';
import {
  buildWebPageSchema,
  buildFAQSchema,
  getHomepageFAQ,
  SITE_URL,
} from '@/lib/seo/schemas';

interface HomepageSchemasProps {
  locale: string;
}

export default function HomepageSchemas({ locale }: HomepageSchemasProps) {
  const isAr       = locale === 'ar';
  const faqEntries = getHomepageFAQ(locale);
  const webpage    = buildWebPageSchema(locale);
  const faq        = buildFAQSchema(faqEntries);

  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      webpage,
      faq,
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
              { '@type': 'HowToStep', position: 3, name: 'اختر طريقة الدفع', text: 'ادفع عند الاستلام أو بالبطاقة البنكية' },
              { '@type': 'HowToStep', position: 4, name: 'استقبل طلبك',     text: 'يصلك طلبك خلال 24 إلى 72 ساعة في جميع أنحاء المغرب' },
            ]
          : [
              { '@type': 'HowToStep', position: 1, name: 'Choisissez vos produits',   text: 'Parcourez le catalogue et ajoutez des articles au panier' },
              { '@type': 'HowToStep', position: 2, name: 'Renseignez vos coordonnées', text: 'Entrez votre nom, adresse de livraison et téléphone' },
              { '@type': 'HowToStep', position: 3, name: 'Choisissez le paiement',     text: 'Paiement à la livraison ou par carte bancaire' },
              { '@type': 'HowToStep', position: 4, name: 'Recevez votre commande',     text: 'Livraison en 24 à 72h partout au Maroc' },
            ],
      },
    ],
  };

  return <JsonLd id="schema-homepage-graph" schema={graph} />;
}
