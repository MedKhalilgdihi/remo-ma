/**
 * lib/brand/voice.ts — Remo.ma Premium Brand Voice System
 * ─────────────────────────────────────────────────────────────────────────────
 * The single source of truth for all copy, vocabulary, and tone across
 * the Remo.ma commerce experience.
 *
 * Brand voice principles:
 *
 *  CONFIDENT    — We don't hedge. "Livré chez vous" not "on essaie de livrer."
 *  PERSONAL     — "votre" / "vous" / "chez vous." Always address the buyer.
 *  SPECIFIC     — Not "produits" but "la sélection du moment."
 *  TRUST-FIRST  — COD always visible. Payment anxiety is the #1 conversion blocker.
 *  PREMIUM MOROCCAN — Modern commercial French + dignified MSA Arabic.
 *                     Neither formal scolaire nor Darija pidgin.
 *  MINIMAL EXCLAMATION — Premium brands don't shout. Confidence is quiet.
 *
 * Arabic tone notes:
 *  - Use Modern Standard Arabic with light Moroccan warmth
 *  - Avoid overly formal fusha that feels cold/governmental
 *  - Avoid Darija that feels informal/untrustworthy
 *  - Lead with benefit, not feature: "يصلك" not "نوصلها"
 *
 * Usage:
 *   import { BRAND } from '@/lib/brand/voice';
 *   const label = isRTL ? BRAND.cta.addToCart.ar : BRAND.cta.addToCart.fr;
 */

import { DELIVERY_DAYS_TYPICAL as D } from '@/lib/geo/facts';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface BilingualString {
  fr: string;
  ar: string;
}

export type BrandContext =
  | 'homepage'
  | 'product'
  | 'cart'
  | 'checkout'
  | 'category'
  | 'trust'
  | 'editorial';

// ── CTA Vocabulary ─────────────────────────────────────────────────────────────
//
// Hierarchy of commercial intent (low → high):
//  explore → discover → add → buy → order
//
// Each CTA has a primary and alternate — use primary by default,
// alternate for repeated exposure (avoid copy fatigue).

export const CTA = {
  // ── Commerce actions ──

  addToCart: {
    fr:  'Ajouter au panier',
    ar:  'أضف للسلة',
  } satisfies BilingualString,

  addToCartAlt: {
    fr:  'Je le veux',
    ar:  'أريده',
  } satisfies BilingualString,

  buyNow: {
    fr:  'Commander maintenant',
    ar:  'اشتري الآن',
  } satisfies BilingualString,

  buyNowAlt: {
    fr:  'Obtenir le mien',
    ar:  'احصل عليه',
  } satisfies BilingualString,

  quickBuy: {
    fr:  'Achat rapide',
    ar:  'شراء سريع',
  } satisfies BilingualString,

  // ── Navigation & discovery ──

  viewAll: {
    fr:  'Voir toute la collection',
    ar:  'استعرض كامل المجموعة',
  } satisfies BilingualString,

  viewAllShort: {
    fr:  'Voir tout',
    ar:  'كل المنتجات',
  } satisfies BilingualString,

  explore: {
    fr:  'Explorer',
    ar:  'استكشاف',
  } satisfies BilingualString,

  discover: {
    fr:  'Decouvrir la selection',
    ar:  'اكتشف المجموعة',
  } satisfies BilingualString,

  shopNow: {
    fr:  'Profiter de l\'offre',
    ar:  'اغتنم الفرصة',
  } satisfies BilingualString,

  seeDeals: {
    fr:  'Voir les meilleures offres',
    ar:  'شاهد أفضل العروض',
  } satisfies BilingualString,

  // ── Cart & checkout ──

  goToCart: {
    fr:  'Voir mon panier',
    ar:  'عرض سلتي',
  } satisfies BilingualString,

  continueToCheckout: {
    fr:  'Finaliser ma commande',
    ar:  'إتمام الطلب',
  } satisfies BilingualString,

  placeOrder: {
    fr:  'Confirmer ma commande',
    ar:  'تاكيد الطلب',
  } satisfies BilingualString,

  // ── Search ──

  search: {
    fr:  'Chercher une coque, un chargeur, des écouteurs…',
    ar:  'ابحث عن غطاء، شاحن، سماعات…',
  } satisfies BilingualString,

  // ── States ──

  added: {
    fr:  'Ajoute !',
    ar:  'تمت الإضافة',
  } satisfies BilingualString,

  soldOut: {
    fr:  'Rupture de stock',
    ar:  'نفذ المخزون',
  } satisfies BilingualString,

  notify: {
    fr:  'Me prevenir quand disponible',
    ar:  'ابلغني حين يتوفر',
  } satisfies BilingualString,
} as const;

