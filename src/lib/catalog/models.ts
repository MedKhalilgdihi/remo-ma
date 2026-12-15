/**
 * lib/catalog/models.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Phone / tablet models named in a product title.
 *
 *   "Coque … pour Xiaomi Redmi Note 14 Pro et 14 Pro Plus"
 *     → Redmi Note 14 Pro, Redmi Note 14 Pro Plus
 *   "Étui Samsung Tab S9 Plus et S10 Plus …"
 *     → Galaxy Tab S9 Plus, Galaxy Tab S10 Plus
 *
 * Used to link products made for the SAME model to each other (internal
 * linking), to search the catalogue for that model and to build the device
 * pages (lib/catalog/device-index.ts). Tested against the live catalogue
 * (Dec 2026): 618 of 663 titles resolve, 548 distinct models; the rest are
 * accessories without a model or titles cut short in WooCommerce.
 *
 * 4G / 5G are folded into one model (one device page), but the 4G and 5G
 * versions of a phone do not always share the same body (Redmi Note 13 4G
 * and 5G differ), so networkVersions() reads the version a title names and
 * the device pages show it. Pro, Plus, Ultra, Lite, FE… are kept — they are
 * different phones.
 * Pure functions, no I/O — server or client.
 */

export interface DeviceModel {
  /** Stable id: "redmi-note-14-pro" */
  key:   string;
  /** Display name with brand: "Xiaomi Redmi Note 14 Pro" */
  label: string;
  /** Words as they appear in titles, for catalogue search: "Redmi Note 14 Pro" */
  query: string;
  brand: string;
}

interface Family {
  brand:  string;
  /** Name shown before the model code: "Galaxy", "Redmi", "iPhone" */
  series: string;
  /** Words that announce the model in a title (regex source, lower case) */
  head:   string;
  /** The model code itself (regex source) */
  core:   string;
}

const FAMILIES: readonly Family[] = [
  { brand: 'Apple',     series: 'iPhone',    head: 'iphone',                               core: String.raw`\d{1,2}e?|se|x[rs]?` },
  { brand: 'Apple',     series: 'iPad',      head: 'ipad',                                 core: String.raw`(?:air|pro|mini)(?:\s+\d{1,2}(?:[.,]\d)?)?|\d{1,2}` },
  { brand: 'Samsung',   series: 'Galaxy',    head: String.raw`(?:samsung\s+galaxy|samsung|galaxy)`, core: String.raw`tab\s+active\s*\d|tab\s+[a-z]\d{1,2}|tab\s+a|z\s+(?:fold|flip)\s*\d|xcover\s*\d|note\s*\d{1,2}|[asmjfn]\d{1,3}[a-z]?` },
  { brand: 'Xiaomi',    series: 'Redmi',     head: String.raw`(?:xiaomi\s+)?redmi`,        core: String.raw`note\s+\d{1,2}[a-z]?|pad\s*\d|a\d|\d{1,2}[a-z]?` },
  { brand: 'Xiaomi',    series: 'Poco',      head: String.raw`(?:xiaomi\s+)?poco`,         core: String.raw`[a-z]\d{1,2}[a-z]?` },
  { brand: 'Xiaomi',    series: 'Xiaomi',    head: String.raw`xiaomi(?:\s+mi)?`,           core: String.raw`pad\s*\d|a\d|\d{1,2}t?` },
  { brand: 'Motorola',  series: 'Moto',      head: String.raw`(?:motorola\s+)?moto`,       core: String.raw`[ge]\d{1,3}[a-z]?` },
  { brand: 'Motorola',  series: 'Motorola',  head: String.raw`motorola(?:\s+moto)?`,       core: String.raw`edge\s+\d{2,4}|razr\s+\d{2,4}|[ge]\d{1,3}` },
  { brand: 'Honor',     series: 'Honor',     head: 'honor',                                core: String.raw`magic\s*v?\d{1,2}|pad\s*x?\d{1,2}|x\d{1,2}[a-z]?|\d{1,3}` },
  { brand: 'Oppo',      series: 'Oppo',      head: 'oppo',                                 core: String.raw`reno\s*\d{1,2}[a-z]{0,2}|find\s+x\d|a\d{1,3}[a-z]?` },
  { brand: 'Realme',    series: 'Realme',    head: 'realme',                               core: String.raw`gt\s*(?:neo\s*)?\d[a-z]?|note\s*\d{1,2}|narzo\s*\d+[a-z]?|c\d{2,3}[a-z]?|p\d[a-z]?|\d{1,2}[a-z]?` },
  { brand: 'OnePlus',   series: 'OnePlus',   head: String.raw`one\s*plus`,                 core: String.raw`nord\s*(?:ce\s*)?\d?[a-z]?|\d{1,2}[rt]?` },
  { brand: 'Google',    series: 'Pixel',     head: String.raw`(?:google\s+)?pixel`,        core: String.raw`\d{1,2}a?|fold` },
  { brand: 'Huawei',    series: 'Huawei',    head: 'huawei',                               core: String.raw`matepad(?:\s+(?:pro|se|air))?(?:\s+\d{1,2}(?:[.,]\d)?)?|pura\s*\d{2}|mate\s*x?\d{1,2}|nova\s*\d{1,2}[a-z]?|p\s?smart(?:\s+z)?|p\s?\d{2}|y\d{1,2}[a-z]?` },
  { brand: 'Vivo',      series: 'Vivo',      head: 'vivo',                                 core: String.raw`[yvx]\d{2,3}[a-z]{0,2}` },
  { brand: 'Nokia',     series: 'Nokia',     head: 'nokia',                                core: String.raw`xr\d{2}|[cgx]\d{1,3}|\d{1,2}(?:\.\d)?` },
  { brand: 'Sony',      series: 'Xperia',    head: String.raw`(?:sony\s+)?xperia`,         core: String.raw`\d{1,2}|[a-z]\d{1,2}` },
  { brand: 'Nothing',   series: 'Nothing',   head: 'nothing',                              core: String.raw`(?:cmf\s+)?phone\s*\d[a-z]?` },
  { brand: 'Asus',      series: 'Asus',      head: '',                                     core: String.raw`zenfone\s*\d{1,2}|rog\s+phone\s*\d` },
  { brand: 'TCL',       series: 'TCL',       head: 'tcl',                                  core: String.raw`\d{2,4}[a-z]?` },
  { brand: 'Fairphone', series: 'Fairphone', head: 'fairphone',                            core: String.raw`\d` },
  { brand: 'Ulefone',   series: 'Ulefone',   head: 'ulefone',                              core: String.raw`(?:note|armor)\s+\d{1,2}[a-z]?` },
  { brand: 'Lenovo',    series: 'Lenovo',    head: 'lenovo',                               core: String.raw`tab\s+[a-z]?\d{1,2}[a-z]?` },
  { brand: 'Infinix',   series: 'Infinix',   head: 'infinix',                              core: String.raw`(?:hot|note|smart|zero)\s*\d{1,2}[a-z]?` },
  { brand: 'Tecno',     series: 'Tecno',     head: 'tecno',                                core: String.raw`(?:spark|camon|pova|pop)\s*\d{1,2}[a-z]?` },
  { brand: 'Blackview', series: 'Blackview', head: 'blackview',                            core: String.raw`(?:wave|bv|shark)\s*\d{1,4}[a-z]{0,2}|a\d{2,3}` },
  { brand: 'Oukitel',   series: 'Oukitel',   head: 'oukitel',                              core: String.raw`[a-z]{1,2}\d{1,3}[a-z]?` },
  { brand: 'HMD',       series: 'HMD',       head: 'hmd',                                  core: String.raw`pulse|skyline|fusion` },
  { brand: 'HTC',       series: 'HTC',       head: 'htc',                                  core: String.raw`u\d{2}|desire\s*\d{2}` },
];

