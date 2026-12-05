/**
 * lib/eeat/experts.ts
 * Editorial team & expert profiles for Remo.ma.
 * Moroccan tech market specialists — bilingual FR + AR.
 */

import type { Expert } from './types';

export const EXPERTS: Expert[] = [
  {
    id:          'youssef-benchekroun',
    slug:        'youssef-benchekroun',
    nameFr:      'Youssef Benchekroun',
    nameAr:      'يوسف بنشقرون',
    titleFr:     'Directeur éditorial & Expert Smartphones',
    titleAr:     'المدير التحريري وخبير الهواتف الذكية',
    bioFr:       'Fort de 8 ans d\'expérience dans le secteur tech marocain, Youssef a testé plus de 500 smartphones et supervise toutes les recommandations produits de Remo.ma. Ancien responsable technique chez un opérateur national.',
    bioAr:       'بخبرة 8 سنوات في قطاع التكنولوجيا المغربي، اختبر يوسف أكثر من 500 هاتف ذكي ويشرف على جميع توصيات المنتجات في Remo.ma. مسؤول تقني سابق لدى مشغل وطني.',
    avatar:      '/images/experts/youssef-benchekroun.webp',
    domains:     ['smartphones', 'tablets', 'accessories'],
    credentials: [
      '8 ans d\'expérience tech',
      '+500 smartphones testés',
      'Ex-responsable technique opérateur',
      'Certifié Samsung Academy',
    ],
    guideCount:  24,
    reviewCount: 180,
    social: { linkedin: 'https://linkedin.com' },
  },
  {
    id:          'fatima-zahra-idrissi',
    slug:        'fatima-zahra-idrissi',
    nameFr:      'Fatima-Zahra Idrissi',
    nameAr:      'فاطمة الزهراء الإدريسي',
    titleFr:     'Experte Laptops & Informatique',
    titleAr:     'خبيرة الحواسيب والمعلوميات',
    bioFr:       'Ingénieure informatique diplômée de l\'EMI Rabat, Fatima-Zahra couvre tout l\'univers PC : laptops gaming, ultrabooks, stations de travail. Elle conseille aussi bien les étudiants que les professionnels.',
    bioAr:       'مهندسة معلوميات حاصلة على دبلوم من المدرسة الوطنية للمهندسين بالرباط، تغطي فاطمة-الزهراء عالم الحواسيب: ألعاب الفيديو، الحواسيب المحمولة الخفيفة، ومحطات العمل. تنصح الطلاب والمهنيين على حد سواء.',
    avatar:      '/images/experts/fatima-zahra-idrissi.webp',
    domains:     ['laptops', 'gaming', 'accessories'],
    credentials: [
      'Ingénieure EMI Rabat',
      '6 ans de tests hardware',
      '+200 laptops évalués',
      'Spécialiste benchmark',
    ],
    guideCount:  16,
    reviewCount: 120,
  },
  {
    id:          'karim-alaoui',
    slug:        'karim-alaoui',
    nameFr:      'Karim Alaoui',
    nameAr:      'كريم العلوي',
    titleFr:     'Expert Audio & Accessoires',
    titleAr:     'خبير الصوتيات والإكسسوارات',
    bioFr:       'Passionné d\'audio depuis 15 ans, Karim teste casques, écouteurs, enceintes et accessoires pour vous donner les meilleurs conseils dans votre budget. Contributeur reconnu dans la communauté audiophile marocaine.',
    bioAr:       'شغوف بالصوتيات منذ 15 عاماً، يختبر كريم سماعات الرأس والأذن ومكبرات الصوت والإكسسوارات لتزويدكم بأفضل النصائح ضمن ميزانيتكم. مساهم معروف في مجتمع محبي الصوت المغربي.',
    avatar:      '/images/experts/karim-alaoui.webp',
    domains:     ['audio', 'accessories', 'smarthome'],
    credentials: [
      '15 ans audiophile',
      '+300 accessoires testés',
      'Expert rapport qualité-prix',
    ],
    guideCount:  12,
    reviewCount: 95,
  },
];

// ── Lookup helpers ─────────────────────────────────────────────────────────────

const _byId   = new Map(EXPERTS.map(e => [e.id, e]));
const _bySlug = new Map(EXPERTS.map(e => [e.slug, e]));

export function getExpert(idOrSlug: string): Expert | undefined {
  return _byId.get(idOrSlug) ?? _bySlug.get(idOrSlug);
}

export function getAllExperts(): Expert[] {
  return EXPERTS;
}

export function getExpertsByDomain(domain: Expert['domains'][number]): Expert[] {
  return EXPERTS.filter(e => e.domains.includes(domain));
}
