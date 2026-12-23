/**
 * Analytics — Google Tag Manager, Google Analytics 4 and Meta Pixel (Facebook)
 *
 * Server Component: renders two small inline scripts (the dataLayer queue in
 * the HTML, then the loader with next/script, afterInteractive). Rendered by [locale]/layout.tsx.
 *
 * Google Tag Manager (owner's container, 12/12/2026) is the default. Google
 * Analytics is configured INSIDE the container (Google tag with the G- ID),
 * so it is not loaded a second time here. The container ID is public (it is
 * visible in every page's HTML), hence the default below.
 *
 * Deferred loading (14/12/2026). gtm.js and fbevents.js are big third-party
 * scripts: started right after hydration they ran on the phone's main thread
 * while the page was becoming usable (Lighthouse mobile: Total Blocking Time
 * 1 030 ms). Now:
 *   1. dataLayer + gtag() are defined in the HTML itself and the fbq() stub
 *      right after hydration, so every event (view_item, add_to_cart,
 *      web vitals…) is queued from the start;
 *   2. the tag scripts are downloaded at the visitor's first interaction
 *      (tap, scroll, key, mouse) or LOAD_DELAY_MS after the page has loaded,
 *      whichever comes first — then they replay the queue, nothing is lost
 *      for a visitor who stays a few seconds.
 * Only a visit that leaves within a few seconds without touching the page
 * is no longer counted. LOAD_DELAY_MS = 0 loads them as soon as the page has loaded.
 *
 * Optional variables:
 *   NEXT_PUBLIC_GTM_ID         — overrides the container ID; "" turns GTM off
 *   NEXT_PUBLIC_GA_ID          — direct gtag.js, used ONLY when GTM is off
 *                                (otherwise every visit would count twice)
 *   NEXT_PUBLIC_META_PIXEL_ID  — e.g. 1234567890123
 *
 * Store events (add_to_cart, purchase…): src/lib/analytics.ts.
 *
 * The CSP in src/middleware.ts must allow the Google Tag Manager and
 * Google Analytics hosts (script-src, connect-src).
 */

import Script from 'next/script';

const GTM_ID       = process.env.NEXT_PUBLIC_GTM_ID ?? 'GTM-WD8PV5XJ';
const GA_ID        = GTM_ID ? undefined : process.env.NEXT_PUBLIC_GA_ID;
const META_PIXEL   = process.env.NEXT_PUBLIC_META_PIXEL_ID;

/**
 * Parsed with the HTML, before React starts: gtag('js') must be the first
 * entry of dataLayer. A product page opened directly pushes view_item during
 * hydration, which is earlier than any next/script.
 */
const DATA_LAYER_SCRIPT =
  "window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};window.gtag('js',new Date());" +
  (GA_ID
    ? `window.gtag('config',${JSON.stringify(GA_ID)},{page_path:window.location.pathname,anonymize_ip:true,cookie_flags:'SameSite=None;Secure'});`
    : '');

/** Fallback delay after the window "load" event when nobody interacts. */
const LOAD_DELAY_MS = 5000;

function loaderScript(): string {
  const scripts: string[] = [];
  if (GTM_ID) scripts.push(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`);
  if (GA_ID)  scripts.push(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`);
  if (META_PIXEL) scripts.push('https://connect.facebook.net/en_US/fbevents.js');

  const pixelQueue = META_PIXEL
    ? `if(!w.fbq){var n=w.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!w._fbq)w._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];}` +
      `w.fbq('init',${JSON.stringify(META_PIXEL)});w.fbq('track','PageView');`
    : '';

  return `(function(w,d){
${pixelQueue}
var urls=${JSON.stringify(scripts)},done=false,ev=['pointerdown','keydown','touchstart','scroll','mousemove'],opt={passive:true};
function load(){
if(done)return;done=true;
ev.forEach(function(e){w.removeEventListener(e,load,opt);});
urls.forEach(function(u){var s=d.createElement('script');s.async=true;s.src=u;d.head.appendChild(s);});
}
ev.forEach(function(e){w.addEventListener(e,load,opt);});
function later(){setTimeout(load,${LOAD_DELAY_MS});}
if(d.readyState==='complete')later();else w.addEventListener('load',later,{once:true});
})(window,document);`;
}

export default function Analytics() {
  if (!GTM_ID && !GA_ID && !META_PIXEL) return null;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: DATA_LAYER_SCRIPT }} />
      <Script id="analytics-loader" strategy="afterInteractive">
        {loaderScript()}
      </Script>

      {/* Meta Pixel without JavaScript */}
      {META_PIXEL && (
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
      )}
    </>
  );
}