// ── Trust Vocabulary ──────────────────────────────────────────────────────────
//
// Moroccan buyer anxieties (research-backed priority):
//  1. "Is this site real / will the product arrive?"
//  2. "Can I pay at delivery?"
//  3. "What if I don't like it?"
//  4. "Is my card/money safe?"

export const TRUST = {
  // ── Primary signals (shown everywhere) ──

  cod: {
    short: { fr: 'Paiement a la livraison', ar: 'الدفع عند الاستلام' },
    long:  { fr: 'Payez uniquement a la reception de votre colis — toujours.', ar: 'ادفع فقط عند استلام طردك — دائماً.' },
    tag:   { fr: 'COD disponible', ar: 'الدفع عند الوصول' },
  },

  delivery: {
    short: { fr: `Livraison ${D.min}–${D.max} jours`, ar: `توصيل خلال ${D.min}–${D.max} أيام` },
    long:  { fr: 'Livraison partout au Maroc.', ar: 'توصيل إلى جميع أنحاء المغرب.' },
    tag:   { fr: 'Partout au Maroc', ar: 'لكل المغرب' },
  },

  returns: {
    short: { fr: 'Retour sous 7 jours', ar: 'إرجاع خلال 7 أيام' },
    long:  { fr: 'Un produit ne convient pas ? Retour gratuit sous 7 jours, s\'il n\'a pas été utilisé et qu\'il est complet.', ar: 'منتج لا يناسبك؟ إرجاع مجاني خلال 7 أيام إذا لم يُستعمل وكان كاملاً.' },
    tag:   { fr: 'Retour simple', ar: 'إرجاع بسيط' },
  },

  secure: {
    short: { fr: 'Site sécurisé', ar: 'موقع آمن' },
    long:  { fr: 'Connexion chiffrée (HTTPS).', ar: 'اتصال مشفر (HTTPS).' },
    tag:   { fr: 'HTTPS', ar: 'HTTPS' },
  },

  authentic: {
    short: { fr: 'Compatibilité indiquée', ar: 'التوافق مذكور' },
    long:  { fr: 'Chaque fiche indique le modèle de téléphone compatible.', ar: 'كل صفحة منتج تذكر طراز الهاتف المتوافق.' },
    tag:   { fr: 'Compatibilité claire', ar: 'توافق واضح' },
  },

  support: {
    short: { fr: 'Contact par email', ar: 'تواصل عبر البريد' },
    long:  { fr: 'Écrivez-nous à contact@remo.ma.', ar: 'راسلنا على contact@remo.ma.' },
    tag:   { fr: 'À votre écoute', ar: 'في خدمتك' },
  },

  // ── Compound trust statements ──

  manifesto: {
    fr: 'Selectionne. Verifie. Livre.',
    ar: 'مختار. موثوق. مُسلَّم.',
  } satisfies BilingualString,

  guarantee: {
    fr: 'Satisfait ou rembourse — sans condition.',
    ar: 'راضٍ أو مستردّ — بدون شروط.',
  } satisfies BilingualString,

  moroccoPride: {
    fr: 'Le meilleur du monde, livre au Maroc.',
    ar: 'أفضل ما في العالم، يصل إلى المغرب.',
  } satisfies BilingualString,
} as const;

// ── Section Titles & Headlines ─────────────────────────────────────────────────
//
// Premium tone: evocative without being hyperbolic.
// Avoid: "MEGA SOLDES", "SUPER PROMO", "INCROYABLE"
// Use:   specific, confident, human titles

