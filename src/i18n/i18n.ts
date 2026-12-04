import { Dictionary, Language, TranslationKey, TFunction } from './types';
import { fr } from './locales/fr';
import { en } from './locales/en';
import { ar } from './locales/ar';
import { sw } from './locales/sw';

export const DICTIONARIES: Record<Language, Dictionary> = { fr, en, ar, sw };

export type Params = Record<string, string | number>;

/** Interpolate `{name}` placeholders. Unknown placeholders are left untouched. */
export function interpolate(template: string, params?: Params): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = params[key];
    return value === undefined || value === null ? match : String(value);
  });
}

export function translate(
  lang: Language,
  key: TranslationKey,
  params?: Params
): string {
  const dict = DICTIONARIES[lang] ?? fr;
  const template = dict[key] ?? fr[key] ?? key;
  return interpolate(template, params);
}

export function makeT(lang: Language): TFunction {
  return (key, params) => translate(lang, key, params);
}

const PLURAL_SUFFIX: Record<string, string> = {
  zero: 'Zero',
  one: 'One',
  two: 'Two',
  few: 'Few',
  many: 'Many',
  other: 'Plural',
};

/**
 * Plural-aware translation.
 * Looks up `${base}${Suffix}` (One/Two/Few/Many/Zero) then `${base}Plural` then `${base}`.
 * `base` here is a dictionary key prefix producing keys like `common.dayCount`.
 */
export function translatePlural(
  lang: Language,
  base: TranslationKey,
  count: number,
  params?: Params
): string {
  let category = 'other';
  try {
    category = new Intl.PluralRules(lang).select(count);
  } catch {
    category = count === 1 ? 'one' : 'other';
  }
  const dict = DICTIONARIES[lang] ?? fr;
  const suffix = PLURAL_SUFFIX[category] ?? 'Plural';
  const candidates = [`${base}${suffix}`, `${base}Plural`, base];
  let template: string | undefined;
  for (const candidate of candidates) {
    const value = dict[candidate as TranslationKey] ?? fr[candidate as TranslationKey];
    if (value !== undefined) {
      template = value;
      break;
    }
  }
  return interpolate(template ?? base, { count, ...params });
}
