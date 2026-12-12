/**
 * lib/eeat/comparisons.ts
 * Head-to-head product comparison data — bilingual FR + AR.
 * Each comparison is an expert-written article with scored criteria.
 */

import type { ProductComparison } from './types';

export const COMPARISONS: ProductComparison[] = [
  // ── Samsung Galaxy S25 vs iPhone 16 ───────────────────────────────────────
  {
    slug:        'samsung-galaxy-s25-vs-iphone-16',
    authorId:    'youssef-benchekroun',
    publishedAt: '2025-02-15',
    updatedAt:   '2025-05-01',
    category:    'smartphones',
    image:       '/images/comparisons/s25-vs-iphone16.webp',
    title: {
      fr: 'Samsung Galaxy S25 vs iPhone 16 — Lequel choisir au Maroc ?',
      ar: 'سامسونج Galaxy S25 مقابل آيفون 16 — أيهما تختار في المغرب؟',
    },
    subtitle: {
      fr: 'Comparatif complet : photo, autonomie, prix MAD, compatibilité réseau',
      ar: 'مقارنة شاملة: الصورة، البطارية، السعر بالدرهم، توافق الشبكة',
    },
    intro: {
      fr: 'Les deux flagships les plus populaires au Maroc en 2025 s\'affrontent. Notre expert Youssef Benchekroun les a testés pendant 3 semaines en conditions réelles : Casablanca, Marrakech, connexion Maroc Telecom et Orange, chaleur estivale incluse.',
      ar: 'يتنافس أكثر هاتفَي الفئة الراقية شعبيةً في المغرب خلال 2025. اختبرهما خبيرنا يوسف بنشقرون لمدة 3 أسابيع في ظروف حقيقية: الدار البيضاء ومراكش، اتصال اتصالات المغرب وأورنج، وحرارة الصيف.',
    },
    verdict: {
      fr: '**Samsung Galaxy S25** gagne sur l\'autonomie, la personnalisation Android et la compatibilité réseau marocain. **iPhone 16** s\'impose sur la qualité vidéo, l\'écosystème et la valeur de revente. Pour la majorité des Marocains, le Galaxy S25 offre un meilleur rapport qualité-prix. Si vous êtes déjà dans l\'écosystème Apple, l\'iPhone 16 est le choix naturel.',
      ar: 'يفوز **سامسونج Galaxy S25** في البطارية وتخصيص أندرويد وتوافق شبكة المغرب. يتفوق **آيفون 16** في جودة الفيديو والنظام البيئي وقيمة إعادة البيع. لغالبية المغاربة، يقدم Galaxy S25 قيمة أفضل مقابل السعر. إذا كنتم بالفعل في النظام البيئي لآبل، فآيفون 16 هو الاختيار الطبيعي.',
    },
    products: [
      {
        productSlug:  'samsung-galaxy-s25',
        nameFr:       'Samsung Galaxy S25',
        nameAr:       'سامسونج Galaxy S25',
        priceMad:     6999,
        image:        '/images/products/samsung-galaxy-s25.webp',
        specs: {
          Processeur:  'Snapdragon 8 Elite',
          RAM:         '12 Go',
          Stockage:    '256 Go',
          Écran:       '6.2" AMOLED 120Hz',
          Batterie:    '4000 mAh',
          Photo:       '50MP + 12MP + 10MP',
          OS:          'Android 15 / One UI 7',
          Garantie:    '12 mois',
        },
        prosFr: ['Autonomie excellente', 'Android personnalisable', 'Charge rapide 25W', 'SAV Samsung Maroc'],
        prosAr: ['بطارية ممتازة', 'أندرويد قابل للتخصيص', 'شحن سريع 25W', 'خدمة ما بعد البيع سامسونج المغرب'],
        consFr: ['Design conservateur', 'Pas d\'USB-C haute vitesse'],
        consAr: ['تصميم محافظ', 'لا USB-C سريع'],
        scores: { photo: 8.5, autonomie: 9, performance: 9.5, valeur: 9, ecosysteme: 7.5 },
        overallScore: 8.7,
      },
      {
        productSlug:  'apple-iphone-16',
        nameFr:       'Apple iPhone 16',
        nameAr:       'آبل آيفون 16',
        priceMad:     8999,
        image:        '/images/products/apple-iphone-16.webp',
        specs: {
          Processeur:  'Apple A18',
          RAM:         '8 Go',
          Stockage:    '128 Go',
          Écran:       '6.1" OLED 60Hz',
          Batterie:    '3561 mAh',
          Photo:       '48MP + 12MP',
          OS:          'iOS 18',
          Garantie:    '12 mois',
        },
        prosFr: ['Meilleure vidéo 4K', 'Écosystème Apple cohérent', 'Revente facilitée', 'Mises à jour 5 ans+'],
        prosAr: ['أفضل فيديو 4K', 'نظام آبل البيئي المتسق', 'إعادة بيع سهلة', 'تحديثات 5 سنوات+'],
        consFr: ['Prix élevé en MAD', '60Hz seulement', 'Moins de RAM', 'Moins personnalisable'],
        consAr: ['سعر مرتفع بالدرهم', '60Hz فقط', 'ذاكرة رام أقل', 'تخصيص محدود'],
        scores: { photo: 9, autonomie: 7.5, performance: 9, valeur: 7, ecosysteme: 9.5 },
        overallScore: 8.4,
      },
    ],
    criteria: [
      { id: 'photo',      labelFr: 'Photo & Vidéo',  labelAr: 'الصورة والفيديو',  weight: 0.25, icon: '📷' },
      { id: 'autonomie',  labelFr: 'Autonomie',       labelAr: 'البطارية',          weight: 0.25, icon: '🔋' },
      { id: 'performance',labelFr: 'Performances',    labelAr: 'الأداء',            weight: 0.20, icon: '⚡' },
      { id: 'valeur',     labelFr: 'Rapport Q/P',     labelAr: 'القيمة مقابل السعر',weight: 0.20, icon: '💰' },
      { id: 'ecosysteme', labelFr: 'Écosystème',      labelAr: 'النظام البيئي',     weight: 0.10, icon: '🔗' },
    ],
    winners: [
      {
        useCase:     { fr: 'Meilleur pour la photo', ar: 'الأفضل للتصوير' },
        productSlug: 'apple-iphone-16',
        reasonFr:    'Stabilisation vidéo cinématique et traitement couleur supérieur.',
        reasonAr:    'تثبيت فيديو سينمائي ومعالجة ألوان متفوقة.',
      },
      {
        useCase:     { fr: 'Meilleur rapport qualité-prix', ar: 'أفضل قيمة مقابل السعر' },
        productSlug: 'samsung-galaxy-s25',
        reasonFr:    '2000 MAD de moins pour des performances quasi-identiques.',
        reasonAr:    '2000 درهم أقل لأداء شبه متطابق.',
      },
      {
        useCase:     { fr: 'Meilleure autonomie', ar: 'أفضل بطارية' },
        productSlug: 'samsung-galaxy-s25',
        reasonFr:    '4000 mAh vs 3561 mAh + charge rapide plus efficiente.',
        reasonAr:    '4000 مللي أمبير مقابل 3561 + شحن سريع أكفأ.',
      },
    ],
    metaTitle: {
      fr: 'Samsung Galaxy S25 vs iPhone 16 au Maroc — Comparatif 2025 | Remo.ma',
      ar: 'سامسونج Galaxy S25 مقابل آيفون 16 في المغرب — مقارنة 2025 | Remo.ma',
    },
    metaDesc: {
      fr: 'Notre expert compare Samsung Galaxy S25 et iPhone 16 au Maroc : photo, autonomie, prix MAD. Quel flagship choisir ?',
      ar: 'يقارن خبيرنا سامسونج Galaxy S25 وآيفون 16 في المغرب: صورة، بطارية، سعر بالدرهم. أي flagship تختار؟',
    },
    related: ['xiaomi-redmi-note-14-pro-vs-samsung-galaxy-a55'],
  },

  // ── Redmi Note 14 Pro vs Galaxy A55 ──────────────────────────────────────
  {
    slug:        'xiaomi-redmi-note-14-pro-vs-samsung-galaxy-a55',
    authorId:    'youssef-benchekroun',
    publishedAt: '2025-03-10',
    updatedAt:   '2025-05-05',
    category:    'smartphones',
    image:       '/images/comparisons/redmi-note14-vs-a55.webp',
    title: {
      fr: 'Redmi Note 14 Pro vs Galaxy A55 — Le Match du Milieu de Gamme Maroc',
      ar: 'ريدمي Note 14 Pro مقابل Galaxy A55 — معركة الفئة المتوسطة في المغرب',
    },
    subtitle: {
      fr: 'Quel est le meilleur smartphone entre 2000 et 3500 MAD ?',
      ar: 'ما أفضل هاتف ذكي بين 2000 و3500 درهم؟',
    },
    intro: {
      fr: 'Le segment 2000-3500 MAD est le plus important du marché marocain. Deux challengers s\'affrontent : le Redmi Note 14 Pro avec ses 200 MP et son AMOLED, face au Galaxy A55 et la fiabilité Samsung. Notre verdict après 4 semaines de tests.',
      ar: 'قطاع 2000-3500 درهم هو الأهم في السوق المغربي. يتنافس متحديان: ريدمي Note 14 Pro بـ200 ميغابكسل وشاشة AMOLED، في مواجهة Galaxy A55 وموثوقية سامسونج. حكمنا بعد 4 أسابيع من الاختبار.',
    },
    verdict: {
      fr: 'Choix difficile — les deux sont excellents. **Redmi Note 14 Pro** gagne sur le papier (écran, caméra, stockage). **Galaxy A55** l\'emporte sur la durabilité, la garantie SAV et les mises à jour longues. Notre recommandation : Galaxy A55 si vous gardez votre téléphone 3+ ans, Redmi si vous le changez souvent.',
      ar: 'اختيار صعب — كلاهما ممتاز. **ريدمي Note 14 Pro** يفوز على الورق (شاشة، كاميرا، تخزين). **Galaxy A55** يتفوق في المتانة والضمان وطول التحديثات. توصيتنا: Galaxy A55 إذا احتفظتم بهاتفكم 3+ سنوات، ريدمي إذا كنتم تغيرونه بانتظام.',
    },
    products: [
      {
        productSlug:  'xiaomi-redmi-note-14-pro',
        nameFr:       'Xiaomi Redmi Note 14 Pro',
        nameAr:       'شاومي ريدمي Note 14 Pro',
        priceMad:     2299,
        image:        '/images/products/redmi-note-14-pro.webp',
        specs: {
          Processeur:  'Snapdragon 7s Gen 3',
          RAM:         '8 Go',
          Stockage:    '256 Go',
          Écran:       '6.67" AMOLED 120Hz',
          Batterie:    '5110 mAh / 45W',
          Photo:       '200MP + 8MP + 2MP',
          OS:          'Android 14 / MIUI',
        },
        prosFr: ['Caméra 200MP impressionnante', 'Écran AMOLED vif', 'Charge rapide 45W', 'Prix compétitif'],
        prosAr: ['كاميرا 200 ميغابكسل مذهلة', 'شاشة AMOLED زاهية', 'شحن سريع 45W', 'سعر تنافسي'],
        consFr: ['MIUI chargé en apps', 'SAV Xiaomi limité au Maroc', '2 ans mises à jour seulement'],
        consAr: ['MIUI ممتلئ بالتطبيقات', 'خدمة شاومي محدودة في المغرب', '2 سنوات تحديثات فقط'],
        scores: { photo: 9, autonomie: 8.5, performance: 8, valeur: 9.5, sav: 6.5 },
        overallScore: 8.3,
      },
      {
        productSlug:  'samsung-galaxy-a55',
        nameFr:       'Samsung Galaxy A55',
        nameAr:       'سامسونج Galaxy A55',
        priceMad:     2799,
        image:        '/images/products/samsung-galaxy-a55.webp',
        specs: {
          Processeur:  'Exynos 1480',
          RAM:         '8 Go',
          Stockage:    '256 Go',
          Écran:       '6.6" Super AMOLED 120Hz',
          Batterie:    '5000 mAh / 25W',
          Photo:       '50MP + 12MP + 5MP',
          OS:          'Android 14 / One UI 6.1',
        },
        prosFr: ['4 ans mises à jour Samsung', 'Coque métal premium', 'SAV Samsung Maroc fiable', 'One UI épuré'],
        prosAr: ['4 سنوات تحديثات سامسونج', 'هيكل معدني راقٍ', 'خدمة سامسونج المغرب الموثوقة', 'One UI نظيف'],
        consFr: ['Caméra moins spectaculaire', 'Charge 25W seulement', 'Prix 500 MAD plus cher'],
        consAr: ['كاميرا أقل إبهاراً', 'شحن 25W فقط', 'سعر أعلى بـ500 درهم'],
        scores: { photo: 8, autonomie: 8.5, performance: 8, valeur: 8.5, sav: 9.5 },
        overallScore: 8.5,
      },
    ],
    criteria: [
      { id: 'photo',      labelFr: 'Photo & Caméra',    labelAr: 'الصورة والكاميرا', weight: 0.25, icon: '📷' },
      { id: 'autonomie',  labelFr: 'Batterie',           labelAr: 'البطارية',          weight: 0.20, icon: '🔋' },
      { id: 'performance',labelFr: 'Performances',       labelAr: 'الأداء',            weight: 0.20, icon: '⚡' },
      { id: 'valeur',     labelFr: 'Rapport Q/P',        labelAr: 'القيمة مقابل السعر',weight: 0.20, icon: '💰' },
      { id: 'sav',        labelFr: 'SAV & Durabilité',   labelAr: 'الخدمة والمتانة',   weight: 0.15, icon: '🛡️' },
    ],
    winners: [
      {
        useCase:     { fr: 'Meilleure photo', ar: 'أفضل تصوير' },
        productSlug: 'xiaomi-redmi-note-14-pro',
        reasonFr:    '200 MP vs 50 MP — avantage clair en pleine lumière.',
        reasonAr:    '200 ميغابكسل مقابل 50 — ميزة واضحة في الضوء الكامل.',
      },
      {
        useCase:     { fr: 'Meilleure durabilité', ar: 'أفضل متانة' },
        productSlug: 'samsung-galaxy-a55',
        reasonFr:    'Coque métal, IP67, 4 ans de mises à jour.',
        reasonAr:    'هيكل معدني، IP67، 4 سنوات تحديثات.',
      },
    ],
    metaTitle: {
      fr: 'Redmi Note 14 Pro vs Samsung Galaxy A55 au Maroc 2025 | Remo.ma',
      ar: 'ريدمي Note 14 Pro مقابل سامسونج Galaxy A55 في المغرب 2025 | Remo.ma',
    },
    metaDesc: {
      fr: 'Comparatif expert Redmi Note 14 Pro vs Galaxy A55 : photo, batterie, SAV Maroc. Quel milieu de gamme choisir ?',
      ar: 'مقارنة خبراء ريدمي Note 14 Pro مقابل Galaxy A55: صورة، بطارية، خدمة المغرب. أي فئة متوسطة تختار؟',
    },
    related: ['samsung-galaxy-s25-vs-iphone-16'],
  },
];

// ── Publication ────────────────────────────────────────────────────────────────
// No comparison is published (Dec 2026): both compare phones that Remo.ma
// does not sell, and their product links led to pages that do not exist
// (404). Pages, the sitemap, llms.txt and the Markdown routes all read
// comparisons through the helpers below. Publish one again only once it
// compares real Remo.ma products: add its slug here.
const PUBLISHED_SLUGS: ReadonlySet<string> = new Set<string>([]);

const PUBLISHED_COMPARISONS = COMPARISONS.filter(c => PUBLISHED_SLUGS.has(c.slug));

// ── Lookup helpers ─────────────────────────────────────────────────────────────

const _bySlug = new Map(PUBLISHED_COMPARISONS.map(c => [c.slug, c]));

export function getComparison(slug: string): ProductComparison | undefined {
  return _bySlug.get(slug);
}

export function getAllComparisons(): ProductComparison[] {
  return PUBLISHED_COMPARISONS;
}

export function getComparisonsByCategory(category: string): ProductComparison[] {
  return PUBLISHED_COMPARISONS.filter(c => c.category === category);
}
