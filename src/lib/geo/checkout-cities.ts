/**
 * lib/geo/checkout-cities.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Cities offered by checkout, grouped by region (one <select> with optgroups,
 * so the customer picks the city once and the region is derived).
 *
 * `fr` is the value stored on the WooCommerce order and the key of
 * SHIPPING_FEE_BY_CITY (lib/geo/facts.ts), so keep the same spelling there.
 * `ar` is only the label shown on /ar pages.
 *
 * Pure data, safe in server and client code.
 */

export interface CheckoutCity {
  readonly fr: string;
  readonly ar: string;
}

export interface CheckoutRegion {
  readonly fr: string;
  readonly ar: string;
  readonly cities: readonly CheckoutCity[];
}

export const CHECKOUT_REGIONS: readonly CheckoutRegion[] = [
  {
    fr: 'Casablanca-Settat', ar: 'الدار البيضاء سطات',
    cities: [
      { fr: 'Casablanca', ar: 'الدار البيضاء' },
      { fr: 'Mohammedia', ar: 'المحمدية' },
      { fr: 'Settat', ar: 'سطات' },
      { fr: 'Berrechid', ar: 'برشيد' },
      { fr: 'Benslimane', ar: 'بنسليمان' },
      { fr: 'Médiouna', ar: 'مديونة' },
      { fr: 'Nouaceur', ar: 'النواصر' },
      { fr: 'El Jadida', ar: 'الجديدة' },
      { fr: 'Sidi Bennour', ar: 'سيدي بنور' },
    ],
  },
  {
    fr: 'Rabat-Salé-Kénitra', ar: 'الرباط سلا القنيطرة',
    cities: [
      { fr: 'Rabat', ar: 'الرباط' },
      { fr: 'Salé', ar: 'سلا' },
      { fr: 'Témara', ar: 'تمارة' },
      { fr: 'Skhirate', ar: 'الصخيرات' },
      { fr: 'Kénitra', ar: 'القنيطرة' },
      { fr: 'Khemisset', ar: 'الخميسات' },
      { fr: 'Sidi Kacem', ar: 'سيدي قاسم' },
      { fr: 'Sidi Slimane', ar: 'سيدي سليمان' },
    ],
  },
  {
    fr: 'Marrakech-Safi', ar: 'مراكش آسفي',
    cities: [
      { fr: 'Marrakech', ar: 'مراكش' },
      { fr: 'Safi', ar: 'آسفي' },
      { fr: 'Essaouira', ar: 'الصويرة' },
      { fr: 'El Kelaa des Sraghna', ar: 'قلعة السراغنة' },
      { fr: 'Chichaoua', ar: 'شيشاوة' },
      { fr: 'Ben Guerir', ar: 'ابن جرير' },
      { fr: 'Rehamna', ar: 'الرحامنة' },
      { fr: 'Youssoufia', ar: 'اليوسفية' },
    ],
  },
  {
    fr: 'Fès-Meknès', ar: 'فاس مكناس',
    cities: [
      { fr: 'Fès', ar: 'فاس' },
      { fr: 'Meknès', ar: 'مكناس' },
      { fr: 'Taza', ar: 'تازة' },
      { fr: 'Taounate', ar: 'تاونات' },
      { fr: 'Ifrane', ar: 'إفران' },
      { fr: 'Sefrou', ar: 'صفرو' },
      { fr: 'Moulay Yacoub', ar: 'مولاي يعقوب' },
    ],
  },
  {
    fr: 'Tanger-Tétouan-Al Hoceïma', ar: 'طنجة تطوان الحسيمة',
    cities: [
      { fr: 'Tanger', ar: 'طنجة' },
      { fr: 'Tétouan', ar: 'تطوان' },
      { fr: 'Al Hoceïma', ar: 'الحسيمة' },
      { fr: 'Chefchaouen', ar: 'شفشاون' },
      { fr: 'Larache', ar: 'العرائش' },
      { fr: 'Assilah', ar: 'أصيلة' },
      { fr: 'Fahs-Beni Makada', ar: 'الفحص بني مكادة' },
      { fr: 'Fnideq', ar: 'الفنيدق' },
      { fr: "M'diq", ar: 'المضيق' },
    ],
  },
  {
    fr: 'Souss-Massa', ar: 'سوس ماسة',
    cities: [
      { fr: 'Agadir', ar: 'أكادير' },
      { fr: 'Inezgane-Aït Melloul', ar: 'إنزكان آيت ملول' },
      { fr: 'Tiznit', ar: 'تيزنيت' },
      { fr: 'Taroudant', ar: 'تارودانت' },
      { fr: 'Chtouka-Aït Baha', ar: 'اشتوكة آيت باها' },
    ],
  },
  {
    fr: 'Oriental', ar: 'الشرق',
    cities: [
      { fr: 'Oujda', ar: 'وجدة' },
      { fr: 'Nador', ar: 'الناظور' },
      { fr: 'Berkane', ar: 'بركان' },
      { fr: 'Taourirt', ar: 'تاوريرت' },
      { fr: 'Driouch', ar: 'الدريوش' },
    ],
  },
  {
    fr: 'Béni Mellal-Khénifra', ar: 'بني ملال خنيفرة',
    cities: [
      { fr: 'Béni Mellal', ar: 'بني ملال' },
      { fr: 'Khénifra', ar: 'خنيفرة' },
      { fr: 'Fquih Ben Salah', ar: 'الفقيه بن صالح' },
      { fr: 'Azilal', ar: 'أزيلال' },
    ],
  },
  {
    fr: 'Drâa-Tafilalet', ar: 'درعة تافيلالت',
    cities: [
      { fr: 'Errachidia', ar: 'الرشيدية' },
      { fr: 'Ouarzazate', ar: 'ورزازات' },
      { fr: 'Midelt', ar: 'ميدلت' },
      { fr: 'Tinghir', ar: 'تنغير' },
      { fr: 'Zagora', ar: 'زاكورة' },
    ],
  },
  {
    fr: 'Guelmim-Oued Noun', ar: 'كلميم واد نون',
    cities: [
      { fr: 'Guelmim', ar: 'كلميم' },
      { fr: 'Sidi Ifni', ar: 'سيدي إفني' },
      { fr: 'Tan-Tan', ar: 'طانطان' },
      { fr: 'Assa-Zag', ar: 'أسا الزاك' },
    ],
  },
  {
    fr: 'Laâyoune-Sakia El Hamra', ar: 'العيون الساقية الحمراء',
    cities: [
      { fr: 'Laâyoune', ar: 'العيون' },
      { fr: 'Boujdour', ar: 'بوجدور' },
      { fr: 'Es-Semara', ar: 'السمارة' },
      { fr: 'Tarfaya', ar: 'طرفاية' },
    ],
  },
  {
    fr: 'Dakhla-Oued Ed-Dahab', ar: 'الداخلة وادي الذهب',
    cities: [
      { fr: 'Dakhla', ar: 'الداخلة' },
      { fr: 'Aousserd', ar: 'أوسرد' },
    ],
  },
];

const REGION_BY_CITY: ReadonlyMap<string, string> = new Map(
  CHECKOUT_REGIONS.flatMap(r => r.cities.map(c => [c.fr, r.fr] as [string, string])),
);

/** Region (FR name, stored as the WooCommerce "state") of a checkout city, or ''. */
export function regionForCity(cityFr: string): string {
  return REGION_BY_CITY.get(cityFr) ?? '';
}

/** True when the city is one of the listed checkout cities. */
export function isListedCity(cityFr: string): boolean {
  return REGION_BY_CITY.has(cityFr);
}
