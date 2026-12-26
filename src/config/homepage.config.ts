/**
 * ════════════════════════════════════════════════════════════════
 *  HOMEPAGE CONFIGURATION — Remo.ma
 * ════════════════════════════════════════════════════════════════
 *
 *  Ce fichier pilote TOUTE la page d'accueil.
 *
 *  Pour ajouter un bloc de produits   → Copiez un exemple ci-dessous
 *  Pour désactiver une section        → Ajoutez  enabled: false
 *  Pour changer l'ordre              → Déplacez les blocs
 *  Pour changer couleur/titre/source  → Modifiez les champs
 *
 *  ⚠️  Seul ce fichier a besoin d'être modifié.
 * ════════════════════════════════════════════════════════════════ */

// ── Sources de produits disponibles ────────────────────────────────────────────
//
//   'best-sellers'          → Meilleures ventes WooCommerce
//   'new-arrivals'          → Derniers produits ajoutés
//   'on-sale'               → Produits en promotion
//   'featured'              → Produits marqués "vedette" dans WooCommerce
//   'category:MON-SLUG'     → Tous les produits d'une catégorie
//                               Exemple : 'category:mode', 'category:electronique'
//   'tag:MON-TAG'           → Produits avec un tag WooCommerce
//                               Exemple : 'tag:nouveaute', 'tag:exclusif'
//   'ids:1,2,3'             → Sélection manuelle par IDs WooCommerce
// ─────────────────────────────────────────────────────────────────────────────

export type ProductSource =
  | 'best-sellers'
  | 'new-arrivals'
  | 'on-sale'
  | 'featured'
  | `category:${string}`
  | `tag:${string}`
  | `ids:${string}`
  /** 'under:50' → products at 50 DH or less, best sellers first */
  | `under:${number}`;

// ── Types des sections disponibles ───────────────────────────────────────────

