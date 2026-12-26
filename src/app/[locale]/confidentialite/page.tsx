/**
 * /[locale]/confidentialite — Privacy policy (FR / AR).
 *
 * Required by the Moroccan law n° 09-08 on personal data. Google AdSense was
 * removed on 2026-12-13, so the advertising paragraphs were removed too
 * (add them back if ads return). Contact e-mail comes from
 * lib/geo/facts.ts (STORE_IDENTITY).
 */

import type { Metadata } from 'next';
import Link from '@/components/ui/ShopLink';
import { STORE_IDENTITY } from '@/lib/geo/facts';
import { shareMetadata } from '@/lib/seo/share-metadata';

const UPDATED_FR = '22 décembre 2026';
const UPDATED_AR = '22 دجنبر 2026';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';
  const title = isAr ? 'سياسة الخصوصية' : 'Politique de confidentialité';
  const description = isAr
    ? 'كيف يجمع ريمو.ما بياناتك الشخصية ويستعملها ويحميها، وملفات تعريف الارتباط، وحقوقك.'
    : 'Comment Remo.ma collecte, utilise et protège vos données personnelles, les cookies, et vos droits.';

  return {
    title,
    description,
    alternates: {
      canonical: `https://remo.ma/${locale}/confidentialite`,
      languages: { fr: '/fr/confidentialite', ar: '/ar/confidentialite' },
    },
    ...shareMetadata({ locale, path: '/confidentialite', title, description }),
  };
}

interface PolicySection {
  title: string;
  paragraphs?: string[];
  items?: string[];
}

function sectionsFr(email: string): PolicySection[] {
  return [
    {
      title: '1. Qui sommes-nous ?',
      paragraphs: [
        `Remo.ma (https://remo.ma) est une boutique en ligne marocaine de coques, pochettes et accessoires pour smartphone. Pour toute question sur vos données : ${email}.`,
        "Cette politique s'applique au site remo.ma. Elle est établie conformément à la loi n° 09-08 relative à la protection des personnes physiques à l'égard du traitement des données à caractère personnel.",
      ],
    },
    {
      title: '2. Les données que nous collectons',
      items: [
        'Quand vous commandez : nom, numéro de téléphone, adresse et ville de livraison, e-mail si vous le donnez, articles commandés et montant.',
        'Quand vous donnez un avis : votre note, votre texte, vos photos et le nom que vous choisissez d’afficher. Ils sont publiés sur la page du produit. Votre numéro de commande et votre téléphone servent seulement à vérifier l’achat et ne sont jamais affichés.',
        'Quand vous naviguez : données techniques (adresse IP, type d’appareil et de navigateur, pages consultées) et cookies (voir la section 5).',
        'Le paiement se fait en espèces à la livraison : nous ne demandons aucune donnée bancaire.',
      ],
    },
    {
      title: '3. Pourquoi nous les utilisons',
      items: [
        'Traiter et livrer votre commande, et vous contacter à son sujet (confirmation, livraison).',
        'Répondre à vos questions et traiter les retours.',
        'Améliorer le site et mesurer sa fréquentation.',
        'Nous ne vendons pas vos données personnelles.',
      ],
    },
    {
      title: '4. Avec qui nous les partageons',
      items: [
        'La société de livraison : nom, téléphone et adresse, uniquement pour livrer votre colis.',
        'Nos prestataires techniques : hébergement du site et logiciel de boutique, qui traitent les données pour notre compte.',
        'Google : mesure d’audience (section 5).',
        'Les autorités, lorsque la loi l’exige.',
      ],
    },
    {
      title: '5. Cookies et mesure d’audience',
      items: [
        'Cookies nécessaires : votre panier et votre langue sont enregistrés dans votre navigateur pour que le site fonctionne.',
        'Mesure d’audience : nous utilisons Google Analytics, chargé par Google Tag Manager, pour comprendre comment le site est utilisé (pages vues, type d’appareil, produits vus ou ajoutés au panier, étapes de la commande et son montant). Votre nom, votre téléphone et votre adresse ne sont jamais transmis à Google Analytics. Google dépose pour cela des cookies de mesure. Vous pouvez refuser cette mesure avec le module de désactivation de Google Analytics (tools.google.com/dlpage/gaoptout).',
        'Publicité : le site n’affiche pas de publicité.',
        'Vous pouvez aussi bloquer ou supprimer les cookies dans les réglages de votre navigateur.',
      ],
    },
    {
      title: '6. Combien de temps nous les gardons',
      paragraphs: [
        'Les données d’une commande sont conservées le temps nécessaire à son traitement, au service après-vente et à nos obligations légales et comptables, puis supprimées ou rendues anonymes.',
      ],
    },
    {
      title: '7. Sécurité',
      paragraphs: [
        'Le site utilise une connexion chiffrée (HTTPS). L’accès aux données de commande est limité aux personnes qui en ont besoin pour traiter votre commande.',
      ],
    },
    {
      title: '8. Vos droits',
      paragraphs: [
        `Vous pouvez demander l’accès à vos données, leur rectification ou leur suppression, et vous opposer à leur traitement, en écrivant à ${email}. Vous pouvez aussi saisir la CNDP (Commission nationale de contrôle de la protection des données à caractère personnel, www.cndp.ma).`,
      ],
    },
    {
      title: '9. Modifications',
      paragraphs: [
        `Nous pouvons mettre à jour cette politique. La date de dernière mise à jour figure en haut de la page.`,
      ],
    },
  ];
}

