import { Locale } from './config';

type PluralForms = {
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  other: string;
};

/**
 * Count-aware string selection via Intl.PluralRules (full Arabic
 * plural-category support: zero/one/two/few/many/other).
 */
export function plural(locale: Locale, count: number, forms: PluralForms): string {
  const rule = new Intl.PluralRules(locale).select(count);
  return forms[rule] ?? forms.other;
}
