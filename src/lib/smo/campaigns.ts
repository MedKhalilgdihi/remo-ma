/**
 * SMO — Campaign Collection Data Layer
 *
 * Defines seasonal & evergreen campaign collections for Remo.ma.
 * Each campaign maps to: /collection/[slug]
 *
 * Campaigns are social-first — designed to convert traffic from:
 *   Instagram Stories, TikTok bio links, Facebook posts, WhatsApp groups.
 *
 * Adding a campaign:
 *   1. Add entry to CAMPAIGNS array
 *   2. Create static banners in /public/campaigns/[slug]/
 *   3. Update sitemap
 */

export interface Campaign {
  slug:        string;
  emoji:       string;
  nameFr:      string;
  nameAr:      string;
  taglineFr:   string;
  taglineAr:   string;
  descFr:      string;
  descAr:      string;
  /** Accent color for OG image + page theme */
  color:       string;
  /** Secondary gradient color */
  colorSecondary: string;
  /** WooCommerce tag or category slugs to feature */
  wooTags:     string[];
  /** Discount badge to show (e.g. "-30%", "jusqu'à -50%") */
  discountBadgeFr?: string;
  discountBadgeAr?: string;
  /** ISO date range — null means evergreen */
  startDate?:  string;
  endDate?:    string;
  /** SEO */
  metaTitleFr: string;
  metaTitleAr: string;
  metaDescFr:  string;
  metaDescAr:  string;
  /** Social hashtags */
  hashtags:    string[];
  priority:    number;  // sitemap priority
}

