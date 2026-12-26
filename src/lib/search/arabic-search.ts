/**
 * lib/search/arabic-search.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Search typed or spoken in Arabic: "غطاء ايفون 16", "كفر سامسونج اس 24 الترا".
 *
 * WooCommerce searches the French title and texts only (the Arabic name is
 * product meta), so an Arabic query found nothing. These queries are matched
 * here, on the French AND Arabic names of every product (getSearchRows in
 * lib/woocommerce.server.ts, a cached light request).
 *
 *   1. fold():      one spelling per letter (أ إ آ → ا, ة → ه, ٣ → 3 …)
 *   2. parseQuery(): phone words become the Latin words of product names
 *                    (ايفون → iphone), shop words become their synonyms
 *                    (كفر → غطاء, coque …), filler words are dropped
 *   3. searchRows(): every remaining word must match; the exact phone model
 *                    comes first, then products in stock, then best sellers
 *
 * When nothing matches, colours, features and unknown words are forgiven, but
 * never the phone nor the kind of product: the case of another phone would be
 * worse than an empty page.
 * Pure functions, no I/O — server or client.
 */

import { extractModels, networkVersions } from '@/lib/catalog/models';

export interface SearchRow {
  id:       string;
  name:     string;
  nameAr?:  string;
  inStock?: boolean;
  sales?:   number;
}

// ── Spelling ──────────────────────────────────────────────────────────────────

export function hasArabic(text: string): boolean {
  return /\p{Script=Arabic}/u.test(text);
}

/** Lower case, no accents or hamza, Latin digits, words separated by a space. */
export function fold(text: string): string {
  return text
    .normalize('NFD').replace(/\p{M}/gu, '')            // é → e, آ أ إ → ا, tashkeel
    .toLowerCase()
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x6f0))
    .replace(/ـ/g, '').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .replace(/گ|ڭ|ݣ/g, 'ك')
    .replace(/(\d)\+/g, '$1 plus')
    // "وS10", "ايفون16" → two words
    .replace(/(\p{Script=Arabic})(?=[a-z0-9])/gu, '$1 ')
    .replace(/([a-z0-9])(?=\p{Script=Arabic})/gu, '$1 ')
    .replace(/([a-z]{2})(?=\d)/g, '$1 ')                 // "Note13", "CE4"
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

// ── Vocabulary (keys are folded when the tables are built) ────────────────────

/** Names written in two or three words, replaced before the query is split. */
const PHRASES: readonly (readonly [string, string])[] = [
  ['اي فون', 'iphone'], ['اي باد', 'ipad'], ['ماك بوك', 'macbook'],
  ['ون بلس', 'oneplus'], ['وان بلس', 'oneplus'], ['ون بلاس', 'oneplus'],
  ['تي سي ال', 'tcl'], ['اف اي', 'fe'], ['اس اي', 'se'],
  ['اكس ار', 'xr'], ['اكس اس', 'xs'], ['زد فليب', 'z flip'], ['زد فولد', 'z fold'],
  ['5 جي', '5g'], ['4 جي', '4g'],
  ['ماج سيف', 'مغناطيسي'], ['ماغ سيف', 'مغناطيسي'], ['ماك سيف', 'مغناطيسي'],
];

/** Phone brands, series and versions → the Latin word used in product names. */
const DEVICE_WORDS: Readonly<Record<string, string>> = {
  iphone:   'ايفون آيفون أيفون ايفونات ايفن',
  ipad:     'ايباد آيباد',
  macbook:  'ماكبوك',
  apple:    'ابل آبل',
  samsung:  'سامسونج سامسونغ سامسونك سمسونج سمسونغ سامسنج سامسونق صامسونج صامسونغ',
  galaxy:   'جالكسي جالاكسي جلاكسي غالاكسي غالكسي غلاكسي كالاكسي كلاكسي قالاكسي',
  xiaomi:   'شاومي شياومي شيومي شاومى زاومي كزاومي',
  redmi:    'ريدمي ردمي رادمي',
  poco:     'بوكو',
  honor:    'هونر أونر هونور اونور هونار',
  huawei:   'هواوي هواوى هاواوي هوواي',
  oppo:     'اوبو أوبو ابو',
  realme:   'ريلمي ريالمي رييلمي',
  oneplus:  'ونبلس وانبلس',
  motorola: 'موتورولا موتورلا',
  moto:     'موتو',
  google:   'جوجل غوغل كوكل قوقل',
  pixel:    'بكسل بيكسل بيكسيل',
  vivo:     'فيفو',
  tecno:    'تكنو تيكنو',
  infinix:  'انفينكس إنفينكس انفنكس انفينيكس',
  nothing:  'نوثينغ نوثينج ناثينغ',
  sony:     'سوني',
  xperia:   'اكسبيريا',
  nokia:    'نوكيا',
  asus:     'اسوس أسوس',
  lenovo:   'لينوفو',
  tcl:      'تيسيال',
  note:     'نوت',
  pro:      'برو',
  max:      'ماكس',
  plus:     'بلس بلاس بلوس',
  ultra:    'الترا ألترا اولترا أولترا',
  lite:     'لايت',
  mini:     'ميني',
  neo:      'نيو',
  edge:     'ايدج إيدج',
  flip:     'فليب',
  fold:     'فولد',
  tab:      'تاب',
  pad:      'باد',
  air:      'اير',
  smart:    'سمارت',
  power:    'باور',
  reno:     'رينو',
  find:     'فايند',
  nova:     'نوفا',
  magic:    'ماجيك',
  nord:     'نورد',
  spark:    'سبارك',
  camon:    'كامون',
  narzo:    'نارزو',
};