/** Words after the code that make it another phone ("Pro", "Ultra", "XL", "III", "Core", "2019"…) */
// Whole words only: "Galaxy A35 Protection" must not read as "A35 Pro".
const SUFFIX = new RegExp(
  String.raw`^(?:\s+(?:pro\s+max|pro\s+plus|pro|max|plus|ultra|lite\s+(?:5g\s+)?ne|lite\s+e|lite|mini|neo|power|fe|se|edge|play|prime|fusion|smart|compact|active|core|gt|xl|xe|fs|f|nxtpaper|viii|vii|vi|iv|iii|ii|v|ix|gen\s*\d|20\d\d|\d{1,2}[.,]\d|[45]g)(?![a-z0-9]))*`,
  'i',
);
/** Bare model code used after "et" / "," ("Note 14 Pro et 14 Pro Plus") */
const CODE = String.raw`\d{1,3}[a-z]{0,2}`;
const NETWORK = /^[45]g$/;
/** Unicode combining diacritical marks (U+0300–U+036F), built from ASCII source (same as lib/geo/devices.ts). */
const COMBINING_MARKS = new RegExp(`[${String.fromCharCode(0x300)}-${String.fromCharCode(0x36f)}]`, 'g');
const SPACED_SERIES = /(magic|reno|nova|mate|matepad|note|nord|zenfone|spark|camon|pova|hot|zero|gt|pura|pad|phone|xcover|desire)(\d)/g;

