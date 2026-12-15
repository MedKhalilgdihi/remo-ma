/**
 * lib/catalog/attributes.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Product attributes read from the product TITLE only: material, protection
 * features, colour.
 *
 *   "Coque Antichoc Noir avec Bague Magnétique Mayaxess Samsung S25 Ultra"
 *     → features: antichoc, support, magnetique · colour: noir
 *
 * The titles were rewritten from the supplier data (Dec 2026,
 * catalogue/regles-descriptions.md), so a word in the title is a fact about
 * the product. Nothing is inferred: no word, no attribute. Used by the device
 * pages (chips, FAQ answers) and their structured data (material, color).
 * Pure functions, no I/O — server or client.
 */

export type Material = 'silicone' | 'rigide' | 'cuir';

export type Feature =
  | 'antichoc'
  | 'integrale'
  | 'camera'
  | 'verre'
  | 'transparent'
  | 'fine'
  | 'mat'
  | 'portefeuille'
  | 'cartes'
  | 'support'
  | 'magnetique'
  | 'cordon';

export interface ProductAttributes {
  materials: Material[];
  features:  Feature[];
  /** French colour word as written in the title ("noir"), lower case */
  color?:    string;
}

interface Label { fr: string; ar: string }

export const MATERIAL_LABELS: Record<Material, Label> = {
  silicone: { fr: 'Silicone souple',   ar: 'سيليكون مرن' },
  rigide:   { fr: 'Rigide',            ar: 'صلب' },
  cuir:     { fr: 'Cuir ou effet cuir', ar: 'جلد أو مظهر جلدي' },
};

export const FEATURE_LABELS: Record<Feature, Label> = {
  antichoc:     { fr: 'Antichoc',                  ar: 'مضاد للصدمات' },
  integrale:    { fr: 'Protection intégrale 360°', ar: 'حماية كاملة 360°' },
  camera:       { fr: 'Caméra protégée',           ar: 'حماية الكاميرا' },
  verre:        { fr: 'Avec verre trempé',         ar: 'مع زجاج مقوى' },
  transparent:  { fr: 'Transparente',              ar: 'شفاف' },
  fine:         { fr: 'Fine',                      ar: 'رفيع' },
  mat:          { fr: 'Finition mate',             ar: 'لمسة مطفأة' },
  portefeuille: { fr: 'Étui à rabat',              ar: 'حافظة بغطاء' },
  cartes:       { fr: 'Porte-cartes',              ar: 'حامل بطاقات' },
  support:      { fr: 'Bague ou support',          ar: 'حلقة أو حامل' },
  magnetique:   { fr: 'Magnétique',                ar: 'مغناطيسي' },
  cordon:       { fr: 'Cordon ou dragonne',        ar: 'حبل أو علاقة' },
};

/** Order used when listing attributes: protection first, style last. */
export const FEATURE_ORDER: readonly Feature[] = [
  'antichoc', 'integrale', 'camera', 'verre', 'portefeuille', 'cartes',
  'support', 'magnetique', 'cordon', 'transparent', 'fine', 'mat',
];

const COLORS: Record<string, Label> = {
  noir:   { fr: 'Noir',   ar: 'أسود' },
  blanc:  { fr: 'Blanc',  ar: 'أبيض' },
  bleu:   { fr: 'Bleu',   ar: 'أزرق' },
  rose:   { fr: 'Rose',   ar: 'وردي' },
  rouge:  { fr: 'Rouge',  ar: 'أحمر' },
  vert:   { fr: 'Vert',   ar: 'أخضر' },
  violet: { fr: 'Violet', ar: 'بنفسجي' },
  gris:   { fr: 'Gris',   ar: 'رمادي' },
  dore:   { fr: 'Doré',   ar: 'ذهبي' },
  argent: { fr: 'Argent', ar: 'فضي' },
  marron: { fr: 'Marron', ar: 'بني' },
  beige:  { fr: 'Beige',  ar: 'بيج' },
  jaune:  { fr: 'Jaune',  ar: 'أصفر' },
  orange: { fr: 'Orange', ar: 'برتقالي' },
};

/** Feminine / plural forms found in titles → base colour word */
const COLOR_FORMS: Record<string, string> = {
  noire: 'noir', noirs: 'noir', blanche: 'blanc', blancs: 'blanc',
  bleue: 'bleu', verte: 'vert', grise: 'gris', doree: 'dore', argente: 'argent', argentee: 'argent',
};

const MATERIAL_PATTERNS: Array<[Material, RegExp]> = [
  ['silicone', /\b(silicone|gel|souple|tpu|flexible|soft)\b/],
  ['rigide',   /\b(rigide|polycarbonate)\b/],
  ['cuir',     /\b(cuir|leather)\b/],
];

const FEATURE_PATTERNS: Array<[Feature, RegExp]> = [
  ['antichoc',     /\b(antichocs?|anti chocs?|coins? renforces?|bumper)\b/],
  ['integrale',    /\b(integrale|360)\b/],
  ['camera',       /\b(camera (integralement )?protegee|protection camera|cache camera|protege camera)\b/],
  ['verre',        /\b(verre trempe|film)\b/],
  ['transparent',  /\b(transparente?s?|ultra transparente?|cristal|crystal|clear|translucide)\b/],
  ['fine',         /\b(ultra fine?|fine|fin|slim)\b/],
  // "Mate" is also a Huawei model ("Mate 20"): only when no number follows
  ['mat',          /\b(mat|givre)\b|\bmate\b(?! ?x?\d)/],
  ['portefeuille', /\b(portefeuille|clapet|folio|rabat)\b/],
  ['cartes',       /\b(porte cartes?|porte carte)\b/],
  ['support',      /\b(bague|ring|support|bequille|poignee)\b/],
  ['magnetique',   /\b(magnetique|magsafe|magsaf)\b/],
  ['cordon',       /\b(cordon|bandouliere|dragonne|lanyard)\b/],
];

/** Unicode combining diacritical marks (U+0300–U+036F), built from ASCII source (see lib/geo/devices.ts). */
const COMBINING_MARKS = new RegExp(`[${String.fromCharCode(0x300)}-${String.fromCharCode(0x36f)}]`, 'g');

function words(title: string): string {
  return ` ${title
    .normalize('NFD')
    .replace(COMBINING_MARKS, '')
    .toLowerCase()
    .replace(/&#\d+;|&[a-z]+;/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()} `;
}

export function productAttributes(title: string): ProductAttributes {
  const text = words(title);
  const materials = MATERIAL_PATTERNS.filter(([, re]) => re.test(text)).map(([m]) => m);
  const found     = new Set(FEATURE_PATTERNS.filter(([, re]) => re.test(text)).map(([f]) => f));
  const features  = FEATURE_ORDER.filter(f => found.has(f));

  let color: string | undefined;
  for (const word of text.trim().split(' ')) {
    const base = COLOR_FORMS[word] ?? word;
    if (COLORS[base]) { color = base; break; }
  }
  return { materials, features, ...(color ? { color } : {}) };
}

export function colorLabel(color: string, locale: string): string {
  const label = COLORS[color];
  if (!label) return color;
  return locale === 'ar' ? label.ar : label.fr;
}

export function featureLabel(feature: Feature, locale: string): string {
  return locale === 'ar' ? FEATURE_LABELS[feature].ar : FEATURE_LABELS[feature].fr;
}

export function materialLabel(material: Material, locale: string): string {
  return locale === 'ar' ? MATERIAL_LABELS[material].ar : MATERIAL_LABELS[material].fr;
}