/** Names leave the brand or the series out: "Coque Redmi Note 14", "Coque Samsung S24". */
const SAME_BRAND: Readonly<Record<string, string>> = {
  apple:    'iphone ipad macbook',
  samsung:  'galaxy',
  galaxy:   'samsung',
  xiaomi:   'redmi poco',
  motorola: 'moto',
  moto:     'motorola',
  google:   'pixel',
  sony:     'xperia',
  oneplus:  'one',
};

/** "اس 24" → "s24": letters of a model code, only when a number follows. */
const CODE_LETTERS: Readonly<Record<string, string>> = {
  s: 'اس إس', a: 'اي ايه إيه أ', x: 'اكس إكس', z: 'زد', m: 'ام إم', p: 'بي', c: 'سي',
};

const COVER = 'غطاء حافظة أغطية حافظات coque coques etui etuis housse pochette pochettes';

/** What shoppers call a product, a colour or a feature → the words of product names. */
const SHOP_WORDS: readonly {
  said:  string;
  named: string;
  /** Names a kind of product, not a colour or a feature */
  type?: true;
  /** Of the `named` words, the ones to list first */
  best?: string;
}[] = [
  { type: true,
    said:  'غطاء غطا اغطية غلاف اغلفة كفر كفرات cover case كوفر كوفرات جراب جرابات كوك كوكات بوشيت بوشيط بوشيطة',
    named: COVER },
  { type: true,
    said:  'حافظة حافظات محفظة',
    named: COVER, best: 'حافظة etui housse' },
  { type: true,
    said:  'زجاج واقي واقية لاصقة لاصق سكرين انكاسابل انكسابل',
    named: 'واقي زجاج زجاجتان لاصقة verre verres glass film' },
  { type: true, said: 'كابل كابلات سلك خيط', named: 'كابل cable cables' },
  { type: true, said: 'شاحن شواحن شحن', named: 'شاحن شحن chargeur charge' },
  { type: true, said: 'محول محولات', named: 'محول adaptateur' },
  { type: true, said: 'فأرة ماوس سوري', named: 'فأرة souris' },
  { type: true, said: 'كيبورد كلافي', named: 'لوحة clavier' },
  { type: true, said: 'سماعة سماعات كيتمان كيتمانات', named: 'سماعة سماعات ecouteur ecouteurs casque' },
  { type: true, said: 'حامل حوامل ستاند', named: 'حامل support supports stand trepied' },
  { type: true, said: 'ترايبود تريبود تريبيي', named: 'ثلاثي trepied tripod' },
  { type: true, said: 'مانيطة مانيط جويستيك', named: 'تحكم manette controleur' },
  { type: true, said: 'راوتر روتر روتور موديم', named: 'راوتر موجه routeur' },
  { type: true, said: 'ميكروفون مايك ميكرو', named: 'ميكروفون microphone micro' },
  { type: true, said: 'كاميرا كاميرات', named: 'كاميرا camera' },
  { type: true, said: 'إضاءة ضوء لمبة لامبا', named: 'إضاءة ضوء مصباح led lampe light eclairage' },
  { said: 'بلوتوث بلوتوت', named: 'بلوتوث bluetooth' },
  { said: 'لاسلكي لاسلكية', named: 'لاسلكي لاسلكية bluetooth wireless' },
  { said: 'سيارة طوموبيل طنوبيل', named: 'سيارة voiture' },
  { said: 'شاشة شاشات', named: 'شاشة ecran verre glass film' },
  { said: 'حماية', named: 'حماية واقي غطاء حافظة protection' },
  { said: 'تابلت تابليت طابليت طابلات لوحي', named: 'لوحي tab ipad pad matepad tablette' },
  { said: 'لابتوب حاسوب بيسي', named: 'حاسوب macbook surface pc' },
  { said: 'سيليكون سليكون سلكون سيلكون', named: 'سيليكون silicone' },
  { said: 'جلد جلدي جلدية', named: 'جلد جلدي cuir' },
  { said: 'مغناطيسي مغناطيسية مغناطيس ماجسيف ماغسيف', named: 'مغناطيسي مغناطيسية magsafe magsaf magnetique' },
  { said: 'شفاف شفافة ترانسبارون', named: 'شفاف شفافة transparent transparente' },
  { said: 'أسود سوداء كحل كحلة نوار', named: 'أسود سوداء noir noire' },
  { said: 'أبيض بيضاء بيض بيضة', named: 'أبيض بيضاء blanc blanche' },
  { said: 'أزرق زرقاء زرق زرقة', named: 'أزرق زرقاء bleu bleue' },
  { said: 'أخضر خضراء خضر خضرة', named: 'أخضر خضراء vert verte' },
  { said: 'أحمر حمراء حمر حمرة', named: 'أحمر حمراء rouge' },
  { said: 'وردي وردية روز زهري', named: 'وردي وردية rose' },
  { said: 'بنفسجي بنفسجية موف', named: 'بنفسجي بنفسجية violet violette' },
];

