/**
 * /[locale]/contact — How to reach Remo.ma (FR / AR).
 *
 * Facts only (lib/geo/facts.ts through ContactChannels): e-mail, WhatsApp
 * when configured, the city. What to put in a message follows the homepage
 * FAQ ("indiquez votre numéro de commande"). No response time, phone number
 * or street address: the owner has not published any.
 *
 * Linked from the footer ("Nous contacter") so people and AI agents find a
 * real contact page from the homepage.
 */

import type { Metadata } from 'next';
import Link from '@/components/ui/ShopLink';
import JsonLd from '@/components/seo/JsonLd';
import Breadcrumb from '@/components/ui/Breadcrumb';
import ContactChannels from '@/components/trust/ContactChannels';
import { SITE_URL, buildBreadcrumbSchema } from '@/lib/seo/schemas';
import { shareMetadata } from '@/lib/seo/share-metadata';

export const revalidate = 86400;

export async function generateStaticParams() {
  return [{ locale: 'fr' }, { locale: 'ar' }];
}

const TITLE = { fr: 'Contact — Remo.ma', ar: 'اتصل بنا — Remo.ma' };
const DESCRIPTION = {
  fr: 'Contacter Remo.ma : e-mail, ville, et ce qu’il faut indiquer pour une question sur une commande, un produit, la livraison ou un retour.',
  ar: 'التواصل مع ريمو.ما: البريد الإلكتروني والمدينة، وما يجب ذكره في رسالتك عن طلب أو منتج أو التوصيل أو الإرجاع.',
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const lang = locale === 'ar' ? 'ar' : 'fr';
  return {
    title: { absolute: TITLE[lang] },
    description: DESCRIPTION[lang],
    alternates: {
      canonical: `${SITE_URL}/${lang}/contact`,
      languages: { fr: '/fr/contact', ar: '/ar/contact' },
    },
    ...shareMetadata({ locale, path: '/contact', title: TITLE[lang], description: DESCRIPTION[lang] }),
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isAr = locale === 'ar';
  const lang = isAr ? 'ar' : 'fr';
  const url = `${SITE_URL}/${lang}/contact`;

  const MESSAGE_TIPS = isAr
    ? [
        'رقم طلبك، إذا سبق أن طلبت.',
        'اسم المنتج أو رابطه.',
        'الطراز الدقيق لهاتفك، إذا كان سؤالك عن التوافق.',
      ]
    : [
        'Votre numéro de commande, si vous avez déjà commandé.',
        'Le nom ou le lien du produit.',
        'Le modèle exact de votre téléphone, pour une question de compatibilité.',
      ];

  const HELP_LINKS = [
    { href: '/track-order',          fr: 'Suivre ma commande',            ar: 'تتبع طلبي' },
    { href: '/livraison',            fr: 'Livraison et frais',            ar: 'التوصيل والرسوم' },
    { href: '/conditions-generales', fr: 'Retours et conditions de vente', ar: 'الإرجاع وشروط البيع' },
    { href: '#faq',                  fr: 'Questions fréquentes',          ar: 'الأسئلة الشائعة' },
    { href: '/compatibilite',        fr: 'Coques par téléphone',          ar: 'أغطية حسب الهاتف' },
    { href: '/a-propos',             fr: 'À propos de Remo.ma',           ar: 'من نحن' },
  ];

  const contactPageSchema = {
    '@context':  'https://schema.org',
    '@type':     'ContactPage',
    '@id':       `${url}#webpage`,
    url,
    name:        TITLE[lang],
    description: DESCRIPTION[lang],
    inLanguage:  isAr ? 'ar-MA' : 'fr-MA',
    isPartOf:    { '@id': `${SITE_URL}/#website` },
    about:       { '@id': `${SITE_URL}/#organization` },
  };
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: isAr ? 'الرئيسية' : 'Accueil', url: `${SITE_URL}/${lang}` },
    { name: isAr ? 'اتصل بنا' : 'Contact', url },
  ]);

  return (
    <>
      <JsonLd id="schema-contact"    schema={contactPageSchema} />
      <JsonLd id="schema-breadcrumb" schema={breadcrumbSchema} />

      <div className="bg-white min-h-screen" dir={isAr ? 'rtl' : 'ltr'}>
        <div className="container-remo py-8 sm:py-12 max-w-[880px]">
          <Breadcrumb
            isRTL={isAr}
            className="mb-6"
            items={[
              { label: isAr ? 'الرئيسية' : 'Accueil', href: `/${lang}` },
              { label: isAr ? 'اتصل بنا' : 'Contact' },
            ]}
          />

          <h1 className="text-[28px] sm:text-[36px] font-black text-[var(--color-text-primary)] leading-tight mb-3">
            {isAr ? 'اتصل بنا' : 'Nous contacter'}
          </h1>
          <p className="text-[15px] text-[var(--color-text-secondary)] leading-relaxed mb-8 max-w-[620px]">
            {isAr
              ? 'سؤال عن منتج أو طلب أو التوصيل أو الإرجاع؟ هذه طرق التواصل مع ريمو.ما.'
              : 'Une question sur un produit, une commande, la livraison ou un retour ? Voici comment joindre Remo.ma.'}
          </p>

          <section aria-labelledby="channels-heading" className="mb-10">
            <h2 id="channels-heading" className="sr-only">
              {isAr ? 'طرق التواصل' : 'Moyens de contact'}
            </h2>
            <ContactChannels locale={lang} />
          </section>

          <section aria-labelledby="tips-heading" className="mb-10">
            <h2 id="tips-heading" className="text-[20px] font-bold text-[var(--color-text-primary)] mb-3">
              {isAr ? 'ماذا تكتب في رسالتك' : 'À indiquer dans votre message'}
            </h2>
            <ul className="list-disc ps-5 space-y-1.5 text-[14px] text-[var(--color-text-secondary)]">
              {MESSAGE_TIPS.map(tip => <li key={tip}>{tip}</li>)}
            </ul>
          </section>

          <section aria-labelledby="help-heading">
            <h2 id="help-heading" className="text-[20px] font-bold text-[var(--color-text-primary)] mb-3">
              {isAr ? 'أجوبة سريعة' : 'Réponses rapides'}
            </h2>
            <ul className="grid sm:grid-cols-2 gap-3">
              {HELP_LINKS.map(link => (
                <li key={link.href}>
                  <Link
                    href={`/${lang}${link.href}`}
                    className="block p-4 rounded-[var(--radius-lg)] bg-[var(--color-surface-card)] border border-[var(--color-surface-border)] text-[14px] font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition-colors"
                  >
                    {isAr ? link.ar : link.fr}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
