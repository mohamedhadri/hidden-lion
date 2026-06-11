import type { Locale } from './config';

/** Production origin — set NEXT_PUBLIC_SITE_URL in the deployment env. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://hidden-lion.vercel.app';

/** Per-page canonical + hreflang alternates (path is locale-less, e.g. '/rules'). */
export function localeAlternates(lang: Locale, path: string) {
  const p = path === '/' ? '' : path;
  return {
    canonical: `/${lang}${p}`,
    languages: {
      ar: `/ar${p}`,
      en: `/en${p}`,
      'x-default': `/ar${p}`,
    },
  };
}
