import type { Locale } from './config';
import type { Dictionary } from './dictionaries/ar';

/**
 * Locale dictionaries are loaded via dynamic import so each locale's strings
 * are only bundled when requested. NOT marked server-only: the [lang] layout
 * passes the dictionary into the client I18nProvider because the game UI is
 * fully client-rendered.
 */
const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  ar: () => import('./dictionaries/ar').then((m) => m.default),
  en: () => import('./dictionaries/en').then((m) => m.default),
};

export function getDictionary(locale: Locale): Promise<Dictionary> {
  return dictionaries[locale]();
}
