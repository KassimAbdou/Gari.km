import { TranslationKey } from './locales/fr';

export type { TranslationKey, Dictionary } from './locales/fr';

/** Supported interface languages. */
export type Language = 'fr' | 'en' | 'ar' | 'sw';

export type TextDirection = 'ltr' | 'rtl';

export interface LanguageMeta {
  code: Language;
  /** Native name shown in the language switcher. */
  label: string;
  /** English name (accessibility). */
  name: string;
  /** BCP-47 locale used by Intl formatters. */
  intl: string;
  /** OpenGraph locale. */
  ogLocale: string;
  dir: TextDirection;
}

export const LANGUAGES: LanguageMeta[] = [
  { code: 'fr', label: 'Français', name: 'French', intl: 'fr-FR', ogLocale: 'fr_FR', dir: 'ltr' },
  { code: 'en', label: 'English', name: 'English', intl: 'en-GB', ogLocale: 'en_GB', dir: 'ltr' },
  { code: 'ar', label: 'العربية', name: 'Arabic', intl: 'ar', ogLocale: 'ar_AR', dir: 'rtl' },
  { code: 'sw', label: 'Kiswahili', name: 'Swahili', intl: 'sw', ogLocale: 'sw_TZ', dir: 'ltr' },
];

export const LANGUAGE_BY_CODE: Record<Language, LanguageMeta> = Object.fromEntries(
  LANGUAGES.map((meta) => [meta.code, meta])
) as Record<Language, LanguageMeta>;

export const DEFAULT_LANGUAGE: Language = 'fr';

export const LANGUAGE_STORAGE_KEY = 'comoros-auto:v2:lang';

export type TFunction = (key: TranslationKey, params?: Record<string, string | number>) => string;
