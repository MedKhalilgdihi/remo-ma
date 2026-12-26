/**
 * "Try again" page — sent with HTTP 500 when a stored page (product, phone
 * model, homepage…) cannot be made because WooCommerce does not answer.
 *
 * Next.js takes it from the old "pages" folder: without this file it sends its
 * own, "500 Internal Server Error", in English. The pages with filters, made
 * on each request, use app/[locale]/error.tsx instead. Keep this the only page
 * here: everything else lives in src/app.
 *
 * One file for both languages (LANGUAGE_SCRIPT, as in app/not-found.tsx), with
 * its own few styles: globals.css is not loaded here. The 500 status tells
 * Google to come back later and keep the page in its results.
 */

import Head from 'next/head';

const LANGUAGE_SCRIPT =
  "(function(){var r=document.documentElement,ar=/^\\/ar(\\/|$)/.test(location.pathname);r.lang=ar?'ar':'fr';r.dir=ar?'rtl':'ltr';" +
  "try{var t=localStorage.getItem('remo-theme');if(t==='dark')r.className='dark'}catch(e){}})()";

const STYLE = `
body{margin:0;background:#fff;color:#0f0f0f;font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans Arabic",sans-serif}
.dark body{background:#0e0f10;color:#f2f2ef}
main{min-height:100vh;min-height:100svh;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:32px 24px;text-align:center}
h1{margin:0;font-size:26px;line-height:1.25;letter-spacing:-.02em}
p{margin:12px auto 28px;max-width:400px;font-size:15px;line-height:1.65;color:#57534e}
.dark p{color:#b8b4ad}
a{display:inline-flex;align-items:center;justify-content:center;height:46px;padding:0 24px;margin:0 6px 10px;border-radius:12px;border:1px solid #e8e6e1;font-size:14.5px;font-weight:600;color:inherit;text-decoration:none}
.dark a{border-color:#2d2f32}
a.main,.dark a.main{background:#047857;border-color:#047857;color:#fff}
[data-only=ar]{display:none}
html[lang=ar] [data-only=ar]{display:block}
html[lang=ar] [data-only=fr]{display:none}
`;

const COPY = [
  {
    locale: 'fr',
    title:  'Cette page n’a pas pu s’afficher',
    text:   'Le problème vient de notre côté et ne dure généralement pas. Réessayez dans quelques secondes : votre panier est conservé.',
    retry:  'Réessayer',
    home:   'Accueil',
  },
  {
    locale: 'ar',
    title:  'تعذر عرض هذه الصفحة',
    text:   'المشكلة من جهتنا ولا تدوم عادة. أعد المحاولة بعد ثوان قليلة، وسلتك محفوظة.',
    retry:  'إعادة المحاولة',
    home:   'الرئيسية',
  },
] as const;

export default function ServerErrorPage() {
  return (
    <main>
      <Head>
        <title>Remo.ma</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <script dangerouslySetInnerHTML={{ __html: LANGUAGE_SCRIPT }} />
      <style dangerouslySetInnerHTML={{ __html: STYLE }} />
      {COPY.map(t => (
        <div key={t.locale} data-only={t.locale} lang={t.locale} dir={t.locale === 'ar' ? 'rtl' : 'ltr'}>
          <h1>{t.title}</h1>
          <p>{t.text}</p>
          {/* An empty address reloads the page the visitor asked for. Plain
              links: they work without JavaScript, and nothing is prefetched. */}
          <a className="main" href="">{t.retry}</a>
          <a href={`/${t.locale}`}>{t.home}</a>
        </div>
      ))}
    </main>
  );
}