/** A Galaxy S9 is not a Galaxy Tab S9, a Honor 9 is not a Honor Pad 9. */
const TABLET_WORDS = ['tab', 'pad', 'matepad'];

/** Words that say nothing about the product. */
const FILLER = words(`
  من في على الى إلى مع عن و ل يا او أو هذا هذه اي كل هل ما
  هاتف هواتف الهاتف تلفون تليفون تيليفون موبايل جوال نقال بورطابل جهاز اجهزة
  اريد أريد احتاج أحتاج ابحث أبحث بغيت خاصني عندكم شراء اشتري بيع
  ثمن سعر اسعار بكم بشحال شحال كم درهم
  ديال ديالي تاع متاع المغرب مغرب بالمغرب افضل أفضل احسن أحسن ارخص رخيص رخيصة
`);

function words(list: string): Set<string> {
  return new Set(fold(list).split(' '));
}

const PHRASE_RULES = PHRASES.map(([ar, to]) => [` ${fold(ar)} `, ` ${fold(to)} `] as const);
const DEVICES = new Map(
  Object.entries(DEVICE_WORDS).flatMap(([latin, list]) => [...words(list)].map(w => [w, latin] as const)));
const LETTERS = new Map(
  Object.entries(CODE_LETTERS).flatMap(([latin, list]) => [...words(list)].map(w => [w, latin] as const)));

/** Latin words that name a phone in a mixed query ("غطاء iPhone 16 Pro") */
const DEVICE_LATIN = words(`
  ${Object.keys(DEVICE_WORDS).join(' ')} ${Object.values(SAME_BRAND).join(' ')}
  fe se xs xr xl gt ce hot prime play active matepad mate razr
`);
/** Label words that do not make another phone: "Galaxy S24" = "S24" */
const SERIES = words('galaxy moto pixel xperia');

interface ShopWord { named: Set<string>; type: boolean; best: Set<string> }
const SHOP = new Map<string, ShopWord>();
for (const { said, named, type, best } of SHOP_WORDS) {
  const entry: ShopWord = { named: words(named), type: !!type, best: words(best ?? named) };
  for (const w of words(said)) SHOP.set(w, entry);
  // "coque ايفون 16": the French words are known too, first group wins
  for (const w of entry.named) if (!hasArabic(w) && !SHOP.has(w)) SHOP.set(w, entry);
}

/** The word itself, then without و ب ل ال لل: "للايفون" → "ايفون". */
function forms(word: string): string[] {
  const out = [word];
  for (const prefix of ['وال', 'بال', 'لل', 'ال', 'و', 'ب', 'ل']) {
    if (word.startsWith(prefix) && word.length - prefix.length >= 3) out.push(word.slice(prefix.length));
  }
  return out;
}