export type HomepageSection =
  | {
      type: 'hero';
      id: string;
      enabled?: boolean;
      /** Real products shown as tiles in the hero (claimed first → never repeated below) */
      source?: ProductSource;
      limit?: number;
    }
  | { type: 'categories';   id: string; enabled?: boolean; limit?: number }
  | { type: 'flash-deals';  id: string; enabled?: boolean; limit?: number }
  | { type: 'trust-bar';    id: string; enabled?: boolean }
  /** « dès 2 articles » box (rule and wording: lib/offers/second-item.ts) */
  | { type: 'offer';        id: string; enabled?: boolean }
  | { type: 'social-proof'; id: string; enabled?: boolean }
  | { type: 'stats';        id: string; enabled?: boolean }
  | { type: 'banners';      id: string; enabled?: boolean }
  | {
      type: 'product-grid';
      id: string;
      enabled?: boolean;
      titleFr: string;
      titleAr: string;
      /** Optional one-line subtitle under the title */
      subFr?: string;
      subAr?: string;
      source: ProductSource;
      accentColor?: string;
      limit?: number;
      showRank?: boolean;
      alwaysShowDiscount?: boolean;
      /**
       * Layout variant — controls the visual presentation:
       *  'grid'         → clean 2/3/4-col product grid, complete rows only (default look)
       *  'rail'         → horizontal scroll
       *  'ranked-grid'  → magazine grid with rank numbers
       *  'spotlight'    → 1 hero product + 2×2 grid
       */
      layoutVariant?: 'grid' | 'rail' | 'ranked-grid' | 'spotlight';
      /** Ex: '/meilleures-ventes' — le locale est ajouté automatiquement */
      href?: string;
      /** Libellé du lien quand ce n'est pas « Voir tout » */
      linkFr?: string;
      linkAr?: string;
    }
  | {
      type: 'featured-product';
      id: string;
      enabled?: boolean;
      source: ProductSource;
      titleFr?: string;
      titleAr?: string;
      tagFr?: string;
      tagAr?: string;
      accentColor?: string;
    }
  | {
      type: 'curated-collection';
      id: string;
      enabled?: boolean;
      titleFr: string;
      titleAr: string;
      tagFr?: string;
      tagAr?: string;
      source: ProductSource;
      href?: string;
    }
  | { type: 'live-orders';  id: string; enabled?: boolean }
  | { type: 'faq';          id: string; enabled?: boolean }
  | { type: 'reviews';      id: string; enabled?: boolean }
  | {
      type: 'brand-statement';
      id: string;
      enabled?: boolean;
      titleFr: string;
      titleAr: string;
      subFr?: string;
      subAr?: string;
      ctaFr?: string;
      ctaAr?: string;
      href?: string;
      variant?: 'light' | 'dark' | 'warm';
    }
  | {
      type: 'editorial-break';
      id: string;
      enabled?: boolean;
      titleFr: string;
      titleAr: string;
      subFr?: string;
      subAr?: string;
      tagFr?: string;
      tagAr?: string;
      ctaFr?: string;
      ctaAr?: string;
      href?: string;
      accentColor?: string;
      align?: 'center' | 'left';
    }
  | {
      type: 'collection-story';
      id: string;
      enabled?: boolean;
      titleFr: string;
      titleAr: string;
      subFr?: string;
      subAr?: string;
      panels: Array<{
        titleFr:  string;
        titleAr:  string;
        moodFr:   string;
        moodAr:   string;
        tagFr?:   string;
        tagAr?:   string;
        href:     string;
        gradient: string;
        accent:   string;
      }>;
    }
  | {
      type: 'subcategory-cards';
      id: string;
      enabled?: boolean;
      titleFr: string;
      titleAr: string;
      subFr?: string;
      subAr?: string;
      cards: Array<{
        titleFr:    string;
        titleAr:    string;
        subtitleFr?: string;
        subtitleAr?: string;
        href:       string;
        color:      string;
        emoji?:     string;
      }>;
    }
  | {
      type: 'ecosystem';
      id: string;
      enabled?: boolean;
      titleFr: string;
      titleAr: string;
      subFr: string;
      subAr: string;
      tagFr?: string;
      tagAr?: string;
      href?: string;
      accentColor?: string;
      source: ProductSource;
    }
  | {
      type: 'brands';
      id: string;
      enabled?: boolean;
    }
  | {
      /** Two large banners with real product photos: sub-categories of `categorySlug`, or two `departments` */
      type: 'brand-banners';
      id: string;
      enabled?: boolean;
      categorySlug?: string;
      /** Rank of the first sub-category shown (0 = biggest). The hero shows 0. */
      offset?: number;
      /** Slugs of two departments (top-level categories) */
      departments?: readonly [string, string];
      /** Pin the section to an act of the page (see lib/homepage/sectionWeights.ts) */
      act?: 1 | 2 | 3 | 4 | 5 | 6;
    }
  | {
      /**
       * Wide banner:
       *  'finder'   → "Quelle coque pour votre téléphone ?" + search + brand chips
       *  'services' → delivery by city, order tracking, buying guides
       */
      type: 'wide-banner';
      id: string;
      enabled?: boolean;
      variant: 'finder' | 'services';
      /** Parent category whose sub-categories feed the brand chips (finder) */
      categorySlug?: string;
      act?: 1 | 2 | 3 | 4 | 5 | 6;
    }
  | {
      /** Coloured banner + a row of products (e.g. "Petits prix") */
      type: 'price-block';
      id: string;
      enabled?: boolean;
      titleFr: string;
      titleAr: string;
      subFr?: string;
      subAr?: string;
      source: ProductSource;
      limit?: number;
      /** "Voir tout" target — the locale is added automatically */
      href?: string;
    }
  | {
      type: 'subcategories-strip';
      id: string;
      enabled?: boolean;
      titleFr: string;
      titleAr: string;
      subFr?: string;
      subAr?: string;
      /** Slug of the parent category whose subcategories to display */
      categorySlug: string;
    };

// ════════════════════════════════════════════════════════════════
//  CONFIGURATION DES SECTIONS
//  Modifiez, ajoutez ou supprimez des blocs librement.
// ════════════════════════════════════════════════════════════════

