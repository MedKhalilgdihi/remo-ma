/**
 * /[locale]/a-propos — About Remo.ma
 *
 * Built from the owner's own text in WordPress ("Qui sommes-nous", "Politique
 * de retour") and the store settings in lib/geo/facts.ts.
 *
 * Removed Dec 2026 (written by an earlier code generator, never by the owner):
 * an "expert team", "tests réels", an editorial charter, "distributeurs
 * officiels / garantie constructeur", "réponse en moins de 2h" and a
 * Casablanca address. The owner's superlatives ("N°1 au Maroc", "Top 10 des
 * sites les plus visités") are left out because nothing can back them, and the
 * old categories of that text (plants, perfumes, watches) are no longer sold.
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import {
  DELIVERY_DAYS_TYPICAL,
  SHIPPING_FEE_MIN,
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE_MAX,
  RETURN_WINDOW_DAYS,
  STORE_IDENTITY,
  daysFr,
  daysAr,
  withinDaysAr,
  getPublicWhatsAppNumber,
} from '@/lib/geo/facts';
import { PaymentReassurance, CODExplainer, WarrantyCard } from '@/components/trust';
import JsonLd from '@/components/seo/JsonLd';
import {
  buildAboutPageSchema,
  buildEnhancedOrganizationSchema,
} from '@/lib/seo/eeat-schemas';
import { SITE_URL } from '@/lib/seo/schemas';

export const revalidate = 86400;

export async function generateStaticParams() {
  return [{ locale: 'fr' }, { locale: 'ar' }];
}

// ── Metadata ──────────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';

  return {
    title: isAr ? 'من نحن — Remo.ma' : 'À propos — Remo.ma',
    description: isAr
      ? `ريمو.ما متجر مغربي على الإنترنت لأغطية وإكسسوارات الهواتف والأجهزة اللوحية. توصيل إلى جميع أنحاء المغرب، دفع عند الاستلام، وإرجاع مجاني ${withinDaysAr(RETURN_WINDOW_DAYS)}.`
      : `Remo.ma, boutique en ligne marocaine de coques et accessoires pour téléphones et tablettes. Livraison partout au Maroc, paiement à la livraison, retour gratuit sous ${daysFr(RETURN_WINDOW_DAYS)}.`,
    alternates: {
      canonical: `https://remo.ma/${locale}/a-propos`,
      languages: { fr: '/fr/a-propos', ar: '/ar/a-propos' },
    },
    openGraph: {
      title: isAr ? 'من نحن — Remo.ma' : 'À propos — Remo.ma',
      url:   `${SITE_URL}/${locale}/a-propos`,
      type:  'website',
    },
  };
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isAr = locale === 'ar';

  const aboutSchema = buildAboutPageSchema(locale);
  const orgSchema   = buildEnhancedOrganizationSchema(locale);

  // Verifiable facts only (lib/geo/facts.ts, synced with the checkout).
  const t = DELIVERY_DAYS_TYPICAL;
  const STATS = [
    {
      valueFr: `${t.min}–${t.max} j`,
      valueAr: `${t.min}–${t.max} أيام`,
      labelFr: 'Délai de livraison moyen',
      labelAr: 'متوسط مدة التوصيل',
    },
    {
      valueFr: `${SHIPPING_FEE_MIN}–${SHIPPING_FEE_MAX} DH`,
      valueAr: `${SHIPPING_FEE_MIN}–${SHIPPING_FEE_MAX} درهم`,
      labelFr: 'Frais de livraison selon la ville',
      labelAr: 'رسوم التوصيل حسب المدينة',
    },
    {
      valueFr: `${RETURN_WINDOW_DAYS} j`,
      valueAr: `${RETURN_WINDOW_DAYS} أيام`,
      labelFr: 'Pour un retour gratuit',
      labelAr: 'للإرجاع المجاني',
    },
    {
      valueFr: 'FR · AR',
      valueAr: 'FR · AR',
      labelFr: 'Site en français et en arabe',
      labelAr: 'موقع بالفرنسية والعربية',
    },
  ];

  // What the shop sells today (WooCommerce categories that hold products).
  const CATALOG = [
    {
      href:    `/${locale}/category/protection`,
      titleFr: 'Coques et protections',
      titleAr: 'الأغطية والحماية',
      descFr:  'Pour les téléphones et tablettes de nombreuses marques : Samsung, Xiaomi, iPhone, Honor, Oppo, Motorola…',
      descAr:  'للهواتف والأجهزة اللوحية من علامات كثيرة: سامسونج، شاومي، آيفون، هونر، أوبو، موتورولا…',
    },
    {
      href:    `/${locale}/category/charge-connectivite`,
      titleFr: 'Charge et connectivité',
      titleAr: 'الشحن والاتصال',
      descFr:  'Quelques chargeurs et câbles.',
      descAr:  'بعض الشواحن والكابلات.',
    },
    {
      href:    `/${locale}/category/gaming`,
      titleFr: 'Gaming',
      titleAr: 'الألعاب',
      descFr:  'Une petite sélection de produits pour le jeu.',
      descAr:  'تشكيلة صغيرة من منتجات الألعاب.',
    },
    {
      href:    `/${locale}/category/pc-bureau`,
      titleFr: 'PC et bureau',
      titleAr: 'الحاسوب والمكتب',
      descFr:  'Quelques accessoires pour l\'ordinateur et le bureau.',
      descAr:  'بعض الإكسسوارات للحاسوب والمكتب.',
    },
  ];

  // The owner's services, in the owner's words ("Qui sommes-nous").
  const SERVICES = [
    {
      icon:    '🚚',
      titleFr: 'Livraison partout au Maroc',
      titleAr: 'التوصيل إلى جميع أنحاء المغرب',
      descFr:  `En ${t.min} à ${t.max} jours en moyenne, avec des frais de ${SHIPPING_FEE_MIN} à ${SHIPPING_FEE_MAX} DH selon la ville, offerts dès ${FREE_SHIPPING_THRESHOLD} DH.`,
      descAr:  `خلال ${t.min} إلى ${t.max} أيام في المتوسط، برسوم من ${SHIPPING_FEE_MIN} إلى ${SHIPPING_FEE_MAX} درهماً حسب المدينة، ومجاناً من ${FREE_SHIPPING_THRESHOLD} درهم.`,
    },
    {
      icon:    '💵',
      titleFr: 'Paiement à la livraison',
      titleAr: 'الدفع عند الاستلام',
      descFr:  'Pour plus de sécurité, vous payez en espèces au moment de la livraison.',
      descAr:  'لمزيد من الأمان، تدفع نقداً لحظة استلام طلبك.',
    },
    {
      icon:    '↩️',
      titleFr: `Retour gratuit sous ${daysFr(RETURN_WINDOW_DAYS)}`,
      titleAr: `إرجاع مجاني ${withinDaysAr(RETURN_WINDOW_DAYS)}`,
      descFr:  `En cas d'anomalie, vous disposez de ${daysFr(RETURN_WINDOW_DAYS)} calendaires à compter de la réception pour retourner votre produit.`,
      descAr:  `في حال وجود أي خلل، لديك ${daysAr(RETURN_WINDOW_DAYS)} من تاريخ الاستلام لإرجاع المنتج.`,
    },
  ];

  const whatsapp = getPublicWhatsAppNumber();
  const CONTACTS = [
    ...(whatsapp
      ? [{
          icon:    '💬',
          titleFr: 'WhatsApp',
          titleAr: 'واتساب',
          valueFr: `+${whatsapp}`,
          valueAr: `+${whatsapp}`,
          link:    `https://wa.me/${whatsapp}`,
        }]
      : []),
    {
      icon:    '📧',
      titleFr: 'Email',
      titleAr: 'البريد الإلكتروني',
      valueFr: STORE_IDENTITY.email,
      valueAr: STORE_IDENTITY.email,
      link:    `mailto:${STORE_IDENTITY.email}`,
    },
    {
      icon:    '📍',
      titleFr: 'Ville',
      titleAr: 'المدينة',
      valueFr: 'Rabat, Maroc',
      valueAr: 'الرباط، المغرب',
      link:    null,
    },
  ];

  return (
    <>
      <JsonLd id="schema-about" schema={aboutSchema} />
      <JsonLd id="schema-org"   schema={orgSchema} />

      <div className="bg-white min-h-screen" dir={isAr ? 'rtl' : 'ltr'}>

        {/* ── Hero ──────────────────────────────────────────────────────── */}
        <section className="bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)] text-white py-16 px-4">
          <div className="container-remo">
            <div className="max-w-[640px]">
              <span className="inline-block text-[12px] font-bold uppercase tracking-widest opacity-75 mb-3">
                {isAr ? 'من نحن' : 'À propos de nous'}
              </span>
              <h1 className="text-[32px] sm:text-[44px] font-black mb-4 leading-tight">
                {isAr
                  ? 'ريمو المغرب، متجرك لإكسسوارات الهاتف'
                  : 'Remo Maroc, votre boutique d\'accessoires'}
              </h1>
              <p className="about-intro text-[16px] opacity-90 leading-relaxed mb-6">
                {isAr
                  ? `نحن ريمو المغرب. على موقعنا، السهل الاستخدام والمتاح للجميع، تجد إكسسوارات إلكترونية بأسعار تنافسية، وأغلبها أغطية وحماية للهواتف والأجهزة اللوحية. نوصل طلباتك إلى جميع أنحاء المغرب، ولمزيد من الأمان تدفع عند الاستلام. وفي حال وجود أي خلل، لديك ${daysAr(RETURN_WINDOW_DAYS)} من تاريخ الاستلام لإرجاع المنتج.`
                  : `Nous sommes Remo Maroc. Sur notre site, accessible à tous et facile à utiliser, vous trouvez des accessoires électroniques à des prix compétitifs, surtout des coques et protections pour téléphones et tablettes. Vos commandes sont livrées partout au Maroc et, pour plus de sécurité, vous payez au moment de la livraison. En cas d'anomalie, vous disposez de ${daysFr(RETURN_WINDOW_DAYS)} calendaires à compter de la réception pour retourner votre produit.`}
              </p>

              {/* Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {STATS.map(stat => (
                  <div key={stat.labelFr} className="text-center">
                    <p className="text-[24px] font-black">{isAr ? stat.valueAr : stat.valueFr}</p>
                    <p className="text-[11px] opacity-80">
                      {isAr ? stat.labelAr : stat.labelFr}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="container-remo py-12 space-y-16">

          {/* ── Services ─────────────────────────────────────────────────── */}
          <section aria-labelledby="services-heading">
            <h2
              id="services-heading"
              className="text-[24px] font-bold text-[var(--color-text-primary)] mb-6"
            >
              {isAr ? 'خدماتنا' : 'Nos services'}
            </h2>
            <div className="grid sm:grid-cols-3 gap-5">
              {SERVICES.map(v => (
                <div
                  key={v.titleFr}
                  className="p-5 rounded-[var(--radius-xl)] bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]"
                >
                  <span className="text-[28px] block mb-3" aria-hidden="true">{v.icon}</span>
                  <h3 className="text-[15px] font-bold text-[var(--color-text-primary)] mb-2">
                    {isAr ? v.titleAr : v.titleFr}
                  </h3>
                  <p className="text-[13px] text-[var(--color-text-secondary)] leading-relaxed">
                    {isAr ? v.descAr : v.descFr}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* ── Catalogue ────────────────────────────────────────────────── */}
          <section aria-labelledby="catalog-heading">
            <h2
              id="catalog-heading"
              className="text-[24px] font-bold text-[var(--color-text-primary)] mb-6"
            >
              {isAr ? 'ماذا نبيع' : 'Ce que nous vendons'}
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {CATALOG.map(c => (
                <Link
                  key={c.href}
                  href={c.href}
                  className="group p-5 rounded-[var(--radius-xl)] bg-[var(--color-surface-card)] border border-[var(--color-surface-border)] hover:border-[var(--color-primary)] transition-colors"
                >
                  <h3 className="text-[15px] font-bold text-[var(--color-text-primary)] group-hover:text-[var(--color-primary)] mb-2">
                    {isAr ? c.titleAr : c.titleFr}
                  </h3>
                  <p className="text-[13px] text-[var(--color-text-secondary)] leading-relaxed">
                    {isAr ? c.descAr : c.descFr}
                  </p>
                </Link>
              ))}
            </div>
          </section>

          {/* ── Trust & payment ──────────────────────────────────────────── */}
          <section aria-labelledby="trust-heading">
            <h2
              id="trust-heading"
              className="text-[24px] font-bold text-[var(--color-text-primary)] mb-6"
            >
              {isAr ? 'الدفع والإرجاع' : 'Paiement et retours'}
            </h2>
            <div className="grid sm:grid-cols-2 gap-6">
              <PaymentReassurance locale={locale} />
              <div className="space-y-4">
                <CODExplainer locale={locale} />
                <WarrantyCard locale={locale} />
              </div>
            </div>
          </section>

          {/* ── Contact ── target of the footer link "Nous contacter" (#contact) */}
          <section id="contact" aria-labelledby="contact-heading" className="scroll-mt-24">
            <h2 id="contact-heading" className="text-[24px] font-bold text-[var(--color-text-primary)] mb-4">
              {isAr ? 'تواصل معنا' : 'Nous contacter'}
            </h2>
            <div className="grid sm:grid-cols-3 gap-4">
              {CONTACTS.map(c => (
                <div
                  key={c.titleFr}
                  className="flex items-start gap-3 p-4 rounded-[var(--radius-lg)] bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]"
                >
                  <span className="text-[22px]" aria-hidden="true">{c.icon}</span>
                  <div>
                    <p className="text-[12px] font-bold text-[var(--color-text-subtle)] mb-0.5">
                      {isAr ? c.titleAr : c.titleFr}
                    </p>
                    {c.link ? (
                      <a
                        href={c.link}
                        dir="ltr"
                        className="text-[13px] font-semibold text-[var(--color-primary)] hover:underline"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {isAr ? c.valueAr : c.valueFr}
                      </a>
                    ) : (
                      <p className="text-[13px] font-semibold text-[var(--color-text-primary)]">
                        {isAr ? c.valueAr : c.valueFr}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

        </div>
      </div>
    </>
  );
}
