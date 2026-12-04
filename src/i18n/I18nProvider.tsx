import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { readStored, writeStored } from '../lib/storage';
import { formatDateRange, formatDateLong, formatDateShort, DateFormatOptions } from '../lib/dates';
import { makeT, translate, translatePlural } from './i18n';
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_BY_CODE,
  LANGUAGE_STORAGE_KEY,
  Language,
  LanguageMeta,
  TextDirection,
  TFunction,
  TranslationKey,
} from './types';

export interface I18nContextValue {
  lang: Language;
  meta: LanguageMeta;
  dir: TextDirection;
  setLang: (lang: Language) => void;
  t: TFunction;
  /** Plural-aware translation helper. */
  tp: (base: TranslationKey, count: number, params?: Record<string, string | number>) => string;
  /** BCP-47 locale for Intl.* */
  intlLocale: string;
  formatDate: (iso: string, options?: DateFormatOptions) => string;
  formatDateLong: (iso: string) => string;
  formatDateRange: (start: string, end: string) => string;
  formatDateShort: (iso: string) => string;
  formatDateTime: (iso: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function isLanguage(value: unknown): value is Language {
  return value === 'fr' || value === 'en' || value === 'ar' || value === 'sw';
}

function readInitialLanguage(): Language {
  const stored = readStored<string>(LANGUAGE_STORAGE_KEY, '');
  if (isLanguage(stored)) return stored;
  // Browser preference as a sensible default.
  if (typeof navigator !== 'undefined') {
    const pref = navigator.language?.toLowerCase().split('-')[0];
    if (pref === 'en' || pref === 'ar' || pref === 'sw' || pref === 'fr') return pref;
  }
  return DEFAULT_LANGUAGE;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => readInitialLanguage());

  const meta = LANGUAGE_BY_CODE[lang];
  const dir = meta.dir;

  const setLang = useCallback((next: Language) => {
    setLangState((current) => {
      if (current === next) return current;
      writeStored(LANGUAGE_STORAGE_KEY, next);
      return next;
    });
  }, []);

  // Keep <html lang>, direction, and OpenGraph locale in sync.
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.lang = meta.intl;
    root.dir = dir;
    root.setAttribute('data-lang', lang);
    let og = document.head.querySelector<HTMLMetaElement>('meta[property="og:locale"]');
    if (!og) {
      og = document.createElement('meta');
      og.setAttribute('property', 'og:locale');
      document.head.appendChild(og);
    }
    og.setAttribute('content', meta.ogLocale);
  }, [lang, meta, dir]);

  const value = useMemo<I18nContextValue>(() => {
    const t = makeT(lang);
    return {
      lang,
      meta,
      dir,
      setLang,
      t,
      tp: (base, count, params) => translatePlural(lang, base, count, params),
      intlLocale: meta.intl,
      formatDate: (iso, options) => formatDateShort(iso, meta.intl, options),
      formatDateLong: (iso) => formatDateLong(iso, meta.intl),
      formatDateRange: (start, end) =>
        formatDateRange(start, end, meta.intl, t('dates.confirm')),
      formatDateShort: (iso) => formatDateShort(iso, meta.intl),
      formatDateTime: (iso) => formatDateTime(iso, meta.intl),
    };
  }, [lang, meta, dir, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used inside <I18nProvider>.');
  }
  return context;
}

export { translate };
export type { Language };

function formatDateTime(iso: string, intlLocale: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(intlLocale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