function lookup<T>(table: ReadonlyMap<string, T>, word: string): T | undefined {
  for (const f of forms(word)) {
    const hit = table.get(f);
    if (hit !== undefined) return hit;
  }
  return undefined;
}

/** "S 24" → "s24", "16 e" → "16e", "1 VI" → "1vi": one model code */
function joinCode(a: string, b: string): string | undefined {
  return (/^[a-z]$/.test(a) && /^\d/.test(b)) || (/^\d{1,3}$/.test(a) && /^(?:[a-z]|i{2,3}|iv|vi{1,3})$/.test(b))
    ? a + b
    : undefined;
}

// ── Query ─────────────────────────────────────────────────────────────────────

interface Term {
  /** The word of the query, in Latin letters for a phone */
  said: string;
  /** One of these words must be in the name */
  any:  Set<string>;
  /** device: brand, series, version or model code · shop: synonyms · word: as typed */
  kind: 'device' | 'shop' | 'word';
  /** The term names a kind of product (case, screen protector…) */
  type: boolean;
  /** For a kind of product, the first words of the best names */
  best?: Set<string>;
}

export interface ParsedQuery {
  terms: Term[];
  /** The phone words in Latin letters, "iphone 16 pro max" — empty when none */
  device: string;
  /** "5g" or "4g" when the query says so: the two versions can differ in shape */
  network?: string;
}

export function parseQuery(query: string): ParsedQuery {
  let text = ` ${fold(query)} `;
  for (const [from, to] of PHRASE_RULES) text = text.replaceAll(from, to);
  const tokens = text.trim().split(' ').filter(Boolean);

  const terms: Term[] = [];
  const device: string[] = [];
  let network: string | undefined;

  const addDevice = (word: string) => {
    device.push(word);
    terms.push({ said: word, any: words(`${word} ${SAME_BRAND[word] ?? ''}`), kind: 'device', type: false });
  };
  const addShop = (said: string, { named, type, best }: ShopWord) =>
    terms.push({ said, any: named, kind: 'shop', type, best });

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];

    if (/^[45]g$/.test(token)) { network = token; continue; }

    // "اس 24" → "s24", then "s 24" and "16 e" like the names (joined below)
    const next = tokens[i + 1] ?? '';
    const letter = LETTERS.get(token);
    if (letter && /^\d/.test(next)) { addDevice(letter + tokens[++i]); continue; }
    if (token === 'اكس') { addDevice('x'); continue; }           // iPhone X

    if (!hasArabic(token) && (/^[a-z]$|\d/.test(token) || DEVICE_LATIN.has(token))) {
      const code = joinCode(token, next);
      if (code) i++;
      addDevice(code ?? token);
      continue;
    }

    const latin = lookup(DEVICES, token);
    if (latin) { addDevice(latin); continue; }

    const shop = lookup(SHOP, token);
    if (shop) { addShop(token, shop); continue; }

    if (forms(token).some(f => FILLER.has(f))) continue;

    // The word being typed: "سامسو" already means samsung
    if (i === tokens.length - 1 && token.length >= 3) {
      const phone = [...DEVICES].find(([word]) => word.startsWith(token));
      if (phone) { addDevice(phone[1]); continue; }
      const started = [...SHOP].find(([word]) => word.startsWith(token));
      if (started) { addShop(started[0], started[1]); continue; }
    }
    terms.push({ said: token, any: new Set([token]), kind: 'word', type: false });
  }
  return { terms, device: device.join(' '), network };
}

// ── Search ────────────────────────────────────────────────────────────────────

function wordsOf(name: string): string[] {
  return fold(name).split(' ').filter(Boolean);
}

/** The words of a product name, with its codes joined too: "1 V" → 1, v, 1v */
function nameWords(name: string): string[] {
  const list = wordsOf(name);
  return [...list, ...list.flatMap((w, i) => joinCode(w, list[i + 1] ?? '') ?? [])];
}

/** `prefix`: "للصدم" also matches "للصدمات" */
function matches(term: Term, names: ReadonlySet<string>, prefix: boolean): boolean {
  for (const w of term.any) if (names.has(w)) return true;
  if (!prefix) return false;
  for (const typed of term.any) for (const w of names) if (w.startsWith(typed)) return true;
  return false;
}

/** True when a name (a category, in any language) holds every word of the query. */
export function namesMatch(query: string, names: readonly string[]): boolean {
  const { terms } = parseQuery(query);
  const all = new Set(names.flatMap(nameWords).flatMap(forms));
  return terms.length > 0 && terms.every(term => matches(term, all, false));
}

