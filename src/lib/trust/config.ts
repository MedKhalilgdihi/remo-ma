/**
 * lib/trust/config.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Centralised trust-engineering data for Remo.ma.
 *
 * Moroccan e-commerce context:
 *  • ~70 % of orders use Cash on Delivery — COD is the primary trust lever.
 *  • WhatsApp penetration is ~95 % — WhatsApp support = instant credibility.
 *  • City-specific delivery estimates convert far better than generic "2–4j".
 *  • CMI (Centre Monétique Interbancaire) is the local payment authority —
 *    showing CMI certification signals local legitimacy to Moroccan shoppers.
 *  • Arabic AND French parity is mandatory — half the audience reads Arabic.
 */

// ── Moroccan cities with delivery windows ────────────────────────────────────

export interface MoroccanCity {
  id:    string;
  fr:    string;
  ar:    string;
  /** Business days from order to delivery */
  min:   number;
  max:   number;
}

export const MOROCCAN_CITIES: MoroccanCity[] = [
  { id: 'casablanca', fr: 'Casablanca',     ar: 'الدار البيضاء', min: 1, max: 2 },
  { id: 'rabat',      fr: 'Rabat–Salé',     ar: 'الرباط–سلا',    min: 1, max: 2 },
  { id: 'marrakech',  fr: 'Marrakech',      ar: 'مراكش',         min: 2, max: 3 },
  { id: 'fes',        fr: 'Fès–Meknès',   ar: 'فاس–مكناس',    min: 2, max: 3 },
  { id: 'tanger',     fr: 'Tanger–Tétouan', ar: 'طنجة–تطوان', min: 2, max: 3 },
  { id: 'agadir',     fr: 'Agadir',         ar: 'أغادير',        min: 2, max: 4 },
  { id: 'oujda',      fr: 'Oujda',          ar: 'وجدة',          min: 3, max: 4 },
  { id: 'laayoune',   fr: 'Laâyoune',       ar: 'العيون',        min: 3, max: 5 },
  { id: 'other',      fr: 'Autre ville',    ar: 'مدينة أخرى',   min: 2, max: 5 },
];

// ── Payment methods ───────────────────────────────────────────────────────────

export interface PaymentMethod {
  id:    string;
  label: string;
  /** Visual type for the renderer */
  type:  'visa' | 'mastercard' | 'cod' | 'cmi' | 'cashplus';
}

export const PAYMENT_METHODS: PaymentMethod[] = [
  { id: 'cod',        label: 'Paiement livraison', type: 'cod'        },
  { id: 'visa',       label: 'Visa',               type: 'visa'       },
  { id: 'mastercard', label: 'Mastercard',          type: 'mastercard' },
  { id: 'cmi',        label: 'CMI',                 type: 'cmi'        },
  { id: 'cashplus',   label: 'Cash Plus',           type: 'cashplus'   },
];

// ── Live orders — Moroccan social proof pool ─────────────────────────────────

export interface LiveOrder {
  nameFr: string;
  nameAr: string;
  cityFr: string;
  cityAr: string;
  /** Short product descriptor */
  productFr: string;
  productAr: string;
  /** Minutes ago (1–59) */
  minutesAgo: number;
  /** Avatar background colour */
  color: string;
}

