/**
 * lib/catalog/category-copy.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Arabic names and short descriptions (FR + AR) of the WooCommerce
 * categories, keyed by slug.
 *
 * Why in code: WooCommerce stores one French name per category, and its
 * descriptions were marketing lines with specs nobody checked
 * ("MIL-STD-810G", "Certifiés Apple", "GaN 65W-140W", models not sold…).
 * The copy below only says what the catalogue shows (Dec 2026): the phone
 * ranges named in the product titles and the case types found in them.
 * Delivery, payment and returns are added on the page from lib/geo/facts.ts.
 *
 * Rules for editing:
 * - First sentence ≤ 110 characters (the homepage hero shows it alone),
 *   whole text ≤ 160 characters (the category hero cuts there).
 * - No figure, certification or model that the products do not show.
 * - A category missing here falls back to its WooCommerce text (French only).
 */

import { arabicCategoryName } from './phone-brands';

interface CategoryCopy {
  /** Arabic name, when it cannot be composed from the slug (brand categories can) */
  nameAr?: string;
  fr: string;
  ar: string;
}

const CATEGORY_COPY: Readonly<Record<string, CategoryCopy>> = {
  // ── Cases ──────────────────────────────────────────────────────────────────
  protection: {
    nameAr: 'الحماية',
    fr: 'Coques, étuis et housses pour smartphones et tablettes. Choisissez celle qui porte le nom exact de votre modèle.',
    ar: 'أغطية وحافظات للهواتف والأجهزة اللوحية. اختر الغطاء الذي يحمل اسم موديل جهازك بالضبط.',
  },
  'coques-iphone': {
    fr: 'Coques pour iPhone 17, 16, 15, 14, 13, 12 et modèles plus anciens. En silicone, transparentes, rigides ou avec verre trempé.',
    ar: 'أغطية لهواتف iPhone 17 و16 و15 و14 و13 و12 وموديلات أقدم. من السيليكون، شفافة، صلبة أو مع زجاج حماية.',
  },
  'pochette-iphone': {
    fr: 'Étuis et pochettes pour iPhone.',
    ar: 'حافظات لهواتف iPhone.',
  },
  'coques-samsung': {
    fr: 'Coques pour Samsung Galaxy A, S, Z Flip, Z Fold, M et Xcover, et pour Galaxy Tab. En silicone, transparentes ou antichoc.',
    ar: 'أغطية لهواتف Samsung Galaxy A وS وZ Flip وZ Fold وM وXcover، ولأجهزة Galaxy Tab. من السيليكون، شفافة أو مضادة للصدمات.',
  },
  'pochette-samsung': {
    fr: 'Étuis et pochettes pour Samsung Galaxy, dont des étuis à rabat avec support pour Galaxy Tab.',
    ar: 'حافظات لأجهزة Samsung Galaxy، منها حافظات بغطاء قلاب مع حامل لأجهزة Galaxy Tab.',
  },
  'pochette-xiaomi': {
    fr: 'Coques pour Xiaomi, Redmi, Redmi Note et Poco, et pour Xiaomi Pad et Redmi Pad. En silicone, transparentes ou antichoc.',
    ar: 'أغطية لهواتف Xiaomi وRedmi وRedmi Note وPoco، ولأجهزة Xiaomi Pad وRedmi Pad. من السيليكون، شفافة أو مضادة للصدمات.',
  },
  'pochette-honor': {
    fr: 'Coques pour Honor 90, Honor 200, Honor Magic et Honor X, et étuis pour Honor Pad. En silicone, transparentes ou antichoc.',
    ar: 'أغطية لهواتف Honor 90 وHonor 200 وHonor Magic وHonor X، وحافظات لأجهزة Honor Pad. من السيليكون، شفافة أو مضادة للصدمات.',
  },
  'pochette-huawei': {
    fr: 'Coques pour Huawei P, Mate, Nova, Y et Pura, et pour MatePad. En silicone, transparentes, antichoc ou à rabat.',
    ar: 'أغطية لهواتف Huawei P وMate وNova وY وPura، ولأجهزة MatePad. من السيليكون، شفافة، مضادة للصدمات أو بغطاء قلاب.',
  },
  'pochette-motorola': {
    fr: 'Coques pour Motorola Moto G, Moto E, Edge et Razr. En silicone, transparentes, antichoc ou à finition mate.',
    ar: 'أغطية لهواتف Motorola Moto G وMoto E وEdge وRazr. من السيليكون، شفافة، مضادة للصدمات أو بلمسة مطفأة.',
  },
  'pochette-oppo': {
    fr: 'Coques pour Oppo Reno, Oppo A et Find X. Surtout transparentes, en silicone ou antichoc.',
    ar: 'أغطية لهواتف Oppo Reno وOppo A وFind X. أغلبها شفافة، من السيليكون أو مضادة للصدمات.',
  },
  'pochette-realme': {
    fr: 'Coques pour smartphones Realme, dont les séries C, GT et Note. Transparentes, en silicone ou antichoc.',
    ar: 'أغطية لهواتف Realme، منها سلاسل C وGT وNote. شفافة، من السيليكون أو مضادة للصدمات.',
  },
  'pochette-google': {
    fr: 'Coques pour Google Pixel 10, 9, 8, 7, 6 et 4a. En silicone, transparentes ou antichoc.',
    ar: 'أغطية لهواتف Google Pixel 10 و9 و8 و7 و6 و4a. من السيليكون، شفافة أو مضادة للصدمات.',
  },
  'pochette-oneplus': {
    fr: 'Coques pour OnePlus et OnePlus Nord. En silicone, transparentes, antichoc ou à finition mate.',
    ar: 'أغطية لهواتف OnePlus وOnePlus Nord. من السيليكون، شفافة، مضادة للصدمات أو بلمسة مطفأة.',
  },
  'pochette-sony': {
    fr: 'Coques et étuis pour Sony Xperia 1, Xperia 10 et autres Xperia. Transparents, antichoc ou en silicone.',
    ar: 'أغطية وحافظات لهواتف Sony Xperia 1 وXperia 10 وموديلات Xperia أخرى. شفافة، مضادة للصدمات أو من السيليكون.',
  },
  'pochette-nokia': {
    fr: 'Coques et étuis pour Nokia, dont les séries C, G et XR. Transparents, en silicone ou à rabat.',
    ar: 'أغطية وحافظات لهواتف Nokia، منها سلاسل C وG وXR. شفافة، من السيليكون أو بغطاء قلاب.',
  },
  'pochette-vivo': {
    fr: 'Coques pour Vivo Y et Vivo V. Transparentes, en silicone ou antichoc.',
    ar: 'أغطية لهواتف Vivo Y وVivo V. شفافة، من السيليكون أو مضادة للصدمات.',
  },
  'pochette-nothing': {
    fr: 'Coques pour Nothing Phone et CMF Phone. Transparentes et antichoc pour la plupart.',
    ar: 'أغطية لهواتف Nothing Phone وCMF Phone. أغلبها شفافة ومضادة للصدمات.',
  },
  'pochette-asus': {
    fr: 'Coques pour Asus Zenfone et ROG Phone. En silicone ou transparentes.',
    ar: 'أغطية لهواتف Asus Zenfone وROG Phone. من السيليكون أو شفافة.',
  },
  'pochette-tcl': {
    fr: 'Coques et étuis pour smartphones TCL, dont des étuis à rabat avec support.',
    ar: 'أغطية وحافظات لهواتف TCL، منها حافظات بغطاء قلاب مع حامل.',
  },
  'coques-tablette': {
    nameAr: 'أغطية الأجهزة اللوحية',
    fr: 'Coques et étuis pour iPad, Galaxy Tab, Xiaomi Pad, Honor Pad, MatePad, Lenovo Tab et Surface. Antichoc, avec support ou à rabat.',
    ar: 'أغطية وحافظات لأجهزة iPad وGalaxy Tab وXiaomi Pad وHonor Pad وMatePad وLenovo Tab وSurface. مضادة للصدمات، مع حامل أو بغطاء قلاب.',
  },

  // ── Other departments (one or two products each, Dec 2026) ────────────────
  'charge-connectivite': {
    nameAr: 'الشحن والاتصال',
    fr: 'Câbles de charge et adaptateurs secteur. Les connecteurs et la puissance sont indiqués sur chaque fiche.',
    ar: 'كابلات شحن ومحولات كهرباء. أنواع المنافذ والقدرة مذكورة في صفحة كل منتج.',
  },
  'chargeurs-rapides': {
    nameAr: 'الشواحن',
    fr: 'Chargeurs et adaptateurs secteur. La puissance et la tension sont indiquées sur chaque fiche.',
    ar: 'شواحن ومحولات كهرباء. القدرة والجهد مذكوران في صفحة كل منتج.',
  },
  cables: {
    nameAr: 'كابلات USB-C',
    fr: 'Câbles de charge USB-C et Lightning. Les connecteurs et la puissance sont indiqués sur chaque fiche.',
    ar: 'كابلات شحن USB-C وLightning. أنواع المنافذ والقدرة مذكورة في صفحة كل منتج.',
  },
  gaming: {
    nameAr: 'الألعاب',
    fr: 'Accessoires et appareils pour le jeu vidéo.',
    ar: 'إكسسوارات وأجهزة لألعاب الفيديو.',
  },
  'souris-gaming': {
    nameAr: 'فأرات الألعاب',
    fr: 'Souris gaming pour PC. La résolution (DPI) et la connexion sont indiquées sur chaque fiche.',
    ar: 'فأرات ألعاب للحاسوب. الدقة (DPI) ونوع الاتصال مذكوران في صفحة كل منتج.',
  },
  'pc-bureau': {
    nameAr: 'الحاسوب والمكتب',
    fr: 'Accessoires pour ordinateur et bureau.',
    ar: 'إكسسوارات للحاسوب والمكتب.',
  },
  'souris-bureau': {
    nameAr: 'الفأرات',
    fr: 'Souris pour ordinateur de bureau et portable.',
    ar: 'فأرات للحاسوب المكتبي والمحمول.',
  },
  'telephone-tablette': {
    nameAr: 'الهواتف والأجهزة اللوحية',
    fr: 'Accessoires pour téléphones et tablettes.',
    ar: 'إكسسوارات للهواتف والأجهزة اللوحية.',
  },
  accessories: {
    nameAr: 'إكسسوارات',
    fr: 'Accessoires pour téléphones et tablettes.',
    ar: 'إكسسوارات للهواتف والأجهزة اللوحية.',
  },
};

/**
 * Arabic name of a category: written here, else composed from the slug
 * ("pochette-huawei" → "حافظات هواوي"), else the French name.
 */
export function categoryNameAr(slug: string, nameFr: string): string {
  return CATEGORY_COPY[slug]?.nameAr ?? arabicCategoryName(slug) ?? nameFr;
}

/**
 * Description shown on the site. Categories listed here use the reviewed
 * copy; others keep their WooCommerce text in French and get none in Arabic
 * (better nothing than French text on an Arabic page).
 */
export function categoryDescription(
  slug: string,
  wooDescription: string,
): { fr: string; ar: string } | undefined {
  const copy = CATEGORY_COPY[slug];
  if (copy) return { fr: copy.fr, ar: copy.ar };
  return wooDescription ? { fr: wooDescription, ar: '' } : undefined;
}
