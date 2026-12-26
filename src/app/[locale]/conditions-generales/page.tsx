/**
 * /[locale]/conditions-generales — Conditions générales de vente (FR / AR).
 *
 * Linked from checkout ("En commandant, vous acceptez nos conditions
 * générales de vente"), the footer and the site map. Every number (delivery
 * fees, free delivery threshold, delays, returns, payment) comes from
 * lib/geo/facts.ts, so this page can never contradict checkout.
 * No company name / RC / ICE is published until the owner provides them.
 */

import type { Metadata } from 'next';
import Link from '@/components/ui/ShopLink';
import {
  STORE_IDENTITY,
  deliverySentence,
  shippingFeeSentence,
  shippingZoneLines,
  freeShippingSentence,
  paymentSentence,
  returnPolicySentence,
} from '@/lib/geo/facts';
import { secondItemTerms } from '@/lib/offers/second-item';
import { shareMetadata } from '@/lib/seo/share-metadata';

const UPDATED_FR = '13 décembre 2026';
const UPDATED_AR = '13 دجنبر 2026';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';
  const title = isAr ? 'شروط البيع العامة' : 'Conditions générales de vente';
  const description = isAr
    ? 'شروط البيع في ريمو.ما: الطلب، الأسعار، التوصيل ورسومه، الدفع عند الاستلام، الإرجاع والاسترداد.'
    : 'Conditions de vente de Remo.ma : commande, prix, livraison et frais, paiement à la livraison, retours et remboursement.';

  return {
    title,
    description,
    alternates: {
      canonical: `https://remo.ma/${locale}/conditions-generales`,
      languages: { fr: '/fr/conditions-generales', ar: '/ar/conditions-generales' },
    },
    ...shareMetadata({ locale, path: '/conditions-generales', title, description }),
  };
}

interface TermsSection {
  title: string;
  paragraphs?: string[];
  items?: string[];
}

function sectionsFr(email: string): TermsSection[] {
  return [
    {
      title: '1. Objet',
      paragraphs: [
        'Les présentes conditions générales de vente s’appliquent à toutes les commandes passées sur remo.ma, boutique en ligne d’accessoires high-tech (coques, chargeurs, câbles, audio, supports, gaming, PC et voiture), livrés partout au Maroc.',
        'Passer une commande sur le site vaut acceptation de ces conditions.',
      ],
    },
    {
      title: '2. Produits et prix',
      items: [
        'Chaque produit est présenté sur sa fiche avec ses photos, sa description et, quand elle compte, sa compatibilité (modèle de téléphone, prise, appareil).',
        'Les prix sont indiqués en dirhams marocains (MAD). Le prix appliqué est celui affiché au moment de la commande.',
        'Les frais de livraison s’ajoutent au prix des produits, sauf quand la livraison est gratuite (section 4). Leur montant est affiché avant la validation de la commande.',
        ...[secondItemTerms('fr')].filter((line) => line !== null),
      ],
    },
    {
      title: '3. Commande',
      items: [
        'Vous commandez sans créer de compte : vous indiquez votre nom, votre téléphone, votre ville et votre adresse de livraison.',
        'Après validation, un numéro de commande s’affiche. Avec ce numéro et votre téléphone, vous pouvez suivre l’état de votre commande sur la page « Suivi de commande ».',
        'Les offres sont valables dans la limite des stocks disponibles. Si un article n’est plus disponible, il est retiré de la commande et vous ne payez rien pour lui.',
      ],
    },
    {
      title: '4. Livraison',
      paragraphs: [
        `${deliverySentence('fr')} ${shippingFeeSentence('fr')}`,
      ],
      items: [
        ...shippingZoneLines('fr'),
        freeShippingSentence('fr'),
      ],
    },
    {
      title: '5. Paiement',
      paragraphs: [
        `${paymentSentence('fr')} Vous payez le montant total de la commande au livreur, à la réception. Aucune donnée bancaire n’est demandée sur le site.`,
      ],
    },
    {
      title: '6. Retours et remboursement',
      paragraphs: [
        returnPolicySentence('fr'),
        `Pour demander un retour, écrivez-nous à ${email} en indiquant votre numéro de commande.`,
      ],
    },
    {
      title: '7. Données personnelles',
      paragraphs: [
        'Les informations fournies lors de la commande servent à la traiter et à la livrer. Leur utilisation et vos droits sont décrits dans la politique de confidentialité.',
      ],
    },
    {
      title: '8. Contact',
      paragraphs: [
        `Pour toute question sur une commande : ${email}.`,
      ],
    },
    {
      title: '9. Droit applicable',
      paragraphs: [
        'Ces conditions sont soumises au droit marocain, notamment à la loi n° 31-08 édictant des mesures de protection du consommateur.',
      ],
    },
  ];
}

