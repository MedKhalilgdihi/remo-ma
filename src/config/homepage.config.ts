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
  | { type: 'reviews';      id: string; enabled?: boolean };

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

  // 2. Univers — category discovery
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

  // 6. New arrivals — spotlight layout (1 hero + 2x2)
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

  // 7. Social proof — testimonials section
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

  // 10. Curated collection — asymmetric editorial picks (1 hero + 2 stack)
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

  // 13. Reviews — customer voice (end of page)
  { id: 'reviews', type: 'reviews' },

];