export const homepageSections: HomepageSection[] = [

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  //  ACTE I — IDENTITY & DISCOVERY
  //  Hero → Brand identity → Category + Brand navigation
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  // 1. Hero — light, product-first. Its photos are best sellers of the three
  //    biggest departments; the source gives the phone brands (slide 2) and a
  //    photo when the departments have none.
  { id: 'hero', type: 'hero', source: 'category:protection', limit: 1 },

  // ── Encart de l'offre « dès 2 articles » (juste sous le hero) ─────
  { id: 'offer', type: 'offer' },

  // 2. Brand manifesto — off: the hero already says who we are.
  {
    id: 'brand-manifesto',
    type: 'brand-statement',
    enabled: false,
    titleFr: 'Coques, chargeurs, audio, gaming et PC : le tech qui vous suit partout.',
    titleAr: 'أغطية، شواحن، سماعات، ألعاب وحاسوب: التقنية التي ترافقك أينما كنت.',
    subFr: 'Remo.ma, votre boutique d\'accessoires high-tech au Maroc : livraison partout, paiement à la livraison.',
    subAr: 'ريمو.ما، متجرك للإكسسوارات التقنية في المغرب: توصيل إلى كل المدن، والدفع عند الاستلام.',
    variant: 'warm',
  },

  // 3. Departments — back on 26 December 2026: 200 products now sit outside
  //    phone protection. The id is the anchor /{locale}#rayons, which the hero,
  //    the offer box and the cart link to: do not rename it.
  { id: 'rayons', type: 'categories', limit: 12 },

  // 4. Brands rail — off: it linked to brand pages without products
  //    (Tecno, Infinix). Same reason as above.
  { id: 'brands', type: 'brands', enabled: false },

  // 4b. Choose your phone — real case sub-categories with their counts
  {
    id: 'shop-by-phone',
    type: 'subcategories-strip',
    titleFr: 'Choisissez votre téléphone',
    titleAr: 'اختر هاتفك',
    subFr: 'Coques et pochettes classées par marque.',
    subAr: 'أغطية وحافظات مرتبة حسب الماركة.',
    categorySlug: 'protection',
  },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  //  ACTE II — SOCIAL PROOF & DEALS
  //  Best sellers → Trust → Real promotions
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  // 5. Best sellers — WooCommerce "popularity" (all-time sales), so no
  //    "this month" claim and no rank numbers.
  {
    id: 'best-sellers',
    type: 'product-grid',
    titleFr: 'Meilleures ventes',
    titleAr: 'الأكثر مبيعاً',
    subFr: 'Les articles les plus commandés sur Remo.ma.',
    subAr: 'المنتجات الأكثر طلباً على ريمو.ما.',
    source: 'best-sellers',
    layoutVariant: 'grid',
    // 12 fetched → 8 shown: leaves room for products already in the hero
    limit: 12,
    href: '/category/protection?sort=bestsellers',
  },

  // 5b. Brand banners — sub-categories #2 and #3 (a hero slide shows #1)
  { id: 'brand-banners', type: 'brand-banners', categorySlug: 'protection', offset: 1 },

  // 6. Trust — store guarantees from lib/geo/facts.ts. Listed before
  //    "Nouveautés" so it sits between the two product grids.
  { id: 'trust-bar', type: 'trust-bar' },

  // 7. Promotions — only real discounts, no countdown (12 fetched → 8 shown)
  { id: 'flash-deals', type: 'flash-deals', limit: 12 },

  // 7b. Petits prix — banner + products at 50 DH or less (real prices).
  //     After the promotions so discounted items stay in "Promotions".
  {
    id: 'small-prices',
    type: 'price-block',
    titleFr: 'Petits prix',
    titleAr: 'أسعار صغيرة',
    subFr: 'Des coques et accessoires à 50 DH ou moins.',
    subAr: 'أغطية وإكسسوارات بـ 50 درهماً أو أقل.',
    source: 'under:50',
    limit: 8,
    href: '/category/protection?max=50',
  },

  // 7c. Model finder — wide banner with search, after "Petits prix" (Act IV)
  { id: 'model-finder', type: 'wide-banner', variant: 'finder', categorySlug: 'protection', act: 4 },

  // 7d. Banners, second row — two other departments, around "Nouveautés" (Act V)
  { id: 'department-banners', type: 'brand-banners', departments: ['audio', 'tech-gadgets'], act: 5 },

  // 7e. Services — delivery by city, order tracking, guides — just before the FAQ
  { id: 'services', type: 'wide-banner', variant: 'services', act: 6 },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  //  ACTE III — DISCOVERY & FRESHNESS
  //  New arrivals → Protection subcategories
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  // 8. New arrivals — the latest products, whatever the brand
  {
    id: 'new-arrivals',
    type: 'product-grid',
    titleFr: 'Nouveautés',
    titleAr: 'وصل حديثاً',
    subFr: 'Les derniers articles ajoutés à la boutique.',
    subAr: 'آخر المنتجات المضافة إلى المتجر.',
    source: 'new-arrivals',
    layoutVariant: 'grid',
    // 12 fetched → 8 shown: the newest ones may already be in the hero
    limit: 12,
    // New products come from every department: the link shows them all
    href: '#rayons',
    linkFr: 'Tous les rayons',
    linkAr: 'كل الأقسام',
  },

  // 9. (moved) The protection sub-categories now open the page as
  //    "Choisissez votre téléphone" — see 4b above.

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  //  ACTE IV — BUYING SCENARIOS
  //  "What do I need for MY phone?"
  //  These sections answer buying intent, not popularity queries.
  //  Products here must NOT overlap with Best Sellers or Promotions.
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  // 10. iPhone scenario — "You have an iPhone? Here's what you need."
  //     Prerequisite: create WooCommerce tag "iphone-16" and assign to 10-15 accessories,
  //     then set enabled: true. Off for now: the tag does not exist yet.
  {
    id: 'scenario-iphone',
    type: 'product-grid',
    enabled: false,
    titleFr: 'Vous avez un iPhone ? Voici l\'essentiel.',
    titleAr: 'عندك آيفون؟ هذا ما تحتاجه.',
    source: 'tag:iphone-16',
    accentColor: '#457B9D',
    layoutVariant: 'rail',
    limit: 4,
    href: '/brand/apple',
  },

  // 11. Social proof — OFF: its numbers (50 000+ clients, 4.8/5, named
  //     testimonials, "live" purchases) were invented. Re-enable only with
  //     real WooCommerce reviews behind it.
  { id: 'social-proof', type: 'social-proof', enabled: false },

  // 12. Galaxy scenario — "Galaxy accessories: protect, charge, listen."
  //     Prerequisite: create WooCommerce tag "galaxy-s25", then set enabled: true.
  {
    id: 'scenario-galaxy',
    type: 'product-grid',
    enabled: false,
    titleFr: 'Accessoires Galaxy : protégez, chargez, écoutez.',
    titleAr: 'إكسسوارات Galaxy : احمِ، اشحن، استمع.',
    source: 'tag:galaxy-s25',
    accentColor: '#1D3557',
    layoutVariant: 'rail',
    limit: 4,
    href: '/brand/samsung',
  },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  //  ACTE V — ECOSYSTEM & CURATION
  //  Premium tech universe → Human-curated picks
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  // 13. Ecosystem banner — immersive dark tech universe
  //     Source changed from best-sellers → featured to avoid product duplication.
  //     Mark 4-6 products as "featured" in WooCommerce that are NOT in best-sellers.
  //     Off: no product is marked "featured" in WooCommerce yet.
  {
    id: 'ecosystem-tech',
    type: 'ecosystem',
    enabled: false,
    titleFr: 'L\'univers tech Remo',
    titleAr: 'عالم ريمو التقني',
    subFr: 'Smartphones, chargeurs, audio, gaming — votre setup complet, au Maroc.',
    subAr: 'هواتف، شواحن، سماعات، ألعاب — إعدادك الكامل، في المغرب.',
    tagFr: 'Tech & Mobile',
    tagAr: 'تقنية وموبايل',
    href: '/deals',
    accentColor: '#E63946',
    source: 'featured',
  },

  // 14. Weekly selection — human-curated, NOT algorithmic
  //     Update IDs weekly in WooCommerce. Each product must be unique (not in any above section).
  //     Future: add editorial micro-reviews per product.
  //     Off until products are marked "featured" in WooCommerce.
  {
    id: 'curated-weekly',
    type: 'curated-collection',
    enabled: false,
    titleFr: 'Notre sélection de la semaine',
    titleAr: 'اختيارنا لهذا الأسبوع',
    tagFr: 'Choisi par l\'équipe Remo',
    tagAr: 'اختيار فريق ريمو',
    source: 'featured',
    href: '/deals',
  },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  //  ACTE VI — TRUST & CLOSING
  //  Banners → FAQ → End
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  // 15. Promo banners — OFF: images were missing and "Jusqu'à -50%" was not
  //     backed by any real promotion.
  { id: 'banners', type: 'banners', enabled: false },

  // 16. FAQ — trust + AEO (unchanged)
  { id: 'faq', type: 'faq' },

  // ── Disabled sections ─────────────────────────────────────────────────────
  // Editorial break: removed — was filler text with no commercial value.
  // Featured product: removed — was duplicate of best-sellers[0].
  // Stats: removed — showed dubious metrics without real data source.
  // Live orders: kept disabled — requires real order feed to be trustworthy.
  // Reviews: kept disabled — can be re-enabled when real WC reviews exist.
  { id: 'live-orders', type: 'live-orders', enabled: false },
  { id: 'reviews', type: 'reviews', enabled: false },

];
