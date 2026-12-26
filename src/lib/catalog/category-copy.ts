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
 * ranges and the kinds of products named in the product titles.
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
  /** French name, when the WooCommerce one does not say what the category holds */
  nameFr?: string;
  /** Arabic name, when it cannot be composed from the slug (brand categories can) */
  nameAr?: string;
  fr: string;
  ar: string;
  /** What a shopper looks for here, to word "Où acheter … au Maroc ?" (category-faq.ts) */
  askFr?: string;
  askAr?: string;
}

const CATEGORY_COPY: Readonly<Record<string, CategoryCopy>> = {
  // ── Cases ──────────────────────────────────────────────────────────────────
  protection: {
    nameFr: 'Coques et protections',
    nameAr: 'الأغطية والحماية',
    fr: 'Coques, étuis et housses pour smartphones et tablettes. Choisissez celle qui porte le nom exact de votre modèle.',
    ar: 'أغطية وحافظات للهواتف والأجهزة اللوحية. اختر الغطاء الذي يحمل اسم موديل جهازك بالضبط.',
    askFr: 'une coque de téléphone',
    askAr: 'غطاء هاتف',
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
    askFr: 'une coque de tablette',
    askAr: 'غطاء جهاز لوحي',
  },

  'verre-trempe': {
    nameAr: 'زجاج حماية الشاشة',
    fr: 'Verres trempés et film de protection d’écran pour Samsung Galaxy et Xiaomi Redmi. Le modèle exact est dans le titre.',
    ar: 'زجاج وأفلام حماية الشاشة لهواتف Samsung Galaxy وXiaomi Redmi. الموديل المتوافق مذكور في اسم كل منتج.',
    askFr: 'un verre trempé',
    askAr: 'زجاج حماية للشاشة',
  },

  // ── Other departments (counts of December 2026) ───────────────────────────
  // 85 products: 45 chargers and adapters, 40 cables
  'charge-connectivite': {
    nameFr: 'Chargeurs et câbles',
    nameAr: 'الشواحن والكابلات',
    fr: 'Chargeurs, câbles USB-C, Lightning et HDMI, adaptateurs pour téléphone, PC et console. Prises et puissance sur la fiche.',
    ar: 'شواحن وكابلات USB-C وLightning وHDMI ومحولات للهاتف والحاسوب وأجهزة الألعاب. المنافذ والقدرة مذكورة في صفحة المنتج.',
    askFr: 'un chargeur ou un câble',
    askAr: 'شاحن أو كابل',
  },
  'chargeurs-rapides': {
    nameFr: 'Chargeurs et adaptateurs',
    nameAr: 'الشواحن والمحولات',
    fr: 'Chargeurs secteur, PC portable et voiture, adaptateurs USB-C, HDMI, Bluetooth et WiFi. Prises et puissance sur la fiche.',
    ar: 'شواحن للمنزل والسيارة والحاسوب المحمول، ومحولات USB-C وHDMI وBluetooth وWiFi. المنافذ والقدرة مذكورة في صفحة المنتج.',
    askFr: 'un chargeur ou un adaptateur',
    askAr: 'شاحن أو محول',
  },
  cables: {
    nameFr: 'Câbles USB, HDMI et audio',
    nameAr: 'كابلات USB وHDMI والصوت',
    fr: 'Câbles de charge USB-C et Lightning, câbles HDMI, DisplayPort, audio, imprimante et disque dur. Prises sur la fiche.',
    ar: 'كابلات شحن USB-C وLightning، وكابلات HDMI وDisplayPort والصوت والطابعة والقرص الصلب. المنافذ مذكورة في صفحة المنتج.',
    askFr: 'un câble USB-C ou HDMI',
    askAr: 'كابل USB-C أو HDMI',
  },
  audio: {
    nameFr: 'Écouteurs et audio',
    nameAr: 'السماعات والصوت',
    fr: 'Écouteurs filaires et Bluetooth, casques audio et gaming, enceinte portable et cartes son USB.',
    ar: 'سماعات أذن سلكية وبلوتوث، سماعات رأس للموسيقى والألعاب، مكبر صوت محمول وبطاقات صوت USB.',
    askFr: 'des écouteurs ou un casque',
    askAr: 'سماعات',
  },
  'ecouteurs-tws': {
    nameAr: 'سماعات الأذن',
    fr: 'Écouteurs filaires jack, USB-C et Lightning, et écouteurs sans fil Bluetooth. La prise est indiquée sur chaque fiche.',
    ar: 'سماعات أذن سلكية بمنفذ jack وUSB-C وLightning، وسماعات بلوتوث لاسلكية. المنفذ مذكور في صفحة كل منتج.',
    askFr: 'des écouteurs',
    askAr: 'سماعات أذن',
  },
  'casques-bluetooth': {
    nameFr: 'Casques audio, gaming et VR',
    nameAr: 'سماعات الرأس ونظارات VR',
    fr: 'Casques Bluetooth et casques gaming, casques VR et cartes son USB.',
    ar: 'سماعات رأس بلوتوث وسماعات للألعاب، ونظارات VR وبطاقات صوت USB.',
    askFr: 'un casque audio ou gaming',
    askAr: 'سماعة رأس',
  },
  'enceintes-portables': {
    nameAr: 'مكبرات الصوت',
    fr: 'Enceintes Bluetooth portables.',
    ar: 'مكبرات صوت محمولة بالبلوتوث.',
  },
  'tech-gadgets': {
    nameFr: 'Supports et trépieds',
    nameAr: 'الحوامل',
    fr: 'Supports de téléphone pour voiture et bureau, supports PC portable, trépieds et ring lights.',
    ar: 'حوامل هاتف للسيارة والمكتب، حوامل للحاسوب المحمول، حوامل ثلاثية وإضاءة حلقية.',
    askFr: 'un support de téléphone',
    askAr: 'حامل هاتف',
  },
  'supports-telephone': {
    nameFr: 'Supports téléphone et PC',
    nameAr: 'حوامل الهاتف والحاسوب',
    fr: 'Supports de téléphone magnétiques, à ventouse ou de bureau, supports PC portable, trépieds et ring lights.',
    ar: 'حوامل هاتف مغناطيسية أو بشفاطة أو للمكتب، حوامل للحاسوب المحمول، حوامل ثلاثية وإضاءة حلقية.',
    askFr: 'un support de téléphone pour voiture ou bureau',
    askAr: 'حامل هاتف للسيارة أو المكتب',
  },
  gaming: {
    nameFr: 'Accessoires gaming',
    nameAr: 'إكسسوارات الألعاب',
    fr: 'Console rétro, clavier, souris et accessoires pour le jeu vidéo sur PC et console.',
    ar: 'جهاز ألعاب كلاسيكية، لوحة مفاتيح، فأرة وإكسسوارات لألعاب الفيديو على الحاسوب وأجهزة الألعاب.',
    askFr: 'des accessoires gaming',
    askAr: 'إكسسوارات ألعاب الفيديو',
  },
  'souris-gaming': {
    nameAr: 'فأرات الألعاب',
    fr: 'Souris gaming pour PC. La résolution (DPI) et la connexion sont indiquées sur chaque fiche.',
    ar: 'فأرات ألعاب للحاسوب. الدقة (DPI) ونوع الاتصال مذكوران في صفحة كل منتج.',
  },
  'claviers-gaming': {
    nameAr: 'لوحات مفاتيح الألعاب',
    fr: 'Claviers gaming pour PC. La disposition et la connexion sont indiquées sur chaque fiche.',
    ar: 'لوحات مفاتيح ألعاب للحاسوب. توزيع المفاتيح ونوع الاتصال مذكوران في صفحة كل منتج.',
  },
  'pc-bureau': {
    nameFr: 'Accessoires PC et bureau',
    nameAr: 'إكسسوارات الحاسوب والمكتب',
    fr: 'Accessoires pour ordinateur et bureau : souris, câbles et adaptateurs.',
    ar: 'إكسسوارات للحاسوب والمكتب: فأرات وكابلات ومحولات.',
    askFr: 'des accessoires PC',
    askAr: 'إكسسوارات الحاسوب',
  },
  'souris-bureau': {
    nameAr: 'الفأرات',
    fr: 'Souris pour ordinateur de bureau et portable.',
    ar: 'فأرات للحاسوب المكتبي والمحمول.',
  },
  // Named "Téléphone & Tablette" in WooCommerce, but it holds no phone and no
  // tablet: 64 accessories of every kind (its only child is "Accessories")
  'telephone-tablette': {
    nameFr: 'Accessoires tech',
    nameAr: 'إكسسوارات تقنية',
    fr: 'Accessoires pour la photo, le PC, le réseau, le jeu et la voiture : lampes LED, micros, hubs USB-C, manettes, dashcams.',
    ar: 'إكسسوارات للتصوير والحاسوب والشبكة والألعاب والسيارة: إضاءة LED، ميكروفونات، موزعات USB-C، أذرع تحكم وكاميرات سيارة.',
    askFr: 'des accessoires high-tech',
    askAr: 'إكسسوارات تقنية',
  },
  accessories: {
    nameFr: 'Photo, PC, gaming et voiture',
    nameAr: 'التصوير والحاسوب والألعاب والسيارة',
    fr: 'Lampes LED, trépieds, micros, webcams, hubs USB-C, routeurs 4G, manettes, tapis de souris et dashcams.',
    ar: 'إضاءة LED، حوامل ثلاثية، ميكروفونات، كاميرات ويب، موزعات USB-C، راوترات 4G، أذرع تحكم، سجادات فأرة وكاميرات سيارة.',
    askFr: 'un ring light, une manette ou une dashcam',
    askAr: 'إضاءة حلقية أو ذراع تحكم أو كاميرا سيارة',
  },

  // ── Departments the 64 products above could be sorted into ───────────────
  // Not in WooCommerce unless the owner creates them; ready so that their Arabic
  // names and texts show from the first minute.
  'photo-video': {
    nameFr: 'Photo et vidéo',
    nameAr: 'التصوير والفيديو',
    fr: 'Ring lights, panneaux et lampes LED, trépieds, perches à selfie, micros sans fil et objectifs pour téléphone.',
    ar: 'إضاءة حلقية، ألواح ومصابيح LED، حوامل ثلاثية، عصي سيلفي، ميكروفونات لاسلكية وعدسات للهاتف.',
    askFr: 'un ring light ou un trépied',
    askAr: 'إضاءة حلقية أو حامل ثلاثي',
  },
  voiture: {
    nameFr: 'Accessoires voiture',
    nameAr: 'إكسسوارات السيارة',
    fr: 'Supports de téléphone, chargeurs allume-cigare, transmetteurs Bluetooth, dashcams et adaptateur CarPlay sans fil.',
    ar: 'حوامل هاتف، شواحن سيارة، أجهزة إرسال بلوتوث، كاميرات سيارة ومحول CarPlay لاسلكي.',
    askFr: 'des accessoires de voiture',
    askAr: 'إكسسوارات السيارة',
  },
  'reseau-wifi': {
    nameFr: 'Réseau et WiFi',
    nameAr: 'الشبكة والواي فاي',
    fr: 'Routeurs 4G et 5G avec carte SIM, clés WiFi USB et adaptateurs Ethernet.',
    ar: 'راوترات 4G و5G ببطاقة SIM، ومحولات WiFi USB ومحولات Ethernet.',
    askFr: 'un routeur 4G ou une clé WiFi',
    askAr: 'راوتر 4G أو محول واي فاي',
  },
  maison: {
    nameAr: 'المنزل',
    fr: 'Diffuseurs de parfum, caméra de surveillance, télécommandes et théière artisanale de Fès.',
    ar: 'موزعات عطر، كاميرا مراقبة، أجهزة تحكم عن بعد وإبريق شاي فاسي تقليدي.',
  },
};

/**
 * Arabic name of a category: written here, else composed from the slug
 * ("pochette-huawei" → "حافظات هواوي"), else the French name.
 */
export function categoryNameAr(slug: string, nameFr: string): string {
  return CATEGORY_COPY[slug]?.nameAr ?? arabicCategoryName(slug) ?? nameFr;
}

/** French name: written here when the WooCommerce one is unclear, else that one. */
export function categoryNameFr(slug: string, wooName: string): string {
  return CATEGORY_COPY[slug]?.nameFr ?? wooName;
}

/** What people look for in a category that is not a phone brand; null when not written. */
export function categoryAsk(slug: string, locale: string): string | null {
  const copy = CATEGORY_COPY[slug];
  return (locale === 'ar' ? copy?.askAr : copy?.askFr) ?? null;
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
