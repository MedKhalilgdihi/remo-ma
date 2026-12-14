// next-intl v4 request configuration.
// `requestLocale` is a Promise — must be awaited.
// The resolved value must be returned in the config object alongside messages.
// See: https://next-intl.dev/docs/getting-started/app-router/with-i18n-routing

import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { locales, type Locale } from './config';

export default getRequestConfig(async ({ requestLocale }) => {
  // Await the locale promise provided by the middleware
  const locale = await requestLocale;

  // Validate — redirect to 404 if locale is unrecognised
  if (!locale || !locales.includes(locale as Locale)) {
    notFound();
  }

  return {
    locale,  // required since next-intl v3.22 (and in v4)
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
