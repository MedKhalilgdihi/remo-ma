/**
 * Analytics — Google Tag Manager, Google Analytics 4 and Meta Pixel (Facebook)
 *
 * Server Component: injects <script> tags via next/script (afterInteractive,
 * so the tags never delay the first render). Rendered by [locale]/layout.tsx.
 *
 * Google Tag Manager (owner's container, 12/12/2026) is the default. Google
 * Analytics is configured INSIDE the container (Google tag with the G- ID),
 * so it is not loaded a second time here. The container ID is public (it is
 * visible in every page's HTML), hence the default below.
 *
 * Optional variables:
 *   NEXT_PUBLIC_GTM_ID         — overrides the container ID; "" turns GTM off
 *   NEXT_PUBLIC_GA_ID          — direct gtag.js, used ONLY when GTM is off
 *                                (otherwise every visit would count twice)
 *   NEXT_PUBLIC_META_PIXEL_ID  — e.g. 1234567890123
 *
 * The CSP in src/middleware.ts must allow the Google Tag Manager and
 * Google Analytics hosts (script-src, connect-src).
 */

import Script from 'next/script';

const GTM_ID       = process.env.NEXT_PUBLIC_GTM_ID ?? 'GTM-WD8PV5XJ';
const GA_ID        = GTM_ID ? undefined : process.env.NEXT_PUBLIC_GA_ID;
const META_PIXEL   = process.env.NEXT_PUBLIC_META_PIXEL_ID;

export default function Analytics() {
  return (
    <>
      {/* ── Google Tag Manager — installation code given by GTM (Dec 2026):
             dataLayer + gtag('js') first, then the container script ── */}
      {GTM_ID && (
        <>
          <Script id="gtm-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
            `}
          </Script>
          <Script
            id="gtm"
            src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
            strategy="afterInteractive"
          />
        </>
      )}

      {/* ── Google Analytics 4 (direct, only without GTM) ── */}
      {GA_ID && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_ID}', {
                page_path: window.location.pathname,
                anonymize_ip: true,
                cookie_flags: 'SameSite=None;Secure'
              });
            `}
          </Script>
        </>
      )}

      {/* ── Meta Pixel (Facebook) ── */}
      {META_PIXEL && (
        <>
          <Script id="meta-pixel-init" strategy="afterInteractive">
            {`
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${META_PIXEL}');
              fbq('track', 'PageView');
            `}
          </Script>
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              height="1"
              width="1"
              style={{ display: 'none' }}
              src={`https://www.facebook.com/tr?id=${META_PIXEL}&ev=PageView&noscript=1`}
              alt=""
            />
          </noscript>
        </>
      )}
    </>
  );
}
