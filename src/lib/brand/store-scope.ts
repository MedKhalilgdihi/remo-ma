/**
 * lib/brand/store-scope.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * What Remo.ma sells, said once. Page titles, the hero, the footer, the
 * structured data, llms.txt, agents.md, the MCP server and the FAQ all read
 * their description of the shop from here.
 *
 * Why: until 26 December 2026 the site called itself a phone case shop. The
 * catalogue then grew to 1027 products, 200 of them outside phone protection
 * (chargers, cables, adapters, earphones, stands, photo lights, controllers,
 * hubs, dashcams), and search and answer engines quote one description per shop.
 *
 * Rules for editing:
 * - A field is listed only when the shop holds several products of it. No
 *   phones, laptops or tablets: the shop sells what goes with them.
 * - Cases stay first: they are four products out of five and what most
 *   visitors search for.
 *
 * Pure data and functions, safe in server and client components.
 */

export type ScopeLocale = 'fr' | 'ar';

interface StoreField {
  /** In a sentence, after "boutique d'accessoires high-tech :" */
  fr: string;
  ar: string;
  /** One or two words, for short lists */
  shortFr: string;
  shortAr: string;
}

/** Fields the shop sells in, biggest first (products in stock, December 2026). */
export const STORE_FIELDS: readonly StoreField[] = [
  { fr: 'coques et protections pour téléphones et tablettes', ar: 'أغطية وحماية للهواتف والأجهزة اللوحية', shortFr: 'coques',      shortAr: 'أغطية' },
  { fr: 'chargeurs, câbles et adaptateurs',                   ar: 'شواحن وكابلات ومحولات',                 shortFr: 'chargeurs',   shortAr: 'شواحن' },
  { fr: 'écouteurs et casques',                               ar: 'سماعات',                                shortFr: 'écouteurs',   shortAr: 'سماعات' },
  { fr: 'supports, trépieds et éclairage photo',              ar: 'حوامل وإضاءة للتصوير',                  shortFr: 'supports',    shortAr: 'حوامل' },
  { fr: 'accessoires gaming',                                 ar: 'إكسسوارات الألعاب',                     shortFr: 'gaming',      shortAr: 'ألعاب' },
  { fr: 'accessoires PC et réseau',                           ar: 'إكسسوارات الحاسوب والشبكة',             shortFr: 'PC',          shortAr: 'حاسوب' },
  { fr: 'accessoires voiture',                                ar: 'إكسسوارات السيارة',                     shortFr: 'voiture',     shortAr: 'سيارة' },
];

const loc = (locale: string): ScopeLocale => (locale === 'ar' ? 'ar' : 'fr');

/** "a, b et c" / «أ، ب وج» */
function join(items: readonly string[], locale: ScopeLocale): string {
  if (items.length <= 1) return items[0] ?? '';
  const last = items[items.length - 1];
  return locale === 'ar'
    ? `${items.slice(0, -1).join('، ')} و${last}`
    : `${items.slice(0, -1).join(', ')} et ${last}`;
}

/** Every field in one phrase: "coques et protections…, chargeurs…, et accessoires voiture". */
export function storeFieldsPhrase(locale: string): string {
  const l = loc(locale);
  return join(STORE_FIELDS.map(f => f[l]), l);
}

/** What the shop is, without its name and without a full stop. */
export function storeKind(locale: string): string {
  return loc(locale) === 'ar'
    ? 'متجر إلكتروني مغربي لإكسسوارات الهاتف والحاسوب والتقنية'
    : 'boutique en ligne marocaine d’accessoires high-tech';
}

/** Title of the homepage, also the default title and the share card's name. */
export function storeTitle(locale: string): string {
  return loc(locale) === 'ar'
    ? 'Remo.ma — إكسسوارات الهاتف والحاسوب والألعاب في المغرب'
    : 'Remo.ma — Accessoires high-tech au Maroc : coques, audio, PC';
}

/** <h1> of the homepage. */
export function storeHeadline(locale: string): string {
  return loc(locale) === 'ar'
    ? 'إكسسوارات للهاتف والحاسوب والصوت والألعاب'
    : 'Accessoires téléphone, PC, audio et gaming';
}

/** What is sold, short enough to open a meta description (offer and delivery follow it). */
export function storeRangeShort(locale: string): string {
  return loc(locale) === 'ar'
    ? 'أغطية، شواحن، كابلات، سماعات، حوامل وإكسسوارات الألعاب والحاسوب والسيارة.'
    : 'Coques, chargeurs, câbles, écouteurs, supports, gaming, PC et voiture.';
}

/** The definition answer engines can quote: what the shop is and what it sells. */
export function storeDefinition(locale: string): string {
  return loc(locale) === 'ar'
    ? `ريمو.ما ${storeKind('ar')}: ${storeFieldsPhrase('ar')}.`
    : `Remo.ma est une ${storeKind('fr')} : ${storeFieldsPhrase('fr')}.`;
}

/** Subjects for schema.org `knowsAbout`. */
export function storeTopics(locale: string): string[] {
  const l = loc(locale);
  return STORE_FIELDS.map(f => f[l]).map(s => (l === 'fr' ? s.charAt(0).toUpperCase() + s.slice(1) : s));
}

/** For agents that read English (MCP and WebMCP tool descriptions). */
export const STORE_SCOPE_EN =
  'phone and tablet cases, screen protectors, chargers, cables, adapters, earphones and headsets, ' +
  'phone stands, photo lights, gaming, PC, network and car accessories';
