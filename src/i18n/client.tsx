'use client';

import { createContext, useContext, ReactNode } from 'react';
import type { Dictionary } from './dictionaries/ar';
import { Locale, dirFor } from './config';

interface I18nValue {
  lang: Locale;
  dict: Dictionary;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ lang, dict, children }: I18nValue & { children: ReactNode }) {
  return <I18nContext.Provider value={{ lang, dict }}>{children}</I18nContext.Provider>;
}

/**
 * Client-side translation hook.
 * - t: the full dictionary (e.g. t.game.phases[gs.phase])
 * - href: prefixes a locale-less path with the active locale ('/rules' → '/ar/rules')
 */
export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  const { lang, dict } = ctx;
  const href = (path: string) => `/${lang}${path === '/' ? '' : path}`;
  return { t: dict, lang, dir: dirFor(lang), href };
}