function normalize(name: string): string {
  const text = name
    .normalize('NFD')
    .replace(COMBINING_MARKS, '')
    .toLowerCase()
    .replace(/&#\d+;|&[a-z]+;/g, ' ')      // HTML entities left in WooCommerce titles
    .replace(/([a-z0-9])\+/g, '$1 plus')   // "S24+" → "s24 plus"
    .replace(/[–—:;()[\]]/g, ' , ')
    .replace(/\s*\/\s*/g, ' , ')
    .replace(/\s+/g, ' ')
    .trim();
  return ` ${text} `;
}

function pretty(family: Family, word: string): string {
  if (/^(se|fe|xr|xs|xl|xe|fs|ne|ii|iii|iv|vi|vii|viii|ix|gt|ce|cmf|rog)$/.test(word)) return word.toUpperCase();
  // Samsung writes its "s" / "e" models in lower case: Galaxy A05s, A21s, A04e
  if (family.brand === 'Samsung' && /^[a-z]\d+[se]$/.test(word)) return word.slice(0, -1).toUpperCase() + word.slice(-1);
  if (/^[a-z]{1,2}\d/.test(word)) return word.toUpperCase();                       // a06 → A06
  if (/^\d+[a-z]+$/.test(word)) {
    // iPhone 16e, Pixel 9a, Phone 2a keep their lower case; 14t → 14T
    return family.brand === 'Apple' || /^\d+a$/.test(word) ? word : word.toUpperCase();
  }
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function makeModel(family: Family, core: string, suffix: string): DeviceModel {
  const words = `${core} ${suffix}`
    .replace(SPACED_SERIES, '$1 $2')
    .replace(/\bce(\d)/g, 'ce $1')                 // "Nord CE4 Lite" = "Nord CE 4 Lite"
    .replace(/\b(\d{1,2})(i{1,3}|iv|vi{1,3}|ix)\b/g, '$1 $2') // "Xperia 1VI" = "Xperia 1 VI"
    .split(/\s+/)
    .filter(word => word && !NETWORK.test(word));
  // "Motorola G24" and "Moto G24" are one phone: the G and E series are "Moto"
  const series = family.brand === 'Motorola' && /^[ge]\d/.test(words[0] ?? '') ? 'Moto' : family.series;
  const short = `${series} ${words.map(w => pretty(family, w)).join(' ')}`
    .replace(/^Asus\s+/, '')
    .trim();
  const label = series === family.brand || family.brand === 'Apple' ? short : `${family.brand} ${short}`;
  return {
    key:   short.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    label,
    query: short,
    brand: family.brand,
  };
}

/** Every model a product title names, in title order. */
export function extractModels(productName: string): DeviceModel[] {
  const text  = normalize(productName);
  const found = new Map<string, { model: DeviceModel; at: number }>();
  const add   = (model: DeviceModel, at: number) => {
    if (!found.has(model.key)) found.set(model.key, { model, at });
  };

  for (const family of FAMILIES) {
    const head = family.head ? `${family.head}\\s+` : '';
    const re   = new RegExp(`(?<![a-z0-9])${head}(${family.core})(?![a-z0-9])`, 'gi');
    let match: RegExpExecArray | null;

    while ((match = re.exec(text))) {
      const at   = match.index;
      let rest   = text.slice(match.index + match[0].length);
      const sfx  = rest.match(SUFFIX)?.[0] ?? '';
      rest       = rest.slice(sfx.length);
      add(makeModel(family, match[1], sfx), at);

      // "… Tab S9 Plus et S10 Plus": the follow-ups share the series words
      const tokens = match[1].trim().split(/\s+/);
      const prefix = tokens.length > 1 ? tokens.slice(0, -1).join(' ') : '';
      const next   = new RegExp(`^\\s*(?:,|et|&)\\s*((?:${family.core})|${CODE})(?![a-z0-9])`, 'i');
      let follow: RegExpMatchArray | null;

      while ((follow = rest.match(next)) && !NETWORK.test(follow[1].trim())) {
        rest = rest.slice(follow[0].length);
        const sfx2 = rest.match(SUFFIX)?.[0] ?? '';
        rest = rest.slice(sfx2.length);
        let core = follow[1].trim();
        if (prefix && !core.startsWith(prefix.split(' ')[0])) core = `${prefix} ${core}`;
        add(makeModel(family, core, sfx2), at + 0.5);
      }
    }
  }
  return [...found.values()]
    .sort((a, b) => a.at - b.at)
    .map(entry => entry.model);
}

/** The first model a title names (the one the product is mainly for). */
export function primaryModel(productName: string): DeviceModel | undefined {
  return extractModels(productName)[0];
}

/** True when the product title names this model. */
export function namesModel(productName: string, model: DeviceModel): boolean {
  return extractModels(productName).some(m => m.key === model.key);
}

/** Network versions a title names ("… Note 13 Pro 4G et 5G" → 4G, 5G). Empty when it names none. */
export function networkVersions(productName: string): Array<'4G' | '5G'> {
  const text = normalize(productName);
  const found: Array<'4G' | '5G'> = [];
  if (/(?<![a-z0-9])4g(?![a-z0-9])/.test(text)) found.push('4G');
  if (/(?<![a-z0-9])5g(?![a-z0-9])/.test(text)) found.push('5G');
  return found;
}