const UNKNOWN_MODEL = 9;

/**
 * How far a product is from the phone asked for: 0 the exact model, 1 or more
 * another version of it (16 → 16 Pro), undefined another phone. The words
 * alone do not tell: "Ultra-fine … S24 Plus" is not for the S24 Ultra, and
 * "iPhone 14 et 15 Pro" is not for the 14 Pro.
 */
function modelDistance(
  row: SearchRow, asked: readonly Term[], tablet: boolean, prefix: boolean,
): number | undefined {
  const models = extractModels(row.name);
  if (!models.length) return UNKNOWN_MODEL;                      // computers, accessories
  const said = new Set(asked.map(t => t.said));
  let best: number | undefined;

  for (const { label, brand } of models) {
    const own = new Set(nameWords(label));
    if (!asked.every((t, i) => matches(t, own, prefix && i === asked.length - 1))) continue;
    if (!tablet && TABLET_WORDS.some(w => own.has(w))) continue;

    // "13 F" is one code, so 13 and f are not extra words next to 13f
    const joined = wordsOf(label).flatMap((w, i, list) => (joinCode(w, list[i + 1] ?? '') ? [w, list[i + 1]] : []));
    const known  = new Set([...said, ...SERIES, ...wordsOf(brand)]);
    const extra  = [...own].filter(w => !known.has(w) && !joined.includes(w) && !/^20\d\d$/.test(w)).length;
    best = Math.min(best ?? extra, extra);
  }
  return best;
}

interface SearchOptions {
  /** Suggestions while typing: "ايفون 1" lists the iPhone 13, 14, 16… */
  typing?: boolean;
}

/** Rows matching an Arabic (or mixed) query, best match first. */
export function searchRows<T extends SearchRow>(
  query: string, rows: readonly T[], { typing = false }: SearchOptions = {},
): T[] {
  const { terms, device, network } = parseQuery(query);
  if (!terms.length) return [];

  const phone     = terms.filter(t => t.kind === 'device');
  const oneModel  = /\d/.test(device) || phone.length > 1;
  const tablet    = TABLET_WORDS.some(w => terms.some(t => t.any.has(w)));
  const typeWords = new Set(terms.filter(t => t.type).flatMap(t => [...t.best ?? t.any]));
  const indexed   = rows.map(row => {
    const ar = nameWords(row.nameAr ?? '');
    const fr = nameWords(row.name);
    return { row, words: new Set([...ar.flatMap(forms), ...fr]), first: ar[0] ?? fr[0] ?? '' };
  });

  const find = (wanted: readonly Term[], prefix: boolean) => {
    const last = wanted.length - 1;
    // "ايفون 1" must not end on the iPhone 13 once the search is sent
    const loose = (t: Term) => prefix && (typing || !/\d/.test(t.said));
    const found: { row: T; rank: number[] }[] = [];

    for (const { row, words: names, first } of indexed) {
      if (!wanted.every((t, i) => matches(t, names, i === last && loose(t)))) continue;

      const distance = oneModel ? modelDistance(row, phone, tablet, wanted[last].kind === 'device' && loose(wanted[last])) : 0;
      if (distance === undefined) continue;

      const networks = network ? networkVersions(row.name).map(v => v.toLowerCase()) : [];
      if (network && networks.length && !networks.includes(network)) continue;

      found.push({
        row,
        rank: [
          distance,
          network && !networks.length ? 1 : 0,
          typeWords.size && !typeWords.has(first) ? 1 : 0,       // a case before a kit with a case
          row.inStock === false ? 1 : 0,
          -(row.sales ?? 0),
          -Number(row.id) || 0,
        ],
      });
    }
    return found;
  };

  const attempts = [terms];
  if (device) {
    const known  = terms.filter(t => t.kind !== 'word');
    const needed = terms.filter(t => t.kind === 'device' || t.type);
    if (known.length  < terms.length) attempts.push(known);
    if (needed.length < known.length) attempts.push(needed);
  }

  for (const wanted of attempts) {
    for (const prefix of [false, true]) {
      const found = find(wanted, prefix);
      if (found.length) {
        return found
          .sort((a, b) => {
            const i = a.rank.findIndex((v, k) => v !== b.rank[k]);
            return i < 0 ? 0 : a.rank[i] - b.rank[i];
          })
          .map(f => f.row);
      }
    }
  }
  return [];
}
