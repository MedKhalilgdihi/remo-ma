import type { Metadata } from 'next';
import { getAllExperts } from '@/lib/eeat/experts';
import {
  DELIVERY_DAYS_TYPICAL,
  SHIPPING_FEE_MIN,
  SHIPPING_FEE_MAX,
  RETURN_WINDOW_DAYS,
} from '@/lib/geo/facts';
import { ExpertCard } from '@/components/eeat';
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
      ? 'تعرف على Remo.ma: متجر إلكتروني مغربي بفريق خبراء متخصصين، معايير تحرير صارمة، وخدمة محلية موثوقة.'
      : "Découvrez Remo.ma : e-commerce marocain avec une équipe d'experts, des standards éditoriaux rigoureux et un service local de confiance.",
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
  const isAr   = locale === 'ar';
  const experts = getAllExperts();

  const aboutSchema = buildAboutPageSchema(locale);
  const orgSchema   = buildEnhancedOrganizationSchema(locale);

  // Verifiable facts only (lib/geo/facts.ts, synced with the checkout). The
  // old figures — 50 000+ orders, 4.9/5, +200 cities, a guides counter — were
  // not backed by any data.
  const t = DELIVERY_DAYS_TYPICAL;
  const STATS = [
    {
      valueFr: `${t.min}–${t.max} j`,
      valueAr: `${t.min}–${t.max} أيام`,
      labelFr: 'Délai de livraison habituel',
      labelAr: 'مدة التوصيل المعتادة',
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
              <h1 className="text-[32px] sm:text-[44px] font-black mb-4 leading-tight about-intro">
                {isAr
                  ? 'متجرك المغربي الموثوق للتكنولوجيا'
                  : 'Votre référence marocaine en tech'}
              </h1>
              <p className="text-[16px] opacity-90 leading-relaxed mb-6">
                {isAr
                  ? 'Remo.ma هو أكثر من مجرد متجر إلكتروني. نحن فريق خبراء مغاربة شغوفين بالتكنولوجيا، نختار ونختبر ونوصي بأفضل المنتجات في السوق المغربي.'
                  : "Remo.ma est plus qu'un simple e-commerce. Nous sommes une équipe d'experts marocains passionnés par la tech, qui sélectionnent, testent et recommandent les meilleurs produits du marché marocain."}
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

          {/* ── Mission & Values ─────────────────────────────────────────── */}
          <section>
            <h2 className="text-[24px] font-bold text-[var(--color-text-primary)] mb-6">
              {isAr ? 'مهمتنا' : 'Notre mission'}
            </h2>
            <div className="grid sm:grid-cols-3 gap-5">
              {[
                {
                  icon:    '🎯',
                  titleFr: 'Expertise locale',
                  titleAr: 'خبرة محلية',
                  descFr:  'Nos experts connaissent le marché marocain : réseau, prix MAD, SAV local, compatibilité. Pas de copier-coller de sites étrangers.',
                  descAr:  'خبراؤنا يعرفون السوق المغربي: الشبكة، الأسعار بالدرهم، خدمة ما بعد البيع المحلية، التوافق. لا نسخ من مواقع أجنبية.',
                },
                {
                  icon:    '🔬',
                  titleFr: 'Tests réels',
                  titleAr: 'اختبارات حقيقية',
                  descFr:  'Chaque produit recommandé a été utilisé par notre équipe dans des conditions marocaines : chaleur, réseau, applications locales.',
                  descAr:  'كل منتج موصى به جرّبه فريقنا في ظروف مغربية: الحرارة والشبكة والتطبيقات المحلية.',
                },
                {
                  icon:    '🤝',
                  titleFr: 'Indépendance éditoriale',
                  titleAr: 'استقلالية تحريرية',
                  descFr:  'Nos avis ne sont jamais influencés par les fabricants. Nous achetons nos produits de test. Nos recommandations reflètent notre expérience réelle.',
                  descAr:  'آراؤنا لا تتأثر أبداً بالشركات المصنعة. نشتري منتجات الاختبار بأنفسنا. توصياتنا تعكس تجربتنا الحقيقية.',
                },
              ].map(v => (
                <div
                  key={v.titleFr}
                  className="p-5 rounded-[var(--radius-xl)] bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]"
                >
                  <span className="text-[28px] block mb-3">{v.icon}</span>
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

          {/* ── Editorial team ───────────────────────────────────────────── */}
          <section id="equipe" aria-labelledby="team-heading">
            <h2
              id="team-heading"
              className="text-[24px] font-bold text-[var(--color-text-primary)] mb-2"
            >
              {isAr ? 'فريق الخبراء' : 'Notre équipe d\'experts'}
            </h2>
            <p className="text-[14px] text-[var(--color-text-secondary)] mb-6">
              {isAr
                ? 'خبراء مغاربة متخصصون، يختبرون ويكتبون بشكل مستقل.'
                : 'Experts marocains spécialisés, qui testent et écrivent en toute indépendance.'}
            </p>
            <div className="space-y-4">
              {experts.map(expert => (
                <ExpertCard key={expert.id} expert={expert} locale={locale} variant="full" />
              ))}
            </div>
          </section>

          {/* ── Editorial standards ──────────────────────────────────────── */}
          <section id="editorial" aria-labelledby="editorial-heading">
            <h2
              id="editorial-heading"
              className="text-[24px] font-bold text-[var(--color-text-primary)] mb-6"
            >
              {isAr ? 'معايير التحرير' : 'Charte éditoriale'}
            </h2>
            <div className="space-y-4">
              {[
                {
                  q: { fr: 'Comment choisissez-vous les produits à recommander ?', ar: 'كيف تختارون المنتجات للتوصية بها؟' },
                  a: {
                    fr: "Chaque produit recommandé sur Remo.ma a été évalué selon 6 critères : performances réelles, autonomie, compatibilité réseau marocain, rapport qualité-prix en MAD, disponibilité du SAV local, et durabilité. Nous n'acceptons aucun partenariat commercial influençant nos recommandations.",
                    ar: 'كل منتج موصى به على Remo.ma تم تقييمه وفق 6 معايير: الأداء الفعلي، البطارية، توافق الشبكة المغربية، القيمة مقابل السعر بالدرهم، توفر خدمة ما بعد البيع المحلية، والمتانة. لا نقبل أي شراكات تجارية تؤثر على توصياتنا.',
                  },
                },
                {
                  q: { fr: 'Vos avis sont-ils payants ou sponsorisés ?', ar: 'هل آراؤكم مدفوعة أو مموّلة؟' },
                  a: {
                    fr: 'Non. Remo.ma génère ses revenus uniquement par la vente directe des produits sur le site, pas par des commissions d\'affiliation ni par des contenus sponsorisés.',
                    ar: 'لا. تحقق Remo.ma إيراداتها فقط من البيع المباشر للمنتجات على الموقع، وليس من عمولات التسويق بالعمولة أو المحتوى المموَّل.',
                  },
                },
                {
                  q: { fr: 'Comment garantissez-vous l\'authenticité des produits ?', ar: 'كيف تضمنون أصالة المنتجات؟' },
                  a: {
                    fr: 'Tous nos produits proviennent de distributeurs officiels ou importateurs agréés. Chaque produit vendu sur Remo.ma bénéficie de la garantie constructeur officielle. Nous ne vendons pas de produits d\'importation parallèle ou de contrefaçons.',
                    ar: 'جميع منتجاتنا تأتي من موزعين رسميين أو مستوردين معتمدين. كل منتج يُباع على Remo.ma يستفيد من ضمان الشركة المصنعة الرسمي. لا نبيع منتجات الاستيراد الموازي أو المقلدة.',
                  },
                },
              ].map((item, i) => (
                <details
                  key={i}
                  className="rounded-[var(--radius-lg)] bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]"
                  open={i === 0}
                >
                  <summary className="flex items-center justify-between gap-3 px-5 py-4 cursor-pointer list-none">
                    <span className="text-[14px] font-bold text-[var(--color-text-primary)]">
                      {isAr ? item.q.ar : item.q.fr}
                    </span>
                    <span className="text-[18px] text-[var(--color-text-subtle)] flex-none">+</span>
                  </summary>
                  <div className="px-5 pb-4">
                    <p className="text-[13px] text-[var(--color-text-secondary)] leading-relaxed">
                      {isAr ? item.a.ar : item.a.fr}
                    </p>
                  </div>
                </details>
              ))}
            </div>
          </section>

          {/* ── Trust & payment ──────────────────────────────────────────── */}
          <section aria-labelledby="trust-heading">
            <h2
              id="trust-heading"
              className="text-[24px] font-bold text-[var(--color-text-primary)] mb-6"
            >
              {isAr ? 'الثقة والشفافية' : 'Confiance & transparence'}
            </h2>
            <div className="grid sm:grid-cols-2 gap-6">
              <PaymentReassurance locale={locale} />
              <div className="space-y-4">
                <CODExplainer locale={locale} />
                <WarrantyCard locale={locale} />
              </div>
            </div>
          </section>

          {/* ── Contact ──────────────────────────────────────────────────── */}
          <section>
            <h2 className="text-[24px] font-bold text-[var(--color-text-primary)] mb-4">
              {isAr ? 'تواصل معنا' : 'Nous contacter'}
            </h2>
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                {
                  icon:    '💬',
                  titleFr: 'WhatsApp',
                  titleAr: 'واتساب',
                  valueFr: 'Réponse en moins de 2h',
                  valueAr: 'رد في أقل من ساعتين',
                  link:    'https://wa.me/212600000000',
                },
                {
                  icon:    '📧',
                  titleFr: 'Email',
                  titleAr: 'البريد الإلكتروني',
                  valueFr: 'contact@remo.ma',
                  valueAr: 'contact@remo.ma',
                  link:    'mailto:contact@remo.ma',
                },
                {
                  icon:    '📍',
                  titleFr: 'Adresse',
                  titleAr: 'العنوان',
                  valueFr: 'Casablanca, Maroc',
                  valueAr: 'الدار البيضاء، المغرب',
                  link:    null,
                },
              ].map(c => (
                <div
                  key={c.titleFr}
                  className="flex items-start gap-3 p-4 rounded-[var(--radius-lg)] bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]"
                >
                  <span className="text-[22px]">{c.icon}</span>
                  <div>
                    <p className="text-[12px] font-bold text-[var(--color-text-subtle)] mb-0.5">
                      {isAr ? c.titleAr : c.titleFr}
                    </p>
                    {c.link ? (
                      <a
                        href={c.link}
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