export const CAMPAIGNS: Campaign[] = [
  {
    slug:            'ramadan',
    emoji:           '🌙',
    nameFr:          'Offres Ramadan',
    nameAr:          'عروض رمضان',
    taglineFr:       "Les meilleures offres pour un Ramadan béni",
    taglineAr:       'أفضل العروض لرمضان مبارك',
    descFr:          "Profitez de réductions exceptionnelles pendant le mois sacré. Livraison rapide partout au Maroc, paiement à la livraison.",
    descAr:          'استمتعوا بتخفيضات استثنائية خلال الشهر الفضيل. توصيل سريع لجميع مدن المغرب، الدفع عند الاستلام.',
    color:           '#8B5CF6',
    colorSecondary:  '#D97706',
    wooTags:         ['ramadan', 'promotion', 'soldes'],
    discountBadgeFr: 'jusqu\'à -40%',
    discountBadgeAr: 'حتى 40% خصم',
    metaTitleFr:     'Offres Ramadan 2025 — Remo.ma | Jusqu\'à -40%',
    metaTitleAr:     'عروض رمضان 2025 — Remo.ma | حتى 40% خصم',
    metaDescFr:      'Découvrez nos meilleures offres Ramadan : smartphones, coques, chargeurs, écouteurs. Livraison rapide au Maroc, paiement à la livraison.',
    metaDescAr:      'اكتشفوا أفضل عروض رمضان: إلكترونيات، أزياء، منزل. توصيل سريع في المغرب، الدفع عند الاستلام متاح.',
    hashtags:        ['#RamadanMaroc', '#عروض_رمضان', '#رمضان_كريم', '#Remo_ma', '#MarocShopping'],
    priority:        0.90,
  },
  {
    slug:            'black-friday',
    emoji:           '🖤',
    nameFr:          'Black Friday',
    nameAr:          'الجمعة السوداء',
    taglineFr:       "Les prix les plus bas de l'année — Une journée seulement",
    taglineAr:       'أدنى أسعار العام — ليوم واحد فقط',
    descFr:          "Black Friday Remo.ma : des centaines de produits soldés jusqu'à -70%. Ne manquez pas cette occasion unique.",
    descAr:          'الجمعة السوداء Remo.ma: مئات المنتجات بخصومات تصل إلى 70%. لا تفوّتوا هذه الفرصة الاستثنائية.',
    color:           '#0F172A',
    colorSecondary:  '#E63946',
    wooTags:         ['black-friday', 'promotion', 'soldes'],
    discountBadgeFr: 'jusqu\'à -70%',
    discountBadgeAr: 'حتى 70% خصم',
    metaTitleFr:     'Black Friday Maroc 2025 — Remo.ma | Jusqu\'à -70%',
    metaTitleAr:     'الجمعة السوداء المغرب 2025 — Remo.ma | حتى 70% خصم',
    metaDescFr:      'Black Friday au Maroc : les meilleures offres smartphones, accessoires tech, gaming. Livraison rapide, paiement à la livraison.',
    metaDescAr:      'الجمعة السوداء في المغرب: أفضل عروض الإلكترونيات والأزياء والمنزل. توصيل سريع، الدفع عند الاستلام.',
    hashtags:        ['#BlackFridayMaroc', '#JumaaAlsawda', '#Remo_ma', '#Soldes', '#خصومات'],
    priority:        0.92,
  },
  {
    slug:            'rentree-scolaire',
    emoji:           '📚',
    nameFr:          'Rentrée Scolaire',
    nameAr:          'العودة إلى المدرسة',
    taglineFr:       "Tout pour une rentrée réussie — PC, tablettes, fournitures",
    taglineAr:       'كل ما تحتاجون للعودة بنجاح — حواسيب، تابلت، لوازم',
    descFr:          "Préparez la rentrée scolaire avec les meilleurs tarifs : ordinateurs portables, tablettes, calculatrices et accessoires.",
    descAr:          'استعدوا للعودة المدرسية بأفضل الأسعار: حواسيب محمولة، تابلت، آلات حاسبة وملحقات.',
    color:           '#2563EB',
    colorSecondary:  '#059669',
    wooTags:         ['rentree', 'laptops', 'tablettes', 'informatique'],
    discountBadgeFr: '-20% sur l\'informatique',
    discountBadgeAr: '20% خصم على الإعلاميات',
    metaTitleFr:     'Rentrée Scolaire 2025 Maroc — PC, Tablettes | Remo.ma',
    metaTitleAr:     'العودة للمدرسة 2025 المغرب — حواسيب، تابلت | Remo.ma',
    metaDescFr:      'Rentrée scolaire au Maroc : PC portables, tablettes, accessoires aux meilleurs prix. Livraison rapide partout au Maroc.',
    metaDescAr:      'العودة إلى المدرسة في المغرب: حواسيب محمولة، تابلت، ملحقات بأفضل الأسعار. توصيل سريع في جميع أنحاء المغرب.',
    hashtags:        ['#RentreeScolaire', '#العودة_للمدرسة', '#MarocEcole', '#Remo_ma', '#PC'],
    priority:        0.88,
  },
  {
    slug:            'ete',
    emoji:           '☀️',
    nameFr:          'Spécial Été',
    nameAr:          'عروض الصيف',
    taglineFr:       "L'été au meilleur prix — Climatiseurs, ventilateurs, plein air",
    taglineAr:       'الصيف بأفضل الأسعار — مكيفات، مراوح، الهواء الطلق',
    descFr:          "Affrontez la chaleur marocaine avec les bonnes technologies. Climatiseurs, ventilateurs, lunettes solaires, accessoires plage.",
    descAr:          'واجهوا حرارة الصيف المغربي بالتكنولوجيا المناسبة. مكيفات، مراوح، نظارات شمسية، وملحقات الشاطئ.',
    color:           '#F97316',
    colorSecondary:  '#EAB308',
    wooTags:         ['ete', 'climatisation', 'ventilateur', 'plein-air'],
    discountBadgeFr: 'Spécial été',
    discountBadgeAr: 'عروض صيفية',
    metaTitleFr:     'Offres Été Maroc 2025 — Climatiseurs, Ventilateurs | Remo.ma',
    metaTitleAr:     'عروض الصيف المغرب 2025 — مكيفات، مراوح | Remo.ma',
    metaDescFr:      'Offres spécial été au Maroc : climatiseurs, ventilateurs, accessoires plein air aux meilleurs prix. Livraison rapide.',
    metaDescAr:      'عروض خاصة بالصيف في المغرب: مكيفات، مراوح، ملحقات الهواء الطلق بأفضل الأسعار. توصيل سريع.',
    hashtags:        ['#EteMaroc', '#صيف_المغرب', '#Climatiseur', '#Remo_ma', '#EteChaud'],
    priority:        0.86,
  },
  {
    slug:            'smartphones',
    emoji:           '📱',
    nameFr:          'Collection Smartphones',
    nameAr:          'مجموعة الهواتف الذكية',
    taglineFr:       "Les meilleurs smartphones au prix du Maroc",
    taglineAr:       'أفضل الهواتف الذكية بأسعار المغرب',
    descFr:          "iPhone, Samsung, Xiaomi, OPPO — tous les grands constructeurs disponibles avec livraison rapide et paiement à la livraison.",
    descAr:          'آيفون، سامسونج، شاومي، أوبو — جميع الماركات الكبرى متاحة مع التوصيل السريع والدفع عند الاستلام.',
    color:           '#7C3AED',
    colorSecondary:  '#2563EB',
    wooTags:         ['smartphones', 'iphone', 'samsung', 'xiaomi'],
    metaTitleFr:     'Smartphones Maroc — iPhone, Samsung, Xiaomi | Remo.ma',
    metaTitleAr:     'هواتف ذكية المغرب — آيفون، سامسونج، شاومي | Remo.ma',
    metaDescFr:      'Achetez votre smartphone au Maroc : iPhone, Samsung, Xiaomi aux meilleurs prix. Livraison rapide, paiement à la livraison.',
    metaDescAr:      'اشترِ هاتفك الذكي في المغرب: آيفون، سامسونج، شاومي بأفضل الأسعار. توصيل سريع، الدفع عند الاستلام.',
    hashtags:        ['#SmartphoneMaroc', '#iPhone', '#Samsung', '#Xiaomi', '#Remo_ma'],
    priority:        0.88,
  },
];

const _bySlug = new Map(CAMPAIGNS.map(c => [c.slug, c]));

export function getCampaign(slug: string): Campaign | undefined {
  return _bySlug.get(slug);
}

export function getAllCampaigns(): Campaign[] {
  return CAMPAIGNS;
}

export function getActiveCampaigns(): Campaign[] {
  const now = new Date();
  return CAMPAIGNS.filter(c => {
    if (!c.startDate && !c.endDate) return true; // evergreen
    const start = c.startDate ? new Date(c.startDate) : null;
    const end   = c.endDate   ? new Date(c.endDate)   : null;
    if (start && now < start) return false;
    if (end   && now > end)   return false;
    return true;
  });
}
