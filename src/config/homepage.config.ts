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
  | `ids:${string}`;

// ── Types des sections disponibles ───────────────────────────────────────────

export type HomepageSection =
  | { type: 'hero';         id: string; enabled?: boolean }
  | { type: 'categories';   id: string; enabled?: boolean; limit?: number }
  | { type: 'flash-deals';  id: string; enabled?: boolean; limit?: number }
  | { type: 'trust-bar';    id: string; enabled?: boolean }
  | { type: 'social-proof'; id: string; enabled?: boolean }
  | { type: 'stats';        id: string; enabled?: boolean }
  | { type: 'banners';      id: string; enabled?: boolean }
  | {
      type: 'product-grid';
      id: string;
      enabled?: boolean;
      titleFr: string;
      titleAr: string;
      source: ProductSource;
      accentColor?: string;
      limit?: number;
      showRank?: boolean;
      alwaysShowDiscount?: boolean;
      /**
       * Layout variant — controls the visual presentation:
       *  'rail'         → horizontal scroll (default, classic)
       *  'ranked-grid'  → 2/3/4-col magazine grid with rank numbers (best for best-sellers)
       *  'spotlight'    → 1 hero product + 2×2 grid (best for new arrivals)
       */
      layoutVariant?: 'rail' | 'ranked-grid' | 'spotlight';
      /** Ex: '/meilleures-ventes' — le locale est ajouté automatiquement */
      href?: string;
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

  // 1. Hero — cinematic full-bleed entry
  { id: 'hero', type: 'hero' },

  // 2. Brand manifesto — tech-first identity, not generic inspiration
  {
    id: 'brand-manifesto',
    type: 'brand-statement',
    titleFr: 'Coques, chargeurs, audio : le tech qui vous suit partout.',
    titleAr: 'أغطية، شواحن، سماعات : التقنية التي ترافقك أينما كنت.',
    subFr: 'Remo.ma est votre spécialiste accessoires mobile au Maroc. Samsung, Apple, Xiaomi — livraison 2-4 jours, paiement à la livraison.',
    subAr: 'ريمو.ما متجرك المتخصص في إكسسوارات الموبايل بالمغرب. سامسونج، آبل، شاومي — توصيل 2-4 أيام، الدفع عند الاستلام.',
    variant: 'warm',
  },

  // 3. Categories — discovery entry point
  { id: 'categories', type: 'categories', limit: 12 },

  // 4. Brands rail — brand-based navigation (Apple, Samsung, Xiaomi, etc.)
  { id: 'brands', type: 'brands' },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  //  ACTE II — SOCIAL PROOF & DEALS
  //  Best sellers → Trust → Real promotions
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  // 5. Best sellers — ranked grid, 8 products (was 12), credible title
  {
    id: 'best-sellers',
    type: 'product-grid',
    titleFr: 'Les plus vendus ce mois',
    titleAr: 'الأكثر مبيعاً هذا الشهر',
    source: 'best-sellers',
    accentColor: '#E63946',
    layoutVariant: 'ranked-grid',
    showRank: true,
    limit: 8,
    href: '/meilleures-ventes',
  },

  // 6. Trust bar — COD + livraison + retour (unchanged)
  { id: 'trust-bar', type: 'trust-bar' },

  // 7. Promotions — real discounts, 6 products (was 12), honest framing
  { id: 'flash-deals', type: 'flash-deals', limit: 6 },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  //  ACTE III — DISCOVERY & FRESHNESS
  //  New arrivals → Protection subcategories
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  // 8. New arrivals — spotlight layout, 6 products, brand-specific title
  {
    id: 'new-arrivals',
    type: 'product-grid',
    titleFr: 'Nouveautés Samsung & Apple',
    titleAr: 'جديد سامسونج وآبل',
    source: 'new-arrivals',
    accentColor: '#2D9A60',
    layoutVariant: 'spotlight',
    limit: 6,
    href: '/nouveautes',
  },

  // 9. Subcategories strip — protection buying intent
  {
    id: 'collection-story',
    type: 'subcategories-strip',
    titleFr: 'Protégez votre téléphone',
    titleAr: 'احمِ هاتفك بالأسلوب',
    subFr: 'Coques, pochettes, verres trempés — trouvez ce qu\'il vous faut.',
    subAr: 'أغطية، محافظ، زجاج مقوّى — اختر ما يناسبك.',
    categorySlug: 'protection',
  },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  //  ACTE IV — BUYING SCENARIOS
  //  "What do I need for MY phone?"
  //  These sections answer buying intent, not popularity queries.
  //  Products here must NOT overlap with Best Sellers or Promotions.
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  // 10. iPhone scenario — "You have an iPhone? Here's what you need."
  //     Prerequisite: create WooCommerce tag "iphone-16" and assign to 10-15 accessories.
  //     If tag doesn't exist yet, this section will show empty — harmless.
  {
    id: 'scenario-iphone',
    type: 'product-grid',
    titleFr: 'Vous avez un iPhone ? Voici l\'essentiel.',
    titleAr: 'عندك آيفون؟ هذا ما تحتاجه.',
    source: 'tag:iphone-16',
    accentColor: '#457B9D',
    layoutVariant: 'rail',
    limit: 4,
    href: '/brand/apple',
  },

  // 11. Social proof — testimonials (unchanged)
  { id: 'social-proof', type: 'social-proof' },

  // 12. Galaxy scenario — "Galaxy accessories: protect, charge, listen."
  //     Prerequisite: create WooCommerce tag "galaxy-s25" and assign to 10-15 accessories.
  {
    id: 'scenario-galaxy',
    type: 'product-grid',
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
  {
    id: 'ecosystem-tech',
    type: 'ecosystem',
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
  {
    id: 'curated-weekly',
    type: 'curated-collection',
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

  // 15. Promo banners — final CTA
  { id: 'banners', type: 'banners' },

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
