/**
 * BrandStatement — Editorial manifesto section. RSC.
 * Redesigned: centered text, 3 trust pillars, subtle radial bg, premium feel.
 */
import Link from '@/components/ui/ShopLink';
import { cn } from '@/lib/utils';

interface BrandStatementProps {
  locale:     string;
  titleFr:    string;
  titleAr:    string;
  subFr?:     string;
  subAr?:     string;
  ctaFr?:     string;
  ctaAr?:     string;
  href?:      string;
  variant?:   'light' | 'dark' | 'warm';
  className?: string;
}

// ── Piliers de confiance ───────────────────────────────────────────────────────
const PILLARS = {
  fr: [
    { icon: '🔍', title: 'Sélection rigoureuse',    sub: 'Chaque accessoire et smartphone est testé et authentifié' },
    { icon: '🇲🇦', title: 'Service 100% marocain',  sub: 'Support tech local · Prix en DH · SAV smartphone au Maroc'        },
    { icon: '🔄', title: 'Retour simple',            sub: "7 jours si l'accessoire ne convient pas à votre modèle"  },
  ],
  ar: [
    { icon: '🔍', title: 'اختيار صارم',             sub: 'كل منتج يُفحص قبل عرضه للبيع'                  },
    { icon: '🇲🇦', title: 'خدمة مغربية 100٪',       sub: 'دعم تقني محلي · أسعار بالدرهم · خدمة ما بعد البيع'        },
    { icon: '🔄', title: 'إرجاع مجاني',             sub: '7 أيام إذا كان الملحق لا يناسب جهازك'                },
  ],
};

const V = {
  light: { bg: '#ffffff',  title: '#0d0f1a', sub: 'rgba(13,15,26,.42)',    rule: 'rgba(13,15,26,.08)',   tag: 'rgba(13,15,26,.3)',  pillarBg: 'rgba(13,15,26,.04)',  border: 'rgba(13,15,26,.07)'  },
  dark:  { bg: '#0d0f1a',  title: '#ffffff',  sub: 'rgba(255,255,255,.42)', rule: 'rgba(255,255,255,.08)', tag: 'rgba(255,255,255,.3)', pillarBg: 'rgba(255,255,255,.05)', border: 'rgba(255,255,255,.08)' },
  warm:  { bg: '#f5f4f2',  title: '#0d0f1a', sub: 'rgba(13,15,26,.42)',    rule: 'rgba(13,15,26,.08)',   tag: 'rgba(13,15,26,.3)',  pillarBg: 'rgba(13,15,26,.04)',  border: 'rgba(13,15,26,.07)'  },
} as const;

export default function BrandStatement({
  locale,
  titleFr,
  titleAr,
  ctaFr,
  ctaAr,
  href,
  variant   = 'warm',
  className,
}: BrandStatementProps) {
  const isRTL   = locale === 'ar';
  const title   = isRTL ? titleAr : titleFr;
  const cta     = isRTL ? (ctaAr ?? ctaFr) : (ctaFr ?? ctaAr);
  const v       = V[variant];
  const pillars = isRTL ? PILLARS.ar : PILLARS.fr;

  return (
    <section
      id="brand-manifesto"
      data-speakable="true"
      dir={isRTL ? 'rtl' : 'ltr'}
      className={cn('relative overflow-hidden section-remo', className)}
      style={{ background: v.bg }}
      aria-label={isRTL ? 'رسالة ريمو' : 'Notre promesse'}
    >
      {/* Radial glow — decorative */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div
          className="h-[600px] w-[600px] rounded-full opacity-[0.055]"
          style={{ background: `radial-gradient(circle, ${v.title} 0%, transparent 65%)` }}
        />
      </div>

      <div className="container-remo relative z-10 flex flex-col items-center text-center">

        {/* Eyebrow — horizontal rule + label + rule */}
        <div className="flex items-center justify-center gap-3 mb-7">
          <div className="h-px w-10 flex-none" style={{ background: v.rule }} />
          <span
            className="text-[10px] font-bold uppercase tracking-[0.18em]"
            style={{ color: v.tag }}
          >
            Remo.ma
          </span>
          <div className="h-px w-10 flex-none" style={{ background: v.rule }} />
        </div>

        {/* Headline */}
        <h2
          data-speakable="true"
          className="font-black tracking-[-0.03em] leading-[1.06] text-center max-w-[680px]"
          style={{ fontSize: 'clamp(1.65rem, 4vw, 2.8rem)', color: v.title }}
        >
          {title}
        </h2>

        {/* Dot divider */}
        <div
          className="my-8 w-2 h-2 rounded-full"
          style={{ background: v.rule }}
          aria-hidden="true"
        />

        {/* Trust pillars — 3-col grid */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 max-w-[760px]">
          {pillars.map((p) => (
            <div
              key={p.icon}
              className="flex flex-col items-center gap-3 rounded-2xl px-5 py-6 text-center"
              style={{ background: v.pillarBg, border: `1px solid ${v.border}` }}
            >
              <span
                className="text-2xl w-12 h-12 rounded-full flex items-center justify-center"
                style={{ background: v.rule }}
                aria-hidden="true"
              >
                {p.icon}
              </span>
              <div>
                <p
                  className="text-[14px] font-black tracking-[-0.01em] mb-1 text-center"
                  style={{ color: v.title }}
                >
                  {p.title}
                </p>
                <p
                  className="text-[12px] leading-[1.5] text-center"
                  style={{ color: v.sub }}
                >
                  {p.sub}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Optional CTA */}
        {cta && href && (
          <Link
            href={`/${locale}${href.startsWith('/') ? href : `/${href}`}`}
            className="mt-8 inline-flex items-center gap-2 rounded-full px-7 py-3 text-[13px] font-bold transition-all duration-200 hover:opacity-80"
            style={{ background: v.title, color: v.bg }}
          >
            {cta}
            <span aria-hidden="true">{isRTL ? '←' : '→'}</span>
          </Link>
        )}

      </div>
    </section>
  );
}
