/**
 * lib/eeat/guides.ts
 * Buying guide content for Remo.ma — static, bilingual (FR + AR).
 * Each guide is a standalone article with expert criteria, budget tiers,
 * editor picks, and FAQ — all optimised for Morocco market conditions.
 */

import type { BuyingGuide } from './types';
import { RETURN_WINDOW_DAYS, daysFr, withinDaysAr } from '@/lib/geo/facts';

export const BUYING_GUIDES: BuyingGuide[] = [
  // ── Guide 1: Smartphones ──────────────────────────────────────────────────
  {
    slug:        'meilleur-smartphone-maroc',
    category:    'smartphones',
    authorId:    'youssef-benchekroun',
    publishedAt: '2025-01-15',
    updatedAt:   '2025-05-01',
    readingTime: 8,
    image:       '/images/guides/meilleur-smartphone-maroc.webp',
    title: {
      fr: 'Meilleur Smartphone au Maroc 2025 — Guide d\'achat complet',
      ar: 'أفضل هاتف ذكي في المغرب 2025 — دليل الشراء الشامل',
    },
    subtitle: {
      fr: 'Notre sélection testée et approuvée pour le marché marocain',
      ar: 'اختيارنا المُختبَر والمعتمَد للسوق المغربي',
    },
    intro: {
      fr: 'Choisir le bon smartphone au Maroc n\'est pas simple : réseau 4G variable selon les régions, usage intensif de WhatsApp et TikTok, chaleur estivale qui affecte la batterie… Notre équipe d\'experts a testé plus de 40 modèles dans des conditions réelles marocaines pour vous donner des recommandations fiables.',
      ar: 'اختيار الهاتف الذكي المناسب في المغرب ليس بالأمر السهل: شبكة 4G متفاوتة حسب المناطق، الاستخدام المكثف لواتساب وتيك توك، الحرارة الصيفية التي تؤثر على البطارية... اختبر فريق خبرائنا أكثر من 40 طرازاً في ظروف مغربية حقيقية لنقدم لكم توصيات موثوقة.',
    },
    criteria: [
      {
        id:        'autonomie',
        icon:      '🔋',
        titleFr:   'Autonomie de la batterie',
        titleAr:   'عمر البطارية',
        contentFr: 'Au Maroc, les coupures de courant et les longues sorties rendent une bonne autonomie essentielle. Privilégiez 4500 mAh ou plus. La charge rapide 33W+ est un vrai plus.',
        contentAr: 'في المغرب، انقطاعات الكهرباء والخروجات الطويلة تجعل البطارية الجيدة ضرورة. فضّلوا 4500 مللي أمبير أو أكثر. الشحن السريع 33W+ ميزة حقيقية.',
        importance: 'essential',
      },
      {
        id:        'camera',
        icon:      '📷',
        titleFr:   'Qualité photo & vidéo',
        titleAr:   'جودة الصورة والفيديو',
        contentFr: 'Les Marocains publient beaucoup sur les réseaux sociaux. Cherchez un capteur principal 50 MP+, bonne stabilisation et mode portrait performant. La photo de nuit est aussi importante pour les soirées.',
        contentAr: 'المغاربة ينشرون كثيراً على الشبكات الاجتماعية. ابحثوا عن مستشعر رئيسي 50 ميغابكسل+، تثبيت جيد ووضع صورة احترافي. صورة الليل مهمة أيضاً للسهرات.',
        importance: 'essential',
      },
      {
        id:        'reseau',
        icon:      '📶',
        titleFr:   'Compatibilité réseau Maroc',
        titleAr:   'توافق شبكات المغرب',
        contentFr: 'Vérifiez la compatibilité des bandes 4G Band 1, 3, 7, 20 utilisées par Maroc Telecom, Orange et Inwi. Certains imports gris ne supportent pas toutes les bandes.',
        contentAr: 'تحققوا من توافق نطاقات 4G Band 1, 3, 7, 20 التي تستخدمها اتصالات المغرب وأورنج وإنوي. بعض المستوردات الرمادية لا تدعم كل النطاقات.',
        importance: 'essential',
      },
      {
        id:        'performance',
        icon:      '⚡',
        titleFr:   'Performances & fluidité',
        titleAr:   'الأداء والسلاسة',
        contentFr: 'Pour une utilisation 3-4 ans, visez un processeur Snapdragon 7s Gen 2 ou Dimensity 7200 minimum. Au moins 6 Go de RAM pour les applis marocaines (Jumia, Glovo, Careem).',
        contentAr: 'للاستخدام 3-4 سنوات، استهدفوا معالج Snapdragon 7s Gen 2 أو Dimensity 7200 كحد أدنى. 6 جيجا رام على الأقل للتطبيقات المغربية (جوميا، غلوفو، كريم).',
        importance: 'important',
      },
      {
        id:        'stockage',
        icon:      '💾',
        titleFr:   'Stockage & RAM',
        titleAr:   'التخزين والذاكرة',
        contentFr: '128 Go minimum en 2025 — les Marocains téléchargent beaucoup de vidéos et musique. Préférez l\'extensible via microSD si votre budget est limité.',
        contentAr: '128 جيجا كحد أدنى في 2025 — المغاربة يحملون الكثير من الفيديوهات والموسيقى. فضّلوا التخزين القابل للتوسيع عبر بطاقة microSD إذا كانت الميزانية محدودة.',
        importance: 'important',
      },
      {
        id:        'garantie',
        icon:      '🛡️',
        titleFr:   'Garantie & SAV local',
        titleAr:   'الضمان وخدمة ما بعد البيع المحلية',
        contentFr: 'Préférez les marques avec un SAV établi au Maroc : Samsung, Apple, Xiaomi ont des centres de service. Évitez les marques sans représentation locale.',
        contentAr: 'فضّلوا الماركات ذات خدمة ما بعد البيع الراسخة في المغرب: سامسونج وآبل وشاومي لديها مراكز خدمة. تجنبوا الماركات بدون تمثيل محلي.',
        importance: 'essential',
      },
    ],
    budgets: [
      {
        id:       'entry',
        labelFr:  'Entrée de gamme',
        labelAr:  'الفئة الاقتصادية',
        minMad:   500,
        maxMad:   1500,
        summaryFr: 'Xiaomi Redmi 13C, Samsung Galaxy A15, Tecno Spark. Parfaits pour appels, WhatsApp et réseaux sociaux basiques.',
        summaryAr: 'شاومي ريدمي 13C وسامسونج Galaxy A15 وتيكنو سبارك. مثالية للمكالمات وواتساب والشبكات الاجتماعية الأساسية.',
      },
      {
        id:       'mid',
        labelFr:  'Milieu de gamme',
        labelAr:  'الفئة المتوسطة',
        minMad:   1500,
        maxMad:   3500,
        summaryFr: 'Samsung Galaxy A55, Xiaomi Redmi Note 14 Pro, POCO X6 Pro. Le meilleur rapport qualité-prix pour la majorité des Marocains.',
        summaryAr: 'سامسونج Galaxy A55 وشاومي ريدمي Note 14 Pro وPOCO X6 Pro. أفضل قيمة مقابل السعر لغالبية المغاربة.',
      },
      {
        id:       'high',
        labelFr:  'Haut de gamme',
        labelAr:  'الفئة المتقدمة',
        minMad:   3500,
        maxMad:   6000,
        summaryFr: 'Samsung Galaxy S24, iPhone 15, Xiaomi 14. Pour les professionnels et passionnés qui veulent le meilleur sans dépenser le maximum.',
        summaryAr: 'سامسونج Galaxy S24 وآيفون 15 وشاومي 14. للمهنيين والمتحمسين الذين يريدون الأفضل دون إنفاق الحد الأقصى.',
      },
      {
        id:       'premium',
        labelFr:  'Premium & Flagship',
        labelAr:  'الفئة الراقية والـ Flagship',
        minMad:   6000,
        maxMad:   null,
        summaryFr: 'Samsung Galaxy S25 Ultra, iPhone 16 Pro Max. Performances absolues, photo exceptionnelle, mais prix premium.',
        summaryAr: 'سامسونج Galaxy S25 Ultra وآيفون 16 Pro Max. أداء مطلق، تصوير استثنائي، لكن بسعر راقٍ.',
      },
    ],
    picks: [
      { rank: 1, productSlug: 'samsung-galaxy-a55', reasonFr: 'Meilleur rapport qualité-prix pour le marché marocain en 2025. Batterie 5000 mAh, photo 50 MP, garantie Samsung locale.', reasonAr: 'أفضل قيمة مقابل السعر للسوق المغربي في 2025. بطارية 5000 مللي أمبير، كاميرا 50 ميغابكسل، ضمان سامسونج المحلي.', badge: 'best-value' },
      { rank: 2, productSlug: 'samsung-galaxy-s25', reasonFr: 'Référence absolue 2025. IA avancée, photo de classe mondiale, 7 ans de mises à jour.', reasonAr: 'المرجع المطلق 2025. ذكاء اصطناعي متقدم، تصوير عالمي المستوى، 7 سنوات تحديثات.', badge: 'premium' },
      { rank: 3, productSlug: 'xiaomi-redmi-note-14-pro', reasonFr: 'La surprise du lot : écran AMOLED, 200 MP, charge 45W pour moins de 2500 MAD.', reasonAr: 'مفاجأة المجموعة: شاشة AMOLED، 200 ميغابكسل، شحن 45W بأقل من 2500 درهم.', badge: 'bestseller' },
    ],
    faqs: [
      {
        questionFr: 'Quel smartphone choisir pour WhatsApp et TikTok au Maroc ?',
        questionAr: 'ما الهاتف الذكي المناسب لواتساب وتيك توك في المغرب؟',
        answerFr:   'Pour une utilisation intensive de WhatsApp et TikTok, vous avez besoin d\'au moins 4 Go de RAM et une batterie de 4500 mAh+. Le Samsung Galaxy A15 (750 MAD) est parfait pour débuter, tandis que le Redmi Note 14 Pro offre une expérience vidéo premium.',
        answerAr:   'للاستخدام المكثف لواتساب وتيك توك، تحتاجون ذاكرة رام 4 جيجا على الأقل وبطارية 4500 مللي أمبير+. سامسونج Galaxy A15 (750 درهم) مثالي للبداية، بينما يوفر ريدمي Note 14 Pro تجربة فيديو متميزة.',
      },
      {
        questionFr: 'Les iPhone sont-ils compatibles avec le réseau marocain ?',
        questionAr: 'هل آيفون متوافق مع الشبكات المغربية؟',
        answerFr:   'Oui, tous les iPhone commercialisés officiellement supportent les bandes 4G marocaines. Attention aux modèles importés des États-Unis (CDMA) qui peuvent avoir des limitations. Les iPhone achetés sur Remo.ma sont garantis compatibles.',
        answerAr:   'نعم، جميع آيفون المطروحة رسمياً تدعم نطاقات 4G المغربية. انتبهوا للطرازات المستوردة من الولايات المتحدة (CDMA) التي قد تكون محدودة. آيفون المشترى من Remo.ma مضمون التوافق.',
      },
      {
        questionFr: 'Puis-je payer mon smartphone en plusieurs fois ?',
        questionAr: 'هل يمكنني الدفع لهاتفي على أقساط؟',
        answerFr:   'Remo.ma propose le paiement à la livraison (COD) disponible dans toutes les villes marocaines. Pour le paiement en ligne, nous acceptons Visa, Mastercard et les paiements CMI sécurisés.',
        answerAr:   'يتيح Remo.ma الدفع عند الاستلام (COD) المتاح في جميع المدن المغربية. للدفع عبر الإنترنت، نقبل فيزا وماستركارد والمدفوعات الآمنة عبر CMI.',
      },
      {
        questionFr: 'Quelle est la garantie sur les smartphones vendus par Remo.ma ?',
        questionAr: 'ما هو الضمان على الهواتف الذكية المباعة من Remo.ma؟',
        // Return window from lib/geo/facts.ts (single source of truth)
        answerFr:   `Tous nos smartphones bénéficient de la garantie constructeur officielle (12 mois pour la plupart des marques, 24 mois pour Apple). Nous offrons également un retour gratuit sous ${daysFr(RETURN_WINDOW_DAYS)} si le produit ne vous convient pas.`,
        answerAr:   `جميع هواتفنا الذكية تستفيد من ضمان الشركة المصنعة الرسمي (12 شهراً لمعظم الماركات، 24 شهراً لآبل). نقدم أيضاً إرجاعاً مجانياً ${withinDaysAr(RETURN_WINDOW_DAYS)} إذا لم يناسبكم المنتج.`,
      },
    ],
    metaTitle: {
      fr: 'Meilleur Smartphone Maroc 2025 — Guide Complet & Comparatif | Remo.ma',
      ar: 'أفضل هاتف ذكي في المغرب 2025 — دليل شامل ومقارنة | Remo.ma',
    },
    metaDesc: {
      fr: 'Notre expert teste et compare les meilleurs smartphones disponibles au Maroc. Critères, budgets, top 3 — tout pour bien choisir.',
      ar: 'يختبر خبيرنا ويقارن أفضل الهواتف الذكية المتوفرة في المغرب. معايير، ميزانيات، أفضل 3 — كل ما تحتاجونه لاختيار جيد.',
    },
    related: ['meilleur-laptop-maroc', 'meilleur-ecouteur-sans-fil'],
  },

  // ── Guide 2: Laptops ───────────────────────────────────────────────────────
  {
    slug:        'meilleur-laptop-maroc',
    category:    'laptops',
    authorId:    'fatima-zahra-idrissi',
    publishedAt: '2025-02-01',
    updatedAt:   '2025-05-10',
    readingTime: 10,
    image:       '/images/guides/meilleur-laptop-maroc.webp',
    title: {
      fr: 'Meilleur Laptop au Maroc 2025 — Guide pour Étudiants & Professionnels',
      ar: 'أفضل لابتوب في المغرب 2025 — دليل الطلاب والمهنيين',
    },
    subtitle: {
      fr: 'Comparatif complet : performances, autonomie, prix Maroc',
      ar: 'مقارنة شاملة: الأداء والعمر والسعر في المغرب',
    },
    intro: {
      fr: 'Entre l\'usage universitaire, le télétravail et le gaming, le choix du laptop idéal au Maroc dépend de plusieurs facteurs spécifiques : prix en MAD, disponibilité du SAV, compatibilité avec les logiciels utilisés dans les entreprises marocaines. Notre ingénieure EMI Rabat a évalué 30 modèles pour vous guider.',
      ar: 'بين الاستخدام الجامعي والعمل عن بعد والألعاب، يعتمد اختيار الحاسوب المثالي في المغرب على عوامل محددة: السعر بالدرهم، توفر خدمة ما بعد البيع، توافق مع البرامج المستخدمة في الشركات المغربية. قيّمت مهندستنا من EMI الرباط 30 طرازاً لإرشادكم.',
    },
    criteria: [
      {
        id:        'processeur',
        icon:      '⚙️',
        titleFr:   'Processeur',
        titleAr:   'المعالج',
        contentFr: 'Intel Core i5 13e gen ou AMD Ryzen 5 7000 pour usage bureautique. Pour le graphisme ou développement : i7/Ryzen 7. Gaming : i7 + GPU dédié.',
        contentAr: 'Intel Core i5 الجيل 13 أو AMD Ryzen 5 7000 للاستخدام المكتبي. للتصميم أو البرمجة: i7/Ryzen 7. الألعاب: i7 + GPU مخصص.',
        importance: 'essential',
      },
      {
        id:        'ram-stockage',
        icon:      '💾',
        titleFr:   'RAM & Stockage SSD',
        titleAr:   'الذاكرة العشوائية والتخزين SSD',
        contentFr: 'Minimum 8 Go RAM en 2025, idéalement 16 Go. SSD 512 Go obligatoire — les HDD sont dépassés. Le SSD NVMe accélère considérablement Windows.',
        contentAr: 'ذاكرة رام 8 جيجا كحد أدنى في 2025، 16 جيجا مثالية. SSD 512 جيجا إلزامي — HDD متجاوز. SSD NVMe يسرّع ويندوز بشكل ملحوظ.',
        importance: 'essential',
      },
      {
        id:        'autonomie-pc',
        icon:      '🔋',
        titleFr:   'Autonomie',
        titleAr:   'عمر البطارية',
        contentFr: 'Les universités marocaines n\'ont pas toujours des prises disponibles. Visez 8h+ d\'autonomie réelle. Les ultrabooks comme le Dell XPS ou MacBook Air excellent dans ce domaine.',
        contentAr: 'الجامعات المغربية لا توفر دائماً مقابس كافية. استهدفوا 8 ساعات+ بطارية فعلية. الأجهزة الرفيعة مثل Dell XPS وMacBook Air متميزة في هذا المجال.',
        importance: 'important',
      },
    ],
    budgets: [
      {
        id:       'etudiant',
        labelFr:  'Budget Étudiant',
        labelAr:  'ميزانية الطالب',
        minMad:   3000,
        maxMad:   6000,
        summaryFr: 'Lenovo IdeaPad, HP 15, Asus VivoBook. Core i5, 8 Go RAM, SSD 512 Go — tout le nécessaire pour les études.',
        summaryAr: 'Lenovo IdeaPad وHP 15 وAsus VivoBook. Core i5، 8 جيجا رام، SSD 512 جيجا — كل ما تحتاجه للدراسة.',
      },
      {
        id:       'pro',
        labelFr:  'Usage Professionnel',
        labelAr:  'الاستخدام المهني',
        minMad:   6000,
        maxMad:   12000,
        summaryFr: 'Dell Latitude, HP ProBook, Lenovo ThinkPad. Robustesse, sécurité, garantie entreprise.',
        summaryAr: 'Dell Latitude وHP ProBook وLenovo ThinkPad. متانة وأمان وضمان مؤسسي.',
      },
      {
        id:       'gaming',
        labelFr:  'Gaming',
        labelAr:  'الألعاب',
        minMad:   7000,
        maxMad:   null,
        summaryFr: 'Asus ROG, HP Omen, Lenovo Legion. GPU NVIDIA RTX, écran 144Hz+, refroidissement performant.',
        summaryAr: 'Asus ROG وHP Omen وLenovo Legion. GPU NVIDIA RTX، شاشة 144Hz+، تبريد فعّال.',
      },
    ],
    picks: [
      { rank: 1, productSlug: 'dell-inspiron-15', reasonFr: 'Fiabilité Dell légendaire, SAV présent au Maroc, excellent rapport durabilité/prix.', reasonAr: 'موثوقية Dell الأسطورية، خدمة ما بعد البيع في المغرب، نسبة ممتازة بين المتانة والسعر.', badge: 'best-value' },
      { rank: 2, productSlug: 'hp-laptop-15', reasonFr: 'Design moderne, écran anti-reflets, parfait pour les cours en amphi avec lumière variable.', reasonAr: 'تصميم عصري، شاشة مضادة للانعكاس، مثالي لقاعات المحاضرات ذات الإضاءة المتغيرة.', badge: 'bestseller' },
      { rank: 3, productSlug: 'lenovo-ideapad-3', reasonFr: 'Le plus abordable qui ne sacrifie pas la performance. Idéal pour premier laptop étudiant.', reasonAr: 'الأكثر تحملاً دون التنازل عن الأداء. مثالي كأول حاسوب للطالب.', badge: 'budget' },
    ],
    faqs: [
      {
        questionFr: 'Quel laptop choisir pour les études à l\'université marocaine ?',
        questionAr: 'ما اللابتوب المناسب للدراسة في الجامعة المغربية؟',
        answerFr:   'Pour les études au Maroc, misez sur la légèreté (moins de 1.8 kg), l\'autonomie (8h+) et un processeur i5/Ryzen 5. Budget recommandé : 4000-6000 MAD. Le Lenovo IdeaPad 3 et HP 15 sont des valeurs sûres.',
        answerAr:   'للدراسة في المغرب، راهنوا على الخفة (أقل من 1.8 كجم) والبطارية (8 ساعات+) ومعالج i5/Ryzen 5. الميزانية الموصى بها: 4000-6000 درهم. Lenovo IdeaPad 3 وHP 15 خيارات موثوقة.',
      },
      {
        questionFr: 'Windows ou macOS pour le marché marocain ?',
        questionAr: 'ويندوز أم macOS للسوق المغربي؟',
        answerFr:   'La grande majorité des entreprises et universités marocaines utilisent Windows. Optez pour Windows si vous utilisez des logiciels ERP, comptabilité ou CAO marocains. macOS est excellent pour la créativité mais nécessite souvent des alternatives aux logiciels locaux.',
        answerAr:   'الغالبية العظمى من الشركات والجامعات المغربية تستخدم ويندوز. اختاروا ويندوز إذا كنتم تستخدمون برامج ERP أو محاسبة أو تصميم مغربية. macOS ممتاز للإبداع لكن يتطلب أحياناً بدائل للبرامج المحلية.',
      },
    ],
    metaTitle: {
      fr: 'Meilleur Laptop Maroc 2025 — Guide Étudiant & Pro | Remo.ma',
      ar: 'أفضل لابتوب في المغرب 2025 — دليل الطلاب والمهنيين | Remo.ma',
    },
    metaDesc: {
      fr: 'Ingénieure EMI Rabat compare les meilleurs laptops disponibles au Maroc. Quel PC portable choisir selon votre budget et usage ?',
      ar: 'تقارن مهندسة EMI الرباط أفضل الحواسيب المتوفرة في المغرب. ما الحاسوب المحمول المناسب لميزانيتك واستخدامك؟',
    },
    related: ['meilleur-smartphone-maroc', 'meilleur-ecouteur-sans-fil'],
  },

  // ── Guide 3: Écouteurs sans fil ────────────────────────────────────────────
  {
    slug:        'meilleur-ecouteur-sans-fil',
    category:    'audio',
    authorId:    'karim-alaoui',
    publishedAt: '2025-03-01',
    updatedAt:   '2025-05-15',
    readingTime: 6,
    image:       '/images/guides/meilleur-ecouteur-sans-fil.webp',
    title: {
      fr: 'Meilleurs Écouteurs Sans Fil au Maroc 2025 — Du Budget au Premium',
      ar: 'أفضل سماعات لاسلكية في المغرب 2025 — من الاقتصادي إلى الراقي',
    },
    subtitle: {
      fr: 'Réduction de bruit, son, autonomie — notre sélection pour chaque budget',
      ar: 'تخفيض الضوضاء والصوت والبطارية — اختيارنا لكل ميزانية',
    },
    intro: {
      fr: 'Du café Casa\'blend de Casablanca aux transports en commun de Rabat, les écouteurs sans fil sont devenus essentiels au quotidien marocain. Karim Alaoui, expert audio avec 15 ans d\'expérience, a sélectionné les meilleurs modèles pour chaque besoin et budget.',
      ar: 'من مقهى الدار البيضاء إلى وسائل النقل العام في الرباط، أصبحت السماعات اللاسلكية ضرورة يومية مغربية. اختار كريم العلوي، خبير الصوتيات بخبرة 15 عاماً، أفضل الطرازات لكل احتياج وميزانية.',
    },
    criteria: [
      {
        id:        'anc',
        icon:      '🔇',
        titleFr:   'Réduction de bruit active (ANC)',
        titleAr:   'تخفيض الضوضاء النشط (ANC)',
        contentFr: 'Indispensable dans les médinas bruyantes et les transports marocains. Les Samsung Galaxy Buds2 Pro et AirPods Pro offrent l\'ANC le plus efficace.',
        contentAr: 'لا غنى عنه في المدن الصاخبة ووسائل النقل المغربية. سامسونج Galaxy Buds2 Pro وAirPods Pro يوفران أفضل تخفيض للضوضاء.',
        importance: 'important',
      },
      {
        id:        'autonomie-audio',
        icon:      '🔋',
        titleFr:   'Autonomie totale (écouteurs + boîtier)',
        titleAr:   'العمر الإجمالي (السماعات + العلبة)',
        contentFr: 'Visez 20h+ totales. La charge rapide est un plus : 10 min = 1h d\'écoute est très pratique au quotidien.',
        contentAr: 'استهدفوا 20 ساعة+ إجمالية. الشحن السريع ميزة: 10 دقائق = ساعة استماع مريحة جداً في الحياة اليومية.',
        importance: 'essential',
      },
      {
        id:        'qualite-son',
        icon:      '🎵',
        titleFr:   'Qualité sonore',
        titleAr:   'جودة الصوت',
        contentFr: 'Pour la musique marocaine (chaabi, gnaoua), cherchez un rendu des basses chaleureux. Pour le podcast et les films, privilégiez la clarté des médiums.',
        contentAr: 'للموسيقى المغربية (الشعبي، الكناوة)، ابحثوا عن أداء دافئ للجهير. للبودكاست والأفلام، فضّلوا وضوح المدى المتوسط.',
        importance: 'essential',
      },
    ],
    budgets: [
      {
        id:       'starter',
        labelFr:  'Moins de 300 MAD',
        labelAr:  'أقل من 300 درهم',
        minMad:   0,
        maxMad:   300,
        summaryFr: 'QCY T13, Xiaomi Redmi Buds 4. Son correct, sans ANC, parfait pour débuter le sans-fil.',
        summaryAr: 'QCY T13 وشاومي Redmi Buds 4. صوت جيد، بدون ANC، مثالي للبدء مع اللاسلكي.',
      },
      {
        id:       'milieu',
        labelFr:  '300 – 800 MAD',
        labelAr:  '300 – 800 درهم',
        minMad:   300,
        maxMad:   800,
        summaryFr: 'Samsung Galaxy Buds FE, Jabra Elite 4. ANC d\'entrée, très bonne qualité audio.',
        summaryAr: 'سامسونج Galaxy Buds FE وJabra Elite 4. ANC اقتصادي، جودة صوت ممتازة.',
      },
      {
        id:       'premium-audio',
        labelFr:  '800 MAD et plus',
        labelAr:  '800 درهم فأكثر',
        minMad:   800,
        maxMad:   null,
        summaryFr: 'AirPods Pro, Samsung Galaxy Buds2 Pro. ANC de référence, son haut de gamme, intégration écosystème.',
        summaryAr: 'AirPods Pro وسامسونج Galaxy Buds2 Pro. ANC مرجعي، صوت راقٍ، تكامل النظام البيئي.',
      },
    ],
    picks: [
      { rank: 1, productSlug: 'samsung-galaxy-buds-fe', reasonFr: 'Le meilleur équilibre ANC/son/prix pour le marché marocain. Compatible Samsung et Android.', reasonAr: 'أفضل توازن بين ANC والصوت والسعر للسوق المغربي. متوافق مع سامسونج وأندرويد.', badge: 'best-value' },
      { rank: 2, productSlug: 'apple-airpods-pro', reasonFr: 'ANC exceptionnel, son spatial Dolby Atmos. Indispensable pour les utilisateurs iPhone.', reasonAr: 'ANC استثنائي، صوت مكاني Dolby Atmos. لا غنى عنه لمستخدمي آيفون.', badge: 'premium' },
      { rank: 3, productSlug: 'xiaomi-redmi-buds-4', reasonFr: 'Moins de 200 MAD pour une vraie expérience sans fil. Imbattable pour ce prix.', reasonAr: 'أقل من 200 درهم لتجربة لاسلكية حقيقية. لا منافس له بهذا السعر.', badge: 'budget' },
    ],
    faqs: [
      {
        questionFr: 'Les AirPods fonctionnent-ils avec les Android marocains ?',
        questionAr: 'هل تعمل AirPods مع هواتف أندرويد المغربية؟',
        answerFr:   'Les AirPods se connectent à n\'importe quel appareil Bluetooth, y compris les Android. Cependant, certaines fonctionnalités avancées (détection d\'oreille automatique, partage audio) sont réservées aux iPhone. Pour un usage Android, les Galaxy Buds offrent une meilleure intégration.',
        answerAr:   'تتصل AirPods بأي جهاز Bluetooth بما فيها أندرويد. لكن بعض الميزات المتقدمة (الكشف التلقائي للأذن، مشاركة الصوت) مخصصة لآيفون. للاستخدام مع أندرويد، توفر Galaxy Buds تكاملاً أفضل.',
      },
    ],
    metaTitle: {
      fr: 'Meilleurs Écouteurs Sans Fil Maroc 2025 — Comparatif & Avis | Remo.ma',
      ar: 'أفضل سماعات لاسلكية المغرب 2025 — مقارنة وآراء | Remo.ma',
    },
    metaDesc: {
      fr: 'Expert audio Karim Alaoui compare les meilleurs écouteurs Bluetooth disponibles au Maroc pour tous les budgets.',
      ar: 'يقارن خبير الصوت كريم العلوي أفضل سماعات البلوتوث المتوفرة في المغرب لجميع الميزانيات.',
    },
    related: ['meilleur-smartphone-maroc'],
  },
];