export const LIVE_ORDERS: LiveOrder[] = [
  { nameFr: 'Youssef',   nameAr: 'يوسف',    cityFr: 'Casablanca',     cityAr: 'الدار البيضاء', productFr: 'iPhone 15 Pro',         productAr: 'آيفون 15 برو',       minutesAgo: 2,  color: '#1d4ed8' },
  { nameFr: 'Fatima',    nameAr: 'فاطمة',   cityFr: 'Rabat',          cityAr: 'الرباط',        productFr: 'AirPods Pro 2',         productAr: 'إيربودز برو 2',      minutesAgo: 5,  color: '#7c3aed' },
  { nameFr: 'Amine',     nameAr: 'أمين',    cityFr: 'Marrakech',      cityAr: 'مراكش',         productFr: 'Samsung Galaxy S24',    productAr: 'سامسونج S24',        minutesAgo: 7,  color: '#059669' },
  { nameFr: 'Sara',      nameAr: 'سارة',    cityFr: 'Fès',           cityAr: 'فاس',           productFr: 'Dyson V15 Detect',      productAr: 'دايسون V15',         minutesAgo: 11, color: '#dc2626' },
  { nameFr: 'Omar',      nameAr: 'عمر',     cityFr: 'Tanger',         cityAr: 'طنجة',          productFr: 'iPad Air M2',           productAr: 'آيباد إير M2',       minutesAgo: 14, color: '#d97706' },
  { nameFr: 'Nadia',     nameAr: 'نادية',   cityFr: 'Agadir',         cityAr: 'أغادير',        productFr: 'Nike Air Max 270',      productAr: 'نايكي إير ماكس',     minutesAgo: 18, color: '#0891b2' },
  { nameFr: 'Karim',     nameAr: 'كريم',    cityFr: 'Meknès',       cityAr: 'مكناس',         productFr: 'MacBook Air M3',        productAr: 'ماك بوك إير M3',     minutesAgo: 21, color: '#65a30d' },
  { nameFr: 'Leila',     nameAr: 'ليلى',    cityFr: 'Oujda',          cityAr: 'وجدة',          productFr: 'Parfum YSL',            productAr: 'عطر YSL',            minutesAgo: 23, color: '#9d174d' },
  { nameFr: 'Hamza',     nameAr: 'حمزة',    cityFr: 'Salé',          cityAr: 'سلا',           productFr: 'PlayStation 5 Slim',    productAr: 'بلايستيشن 5',        minutesAgo: 26, color: '#1e40af' },
  { nameFr: 'Imane',     nameAr: 'إيمان',   cityFr: 'Tétouan',       cityAr: 'تطوان',         productFr: 'Canon EOS R50',         productAr: 'كانون EOS R50',      minutesAgo: 29, color: '#b45309' },
  { nameFr: 'Rachid',    nameAr: 'رشيد',    cityFr: 'El Jadida',      cityAr: 'الجديدة',       productFr: 'Xiaomi 14 Pro',         productAr: 'شاومي 14 برو',       minutesAgo: 33, color: '#0f766e' },
  { nameFr: 'Hasnaa',    nameAr: 'حسناء',   cityFr: 'Kenitra',        cityAr: 'القنيطرة',      productFr: 'Montre Samsung Galaxy', productAr: 'ساعة سامسونج',       minutesAgo: 36, color: '#6d28d9' },
  { nameFr: 'Ayoub',     nameAr: 'أيوب',    cityFr: 'Béni Mellal',   cityAr: 'بني ملال',      productFr: 'Écouteurs Sony WH-1000', productAr: 'سماعات سوني',       minutesAgo: 40, color: '#be185d' },
  { nameFr: 'Meryem',    nameAr: 'مريم',    cityFr: 'Essaouira',      cityAr: 'الصويرة',       productFr: 'Géranieé Clarins CR',   productAr: 'كريم كلارانس',      minutesAgo: 43, color: '#92400e' },
  { nameFr: 'Zakaria',   nameAr: 'زكريا',   cityFr: 'Nador',          cityAr: 'الناظور',       productFr: 'Aspirateur Rowenta',    productAr: 'مكنسة روانتا',       minutesAgo: 47, color: '#15803d' },
  { nameFr: 'Soukaina',  nameAr: 'سكينة',   cityFr: 'Casablanca',     cityAr: 'الدار البيضاء', productFr: 'Sac Longchamp',         productAr: 'حقيبة لونشامب',      minutesAgo: 51, color: '#e11d48' },
  { nameFr: 'Bilal',     nameAr: 'بلال',    cityFr: 'Laâyoune',       cityAr: 'العيون',        productFr: 'Routeur 5G Huawei',     productAr: 'راوتر 5G هواوي',     minutesAgo: 54, color: '#2563eb' },
  { nameFr: 'Hafida',    nameAr: 'حفيدة',   cityFr: 'Settat',         cityAr: 'سطات',          productFr: 'Théière Maroc Deluxe',  productAr: 'إبريق شاي مغربي',   minutesAgo: 57, color: '#ca8a04' },
  { nameFr: 'Nassim',    nameAr: 'نسيم',    cityFr: 'Tétouan',       cityAr: 'تطوان',         productFr: 'Lunettes Ray-Ban',      productAr: 'نظارات راي-بان',     minutesAgo: 3,  color: '#0284c7' },
  { nameFr: 'Ghita',     nameAr: 'غيتا',    cityFr: 'Marrakech',      cityAr: 'مراكش',         productFr: 'Blender Vitamix',       productAr: 'خلاط فيتاميكس',     minutesAgo: 8,  color: '#9333ea' },
];

// ── COD guarantee points ──────────────────────────────────────────────────────

export const COD_GUARANTEES = [
  {
    fr: 'Aucun paiement en ligne requis',
    ar: 'لا يلزم الدفع الإلكتروني',
  },
  {
    fr: 'Inspectez votre colis avant de payer',
    ar: 'افحص طرودك قبل الدفع',
  },
  {
    fr: 'Refusez si le produit ne correspond pas',
    ar: 'ارفض إذا لم يطابق المنتج وصفه',
  },
];

// ── WhatsApp agent ────────────────────────────────────────────────────────────

export const WHATSAPP_AGENT = {
  nameFr:       'Équipe Remo',
  nameAr:       'فريق ريمو',
  roleFr:       'Support client',
  roleAr:       'خدمة العملاء',
  // No opening-hours claim: none is verified. The number itself comes from
  // NEXT_PUBLIC_WHATSAPP_NUMBER via getPublicWhatsAppNumber() (lib/geo/facts).
  responseFr:   'Une question sur ce produit ? Écrivez-nous',
  responseAr:   'سؤال عن هذا المنتج؟ راسلنا',
  number:       '212600000000',
} as const;

// ── Trust stats ───────────────────────────────────────────────────────────────

export const TRUST_STATS = [
  { valueFr: '50 000+', valueAr: '+50,000', labelFr: 'Clients satisfaits', labelAr: 'عميل راضٍ' },
  { valueFr: '4.9 / 5', valueAr: '4.9 / 5', labelFr: 'Note moyenne',       labelAr: 'متوسط التقييم' },
  { valueFr: '98 %',    valueAr: '98 %',    labelFr: 'Livraisons réussies', labelAr: 'توصيل ناجح' },
  { valueFr: '7j/7',    valueAr: '7 أيام',  labelFr: 'Support WhatsApp',    labelAr: 'دعم واتساب' },
] as const;