function sectionsAr(email: string): TermsSection[] {
  return [
    {
      title: '1. الموضوع',
      paragraphs: [
        'تنطبق شروط البيع العامة هذه على كل الطلبات المنجزة على موقع remo.ma، وهو متجر على الإنترنت للإكسسوارات التقنية (أغطية، شواحن، كابلات، سماعات، حوامل، ألعاب، حاسوب وسيارة)، مع التوصيل إلى جميع أنحاء المغرب.',
        'إنجاز طلب على الموقع يعني قبول هذه الشروط.',
      ],
    },
    {
      title: '2. المنتجات والأسعار',
      items: [
        'كل منتج معروض في صفحته مع صوره ووصفه، ومع ما يتوافق معه عند الحاجة (موديل الهاتف، المنفذ، الجهاز).',
        'الأسعار معروضة بالدرهم المغربي. السعر المعتمد هو السعر المعروض لحظة الطلب.',
        'تُضاف رسوم التوصيل إلى ثمن المنتجات، إلا عندما يكون التوصيل مجانياً (الفقرة 4)، ويظهر مبلغها قبل تأكيد الطلب.',
        ...[secondItemTerms('ar')].filter((line) => line !== null),
      ],
    },
    {
      title: '3. الطلب',
      items: [
        'تطلب دون إنشاء حساب: تُدخل اسمك ورقم هاتفك ومدينتك وعنوان التوصيل.',
        'بعد التأكيد يظهر رقم الطلب. بهذا الرقم ورقم هاتفك يمكنك متابعة حالة طلبك في صفحة «تتبع الطلب».',
        'العروض صالحة في حدود المخزون المتوفر. إذا لم يعد منتج ما متوفراً، يُحذف من الطلب ولا تدفع ثمنه.',
      ],
    },
    {
      title: '4. التوصيل',
      paragraphs: [
        `${deliverySentence('ar')} ${shippingFeeSentence('ar')}`,
      ],
      items: [
        ...shippingZoneLines('ar'),
        freeShippingSentence('ar'),
      ],
    },
    {
      title: '5. الدفع',
      paragraphs: [
        `${paymentSentence('ar')} تدفع المبلغ الإجمالي للطلب لعامل التوصيل عند الاستلام، ولا يطلب الموقع أي بيانات بنكية.`,
      ],
    },
    {
      title: '6. الإرجاع والاسترداد',
      paragraphs: [
        returnPolicySentence('ar'),
        `لطلب الإرجاع، راسلنا على ${email} مع ذكر رقم طلبك.`,
      ],
    },
    {
      title: '7. البيانات الشخصية',
      paragraphs: [
        'البيانات المقدَّمة عند الطلب تُستعمل لمعالجته وتوصيله. طريقة استعمالها وحقوقك مبيَّنة في سياسة الخصوصية.',
      ],
    },
    {
      title: '8. التواصل',
      paragraphs: [
        `لأي سؤال حول طلب: ${email}.`,
      ],
    },
    {
      title: '9. القانون المطبق',
      paragraphs: [
        'تخضع هذه الشروط للقانون المغربي، ولا سيما القانون رقم 31-08 القاضي بتحديد تدابير لحماية المستهلك.',
      ],
    },
  ];
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isAr = locale === 'ar';
  const email = STORE_IDENTITY.email;
  const sections = isAr ? sectionsAr(email) : sectionsFr(email);
  const title = isAr ? 'شروط البيع العامة' : 'Conditions générales de vente';

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="bg-white">
      {/* id="terms": the footer links to /conditions-generales#terms (see Footer.tsx) */}
      <div id="terms" className="border-b border-[var(--color-surface-border)] bg-gradient-to-b from-[var(--color-surface-warm)] to-[var(--color-bg)]">
        <div className="container-remo py-10 sm:py-14">
          <nav aria-label={isAr ? 'مسار التنقل' : "Fil d'Ariane"} className="text-[12.5px] text-[var(--color-text-muted)]">
            <Link href={`/${locale}`} className="hover:text-[var(--color-text-primary)]">
              {isAr ? 'الرئيسية' : 'Accueil'}
            </Link>
            <span className="mx-1.5 opacity-50">/</span>
            <span className="text-[var(--color-text-primary)]">{title}</span>
          </nav>
          <h1 className="mt-4 text-[clamp(1.75rem,4vw,2.5rem)] font-extrabold tracking-[-0.025em] text-[var(--color-text-primary)]">
            {title}
          </h1>
          <p className="mt-2 text-[14px] text-[var(--color-text-secondary)]">
            {isAr ? `آخر تحديث: ${UPDATED_AR}` : `Dernière mise à jour : ${UPDATED_FR}`}
          </p>
        </div>
      </div>

      <div className="container-remo py-10 sm:py-14">
        <div className="max-w-[760px] space-y-9">
          {sections.map(section => (
            <section key={section.title}>
              <h2 className="text-[19px] font-bold text-[var(--color-text-primary)]">{section.title}</h2>
              {section.paragraphs?.map(p => (
                <p key={p} className="mt-3 text-[15px] leading-[1.8] text-[var(--color-text-secondary)]">{p}</p>
              ))}
              {section.items && (
                <ul className="mt-3 list-disc space-y-2 ps-5 text-[15px] leading-[1.75] text-[var(--color-text-secondary)] marker:text-[var(--color-primary)]">
                  {section.items.map(item => <li key={item}>{item}</li>)}
                </ul>
              )}
            </section>
          ))}

          <p className="text-[14px] text-[var(--color-text-muted)]">
            <Link href={`/${locale}/confidentialite`} className="underline hover:text-[var(--color-text-primary)]">
              {isAr ? 'سياسة الخصوصية' : 'Politique de confidentialité'}
            </Link>
            <span className="mx-2 opacity-50">·</span>
            <Link href={`/${locale}/livraison`} className="underline hover:text-[var(--color-text-primary)]">
              {isAr ? 'التوصيل والإرجاع' : 'Livraison et retours'}
            </Link>
            <span className="mx-2 opacity-50">·</span>
            <Link href={`/${locale}/track-order`} className="underline hover:text-[var(--color-text-primary)]">
              {isAr ? 'تتبع الطلب' : 'Suivi de commande'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