export const COPY = {
  // ── Homepage hero ──

  hero: {
    headline: {
      fr: 'Le meilleur du monde, livre au Maroc.',
      ar: 'أفضل ما في العالم، يصلك في المغرب.',
    },
    subheadline: {
      fr: `Accessoires pour téléphone, PC, audio et gaming. Paiement à la livraison. Livraison en ${D.min} à ${D.max} jours.`,
      ar: `إكسسوارات للهاتف والحاسوب والصوت والألعاب — الدفع عند الاستلام — توصيل خلال ${D.min} إلى ${D.max} أيام.`,
    },
    badge: {
      fr: 'Livraison au Maroc',
      ar: 'توصيل في المغرب',
    },
  },

  // ── Section titles ──

  sections: {
    bestSellers: {
      fr: 'Ce que tout le Maroc adopte',
      ar: 'ما يختاره كل المغرب',
    },
    newArrivals: {
      fr: 'Tout juste selectionne',
      ar: 'وصل حديثاً',
    },
    flashDeals: {
      fr: 'Offres du moment',
      ar: 'عروض اليوم',
    },
    featured: {
      fr: 'La selection du moment',
      ar: 'مختارات اللحظة',
    },
    trending: {
      fr: 'Tendance en ce moment',
      ar: 'ما يتحدث عنه الجميع',
    },
    editorial: {
      fr: 'Les coups de coeur',
      ar: 'الاختيارات الخاصة',
    },
    ecosystem: {
      fr: 'Complete votre univers',
      ar: 'أكمل تجربتك',
    },
    categories: {
      fr: 'Explorez nos univers',
      ar: 'استكشف عوالمنا',
    },
  },

  // ── Product page ──

  product: {
    addedToCart: {
      fr: 'Produit ajoute au panier',
      ar: 'تمت إضافة المنتج للسلة',
    },
    viewCart: {
      fr: 'Voir mon panier',
      ar: 'عرض سلتي',
    },
    deliveryEstimate: {
      fr: `Livré en ${D.min} à ${D.max} jours`,
      ar: `يصلك خلال ${D.min} إلى ${D.max} أيام`,
    },
    codLabel: {
      fr: 'Paiement a la reception',
      ar: 'الدفع عند الاستلام',
    },
    lowStock: {
      fr: (n: number) => n === 1 ? 'Derniere piece disponible' : `Plus que ${n} en stock`,
      ar: (n: number) => n === 1 ? 'آخر قطعة' : `آخر ${n} قطع`,
    },
    reviews: {
      fr: (n: number) => `${n} avis clients`,
      ar: (n: number) => `${n} تقييم`,
    },
  },

  // ── Cart ──

  cart: {
    empty: {
      fr: 'Votre panier est vide — explorez nos selections.',
      ar: 'سلتك فارغة — استكشف مجموعاتنا.',
    },
    total: {
      fr: 'Total de ma commande',
      ar: 'مجموع طلبي',
    },
    shipping: {
      fr: 'Livraison',
      ar: 'التوصيل',
    },
    freeShipping: {
      fr: 'Livraison offerte',
      ar: 'توصيل مجاني',
    },
  },

  // ── Urgency micro-copy ──

  urgency: {
    lastUnits: {
      fr: 'Derniere chance',
      ar: 'فرصة أخيرة',
    },
    trending: {
      fr: 'Produit tres demande',
      ar: 'منتج مطلوب جداً',
    },
    dealEnding: {
      fr: 'Offre limitee',
      ar: 'عرض محدود',
    },
    viewersNow: {
      fr: (n: number) => `${n} personnes regardent`,
      ar: (n: number) => `${n} أشخاص يتصفحون`,
    },
  },

  // ── Brand manifesto ──

  brand: {
    tagline: {
      fr: 'Remo.ma — Selectionne pour vous.',
      ar: 'ريمو — مختار لك بعناية.',
    },
    promise: {
      fr: 'Chaque produit porte notre engagement : authentique, livre, garanti.',
      ar: 'كل منتج يحمل وعدنا: أصيل، مُسلَّم، مضمون.',
    },
    mission: {
      fr: 'Nous selectionons le meilleur du marche mondial et le livrons au Maroc.',
      ar: 'نختار أفضل ما يقدمه السوق العالمي ونوصله إلى المغرب.',
    },
    social: {
      fr: '+50 000 Marocains font confiance a Remo.ma',
      ar: 'أكثر من 50 000 مغربي يثقون بريمو',
    },
  },

  // ── Error & empty states ──

  empty: {
    search: {
      fr: 'Aucun resultat — essayez avec d\'autres mots.',
      ar: 'لا توجد نتائج — جرّب كلمات مختلفة.',
    },
    category: {
      fr: 'Cette categorie est en cours de preparation.',
      ar: 'هذا القسم تحت الإعداد.',
    },
    wishlist: {
      fr: 'Votre liste de favoris est vide.',
      ar: 'قائمة أمنياتك فارغة.',
    },
  },
} as const;

// ── Convenience resolver ──────────────────────────────────────────────────────

/**
 * Resolve a bilingual string based on locale.
 * @example
 *   voice(CTA.addToCart, locale) // → "Ajouter au panier" or "أضف للسلة"
 */
export function voice(str: BilingualString, locale: string): string {
  return locale === 'ar' ? str.ar : str.fr;
}

// ── Unified BRAND export ──────────────────────────────────────────────────────

export const BRAND = {
  cta:   CTA,
  trust: TRUST,
  copy:  COPY,
  voice,
} as const;