function sectionsAr(email: string): PolicySection[] {
  return [
    {
      title: '1. من نحن؟',
      paragraphs: [
        `ريمو.ما (https://remo.ma) متجر مغربي على الإنترنت لأغطية وحافظات وإكسسوارات الهواتف الذكية. لأي سؤال حول بياناتك: ${email}.`,
        'تنطبق هذه السياسة على موقع remo.ma، وهي معدّة طبقاً للقانون رقم 09-08 المتعلق بحماية الأشخاص الذاتيين تجاه معالجة المعطيات ذات الطابع الشخصي.',
      ],
    },
    {
      title: '2. البيانات التي نجمعها',
      items: [
        'عند الطلب: الاسم، رقم الهاتف، عنوان ومدينة التوصيل، البريد الإلكتروني إن أدخلته، المنتجات المطلوبة والمبلغ.',
        'عند إعطاء رأيك: تقييمك ونصك وصورك والاسم الذي تختار إظهاره. تُنشر في صفحة المنتج. رقم الطلب ورقم الهاتف يُستعملان فقط للتحقق من الشراء، ولا يظهران أبداً.',
        'عند التصفح: بيانات تقنية (عنوان IP، نوع الجهاز والمتصفح، الصفحات التي زرتها) وملفات تعريف الارتباط (انظر الفقرة 5).',
        'الدفع يتم نقداً عند الاستلام، لذلك لا نطلب أي بيانات بنكية.',
      ],
    },
    {
      title: '3. لماذا نستعملها',
      items: [
        'معالجة طلبك وتوصيله، والتواصل معك بشأنه (التأكيد، التوصيل).',
        'الإجابة عن أسئلتك ومعالجة الإرجاع.',
        'تحسين الموقع وقياس عدد زواره.',
        'لا نبيع بياناتك الشخصية.',
      ],
    },
    {
      title: '4. مع من نشاركها',
      items: [
        'شركة التوصيل: الاسم والهاتف والعنوان، فقط لإيصال طردك.',
        'مزوّدونا التقنيون: استضافة الموقع وبرنامج المتجر، ويعالجون البيانات لحسابنا.',
        'Google: قياس الزيارات (الفقرة 5).',
        'السلطات، عندما يفرض القانون ذلك.',
      ],
    },
    {
      title: '5. ملفات تعريف الارتباط وقياس الزيارات',
      items: [
        'ملفات ضرورية: سلتك ولغتك تُحفظان في متصفحك ليعمل الموقع.',
        'قياس الزيارات: نستعمل Google Analytics، الذي يُحمَّل عبر Google Tag Manager، لفهم طريقة استعمال الموقع (الصفحات المعروضة، ونوع الجهاز، والمنتجات المعروضة أو المضافة إلى السلة، ومراحل الطلب ومبلغه). لا يُرسل اسمك ولا رقم هاتفك ولا عنوانك إلى Google Analytics أبدا. ولهذا تضع Google ملفات تعريف ارتباط للقياس. يمكنك رفض هذا القياس بأداة إيقاف Google Analytics (tools.google.com/dlpage/gaoptout).',
        'الإعلانات: لا يعرض الموقع أي إعلانات.',
        'يمكنك أيضاً منع ملفات تعريف الارتباط أو حذفها من إعدادات متصفحك.',
      ],
    },
    {
      title: '6. مدة الاحتفاظ بها',
      paragraphs: [
        'نحتفظ ببيانات الطلب المدة اللازمة لمعالجته ولخدمة ما بعد البيع ولالتزاماتنا القانونية والمحاسبية، ثم تُحذف أو تُجعل مجهولة الهوية.',
      ],
    },
    {
      title: '7. الأمان',
      paragraphs: [
        'يستعمل الموقع اتصالاً مشفّراً (HTTPS)، والوصول إلى بيانات الطلبات مقتصر على من يحتاجها لمعالجة طلبك.',
      ],
    },
    {
      title: '8. حقوقك',
      paragraphs: [
        `يمكنك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها، والاعتراض على معالجتها، بالكتابة إلى ${email}. ويمكنك أيضاً اللجوء إلى اللجنة الوطنية لمراقبة حماية المعطيات ذات الطابع الشخصي (www.cndp.ma).`,
      ],
    },
    {
      title: '9. التعديلات',
      paragraphs: [
        'قد نحدّث هذه السياسة، وتاريخ آخر تحديث مذكور أعلى الصفحة.',
      ],
    },
  ];
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isAr = locale === 'ar';
  const email = STORE_IDENTITY.email;
  const sections = isAr ? sectionsAr(email) : sectionsFr(email);

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="bg-white">
      <div className="border-b border-[var(--color-surface-border)] bg-gradient-to-b from-[var(--color-surface-warm)] to-[var(--color-bg)]">
        <div className="container-remo py-10 sm:py-14">
          <nav aria-label={isAr ? 'مسار التنقل' : "Fil d'Ariane"} className="text-[12.5px] text-[var(--color-text-muted)]">
            <Link href={`/${locale}`} className="hover:text-[var(--color-text-primary)]">
              {isAr ? 'الرئيسية' : 'Accueil'}
            </Link>
            <span className="mx-1.5 opacity-50">/</span>
            <span className="text-[var(--color-text-primary)]">
              {isAr ? 'سياسة الخصوصية' : 'Politique de confidentialité'}
            </span>
          </nav>
          <h1 className="mt-4 text-[clamp(1.75rem,4vw,2.5rem)] font-extrabold tracking-[-0.025em] text-[var(--color-text-primary)]">
            {isAr ? 'سياسة الخصوصية' : 'Politique de confidentialité'}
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
        </div>
      </div>
    </div>
  );
}
