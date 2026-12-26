'use client';

/**
 * ModelFinder — "Quelle coque pour votre téléphone ?": a model search (plain
 * GET form to /search, works without JavaScript) + chips for the real phone
 * sub-categories + links to the pages of the models with the most cases in
 * stock. No hooks, no claims beyond what the store actually offers.
 */

import { Search } from 'lucide-react';
import Link from '@/components/ui/ShopLink';
import { SectionShell } from '@/components/ui/commerce';
import { WEBMCP_FORM_TOOL } from '@/lib/agents/mcp-info';

interface ModelFinderProps {
  locale:     string;
  /** [category slug, "Coques Samsung"] */
  brands:     [slug: string, title: string][];
  /** [model key, "Samsung Galaxy A16"] */
  models:     [key: string, label: string][];
  /** Start of the address of a model page */
  modelsPath: string;
}

export default function ModelFinder({ locale, brands, models, modelsPath }: ModelFinderProps) {
  const isAr = locale === 'ar';

  return (
    <SectionShell tier="sm" bg="white" dir={isAr ? 'rtl' : 'ltr'} label={isAr ? 'ابحث عن هاتفك' : 'Trouver la bonne coque'}>
      <div className="relative overflow-hidden rounded-[28px] bg-[var(--color-surface-sand)] px-6 py-10 sm:px-12 sm:py-14">
        {/* Soft decorative circles — brand colour, very light */}
        <span className="pointer-events-none absolute -end-16 -top-16 h-56 w-56 rounded-full bg-[var(--color-brand-soft)]" aria-hidden="true" />
        <span className="pointer-events-none absolute -bottom-20 end-24 h-40 w-40 rounded-full bg-[var(--color-brand-soft)]/70" aria-hidden="true" />

        <div className="relative mx-auto max-w-[720px] text-center">
          <p className="text-[13px] font-semibold text-[var(--color-primary)]">
            {isAr ? 'إيجاد الغطاء المناسب' : 'Trouver la bonne coque'}
          </p>
          <h2 className="mt-2 text-[clamp(1.6rem,3.4vw,2.4rem)] font-extrabold leading-[1.15] tracking-[-0.025em] text-[var(--color-text-primary)]">
            {isAr ? 'ما هو هاتفك؟' : 'Quelle coque pour votre téléphone ?'}
          </h2>
          <p className="mx-auto mt-3 max-w-[520px] text-[15px] leading-[1.6] text-[var(--color-text-secondary)]">
            {isAr
              ? 'اكتب طراز هاتفك لترى الأغطية والحافظات المتوفرة له.'
              : 'Tapez le modèle de votre téléphone pour voir les coques et pochettes disponibles.'}
          </p>

          {/* Also a WebMCP tool (declarative): in-browser agents can run this
              read-only search. Autosubmit is safe — it only opens results. */}
          <form
            action={`/${locale}/search`}
            method="get"
            role="search"
            className="mx-auto mt-7 max-w-[560px]"
            toolname={WEBMCP_FORM_TOOL}
            tooldescription="Search the Remo.ma catalogue (phone cases and pouches sold in Morocco, prices in MAD) by phone model, and open the results page. Read-only."
            toolautosubmit=""
          >
            <label htmlFor="finder-search" className="sr-only">
              {isAr ? 'طراز الهاتف' : 'Modèle de téléphone'}
            </label>
            <div className="flex h-[56px] items-center gap-2 rounded-full border border-[var(--color-surface-border)] bg-white pe-1.5 ps-5 shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition-colors focus-within:border-[var(--color-primary)]">
              <Search size={19} strokeWidth={2} className="flex-none text-[var(--color-text-muted)]" aria-hidden="true" />
              <input
                id="finder-search"
                type="search"
                name="q"
                required
                minLength={2}
                autoComplete="off"
                placeholder={isAr ? 'مثال: iPhone 15 Pro أو Galaxy A55' : 'Ex. : iPhone 15 Pro, Galaxy A55, Redmi Note 13'}
                toolparamdescription="Exact phone model or keywords, e.g. iPhone 15 Pro, Galaxy A55, Redmi Note 13 (at least 2 characters)."

                className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-muted)]"
              />
              <button
                type="submit"
                className="h-[44px] flex-none rounded-full bg-[var(--color-cta)] px-6 text-[14.5px] font-semibold text-white transition-colors hover:bg-[var(--color-cta-hover)]"
              >
                {isAr ? 'بحث' : 'Chercher'}
              </button>
            </div>
          </form>

          {brands.length > 0 && (
            <ul className="mt-5 flex flex-wrap justify-center gap-2" aria-label={isAr ? 'الماركات' : 'Marques'}>
              {brands.map(([slug, title]) => (
                <li key={slug}>
                  <Link href={`/${locale}/category/${slug}`} className="chip-link">{title}</Link>
                </li>
              ))}
            </ul>
          )}

          {models.length > 0 && (
            <div className="mt-6 text-[13px] leading-[2]">
              <p className="font-semibold text-[var(--color-text-primary)]">
                {isAr ? 'الموديلات الأكثر توفراً' : 'Modèles avec le plus de choix'}
              </p>
              <ul className="text-links flex flex-wrap justify-center gap-x-4">
                {models.map(([key, label]) => (
                  <li key={key}>
                    <Link href={modelsPath + key} prefetch={false} dir="ltr">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </SectionShell>
  );
}
