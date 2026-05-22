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
    };

// ════════════════════════════════════════════════════════════════
//  CONFIGURATION DES SECTIONS
//  Modifiez, ajoutez ou supprimez des blocs librement.
// ════════════════════════════════════════════════════════════════

export const homepageSections: HomepageSection[] = [

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  //  ACTE I — ENTREE CINEMATIQUE
  //  Ton: dark premium → discovery
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  // 1. Hero — cinematic full-bleed entry
  { id: 'hero', type: 'hero' },

  // 2. Brand statement — palette reset, brand voice
  {
    id: 'brand-manifesto',
    type: 'brand-statement',
    titleFr: "Le meilleur du Maroc, livré chez vous.",
    titleAr: 'أفضل ما في المغرب، يصلك أينما كنت.',
    subFr: 'Des milliers de produits premium. Livraison rapide partout au Maroc. Paiement à la livraison.',
    subAr: 'آلاف المنتجات المميزة — توصيل سريع لكل مكان في المغرب — دفع عند الاستلام.',
    variant: 'warm',
  },

  // 3. Univers — category discovery
  { id: 'categories', type: 'categories', limit: 12 },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  //  ACTE II — URGENCE & COMMERCE
  //  Ton: deals → trust → ranked authority
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  // 3. Flash deals — urgency + limited time
  { id: 'flash-deals', type: 'flash-deals', limit: 12 },

  // 4. Trust bar — reassurance anchor
  { id: 'trust-bar', type: 'trust-bar' },

  // 5. Best sellers — ranked grid (social proof via numbers)
  {
    id: 'best-sellers',
    type: 'product-grid',
    titleFr: "Ce que tout le Maroc s'arrache",
    titleAr: 'ما يشتريه الجميع',
    source: 'best-sellers',
    accentColor: '#E63946',
    layoutVariant: 'ranked-grid',
    showRank: true,
    limit: 12,
    href: '/meilleures-ventes',
  },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  //  ACTE III — NOUVELLES ARRIVEES
  //  Ton: discovery + aspiration
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  // 6. Editorial break — dark cinematic interruption
  {
    id: 'editorial-1',
    type: 'editorial-break',
    titleFr: "Chaque produit, une promesse tenue.",
    titleAr: 'كل منتج وعد، وكل وعد نفيه.',
    subFr: 'Remo.ma — sélectionné, testé, livré.',
    subAr: 'ريمو — مختار بعناية، مجرّب، مُسلّم.',
    tagFr: 'Notre engagement',
    tagAr: 'تعهدنا',
    ctaFr: 'Voir tous les produits',
    ctaAr: 'استعرض كل المنتجات',
    href: '/fr/search',
    accentColor: '#E63946',
    align: 'center',
  },

  // 7. New arrivals — spotlight layout (1 hero + 2x2)
  {
    id: 'new-arrivals',
    type: 'product-grid',
    titleFr: 'Tout juste arrivé',
    titleAr: 'وصل للتو',
    source: 'new-arrivals',
    accentColor: '#2D9A60',
    layoutVariant: 'spotlight',
    limit: 5,
    href: '/nouveautes',
  },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  //  ACTE IV — PREUVE SOCIALE & CONFIANCE
  //  Ton: human testimonials → live activity → authority
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  // 8. Collection story — 3-panel lifestyle narrative
  {
    id: 'collection-story',
    type: 'collection-story',
    titleFr: 'Des univers conçus pour vous',
    titleAr: 'عوالم صُمّمت خصيصاً لك',
    subFr: 'Explorez nos sélections par style de vie.',
    subAr: 'اكتشف تشكيلاتنا حسب أسلوب حياتك.',
    panels: [
      {
        titleFr: 'Tech & Mobilité',
        titleAr: 'التقنية والتنقل',
        moodFr: 'Smartphones, laptops, audio — rester connecté, partout.',
        moodAr: 'هواتف، حواسيب، صوت — ابقَ متصلاً دائماً.',
        tagFr: 'Univers Tech',
        tagAr: 'عالم التقنية',
        href: '/fr/electronique',
        gradient: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f2744 100%)',
        accent: '#3B82F6',
      },
      {
        titleFr: 'Maison & Confort',
        titleAr: 'المنزل والراحة',
        moodFr: "Déco, cuisine, linge — créez l'intérieur dont vous rêvez.",
        moodAr: 'ديكور، مطبخ، منسوجات — اصنع بيتك كما تحلم.',
        tagFr: 'Art de vivre',
        tagAr: 'جمال البيت',
        href: '/fr/maison',
        gradient: 'linear-gradient(135deg, #1a0f0a 0%, #3d2008 50%, #5c3010 100%)',
        accent: '#C4892A',
      },
      {
        titleFr: 'Mode & Style',
        titleAr: 'الموضة والأناقة',
        moodFr: 'Vêtements, chaussures, accessoires — votre style, affirmé.',
        moodAr: 'ملابس، أحذية، إكسسوارات — أسلوبك، واضحاً.',
        tagFr: 'Élégance',
        tagAr: 'الأناقة',
        href: '/fr/mode',
        gradient: 'linear-gradient(135deg, #1a0a1a 0%, #3d1040 50%, #1a0a2e 100%)',
        accent: '#A855F7',
      },
    ],
  },

  // 9. Social proof — testimonials section
  { id: 'social-proof', type: 'social-proof' },

  // 8. Live orders — disabled
  { id: 'live-orders', type: 'live-orders', enabled: false },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  //  ACTE V — PROFONDEUR EDITORIALE
  //  Ton: featured product spotlight
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  // 9. Featured editorial — cinematic split product story
  {
    id: 'featured-editorial',
    type: 'featured-product',
    source: 'best-sellers',
    titleFr: 'Le produit dont on ne peut plus se passer',
    titleAr: 'منتج لا غنى عنه',
    tagFr: 'Coup de cœur Remo',
    tagAr: 'اختيار ريمو',
    accentColor: '#E63946',
  },

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  //  ACTE VI — CURATION & CLOTURE
  //  Ton: editorial picks → brand stats → promo finale
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  // 10. Ecosystem banner — immersive dark tech universe
  {
    id: 'ecosystem-tech',
    type: 'ecosystem',
    titleFr: 'Connectez votre quotidien',
    titleAr: 'اجعل حياتك أكثر ذكاء',
    subFr: 'Smartphones, laptops, accessoires — les meilleures marques, sélectionnées pour vous.',
    subAr: 'هواتف، حواسيب، إكسسوارات — أفضل الماركات، مختارة لك.',
    tagFr: 'Tech & Mobile',
    tagAr: 'عالم التقنية',
    href: '/electronique',
    accentColor: '#E63946',
    source: 'best-sellers',
  },

  // 11. Curated collection — asymmetric editorial picks (1 hero + 2 stack)
  {
    id: 'curated-weekly',
    type: 'curated-collection',
    titleFr: 'Les coups de cœur du moment',
    titleAr: 'مختارات لا تفوت',
    tagFr: 'Éditorial',
    tagAr: 'اختيار خاص',
    source: 'on-sale',
    href: '/promotions',
  },

  // 11. Stats — dark authority band
  { id: 'stats', type: 'stats' },

  // 12. Promo banners — final call-to-action
  { id: 'banners', type: 'banners' },

  // 13. FAQ — visible Q&A for AEO + user trust
  { id: 'faq', type: 'faq' },

  // 14. Reviews — customer voice (end of page)
  { id: 'reviews', type: 'reviews', enabled: false },

];