// ── Publication ───────────────────────────────────────────────────────────────
// No guide is published (Dec 2026). The three above recommend phones, laptops
// and earbuds that Remo.ma does not sell, and every pick linked to a product
// page that does not exist (404) — broken links and claims Google and
// shoppers cannot verify. Every page, the sitemap, llms.txt and the Markdown
// routes read guides through the helpers below, so an unpublished guide is
// invisible everywhere. Publish a guide again only once its picks are real
// Remo.ma product slugs: add its slug here.
const PUBLISHED_SLUGS: ReadonlySet<string> = new Set<string>([]);

const PUBLISHED_GUIDES = BUYING_GUIDES.filter(g => PUBLISHED_SLUGS.has(g.slug));

// ── Lookup helpers ────────────────────────────────────────────────────────────

const _bySlug = new Map(PUBLISHED_GUIDES.map(g => [g.slug, g]));

export function getGuide(slug: string): BuyingGuide | undefined {
  return _bySlug.get(slug);
}

export function getAllGuides(): BuyingGuide[] {
  return PUBLISHED_GUIDES;
}

export function getGuidesByCategory(category: string): BuyingGuide[] {
  return PUBLISHED_GUIDES.filter(g => g.category === category);
}

export function getRelatedGuides(slug: string): BuyingGuide[] {
  const guide = getGuide(slug);
  if (!guide) return [];
  return guide.related.map(s => _bySlug.get(s)).filter(Boolean) as BuyingGuide[];
}
