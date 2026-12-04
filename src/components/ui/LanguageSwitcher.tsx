import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Languages } from 'lucide-react';
import { LANGUAGES, Language, useI18n } from '../../i18n';

interface LanguageSwitcherProps {
  /** Compact variant used in dense areas / mobile drawer. */
  compact?: boolean;
  className?: string;
  id?: string;
}

export function LanguageSwitcher({ compact = false, className = '', id }: LanguageSwitcherProps) {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const baseId = id ?? 'language-switcher';
  const listId = `${baseId}-listbox`;
  const current = LANGUAGES.find((meta) => meta.code === lang) ?? LANGUAGES[0];
  const label = t('common.selectLanguage');

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const select = (next: Language) => {
    setLang(next);
    setOpen(false);
  };

  return (
    <div
      ref={rootRef}
      className={`group relative inline-flex items-center gap-2 rounded-xl border border-line bg-surface-raised shadow-sm transition-all duration-150 hover:border-gold focus-within:border-gold focus-within:ring-2 focus-within:ring-gold/30 ${
        compact ? 'px-2.5 py-1.5' : 'px-3 py-2'
      } ${className}`}
    >
      <Languages className="h-4 w-4 shrink-0 text-brand-600 transition-colors group-focus-within:text-brand-700" aria-hidden="true" />

      <button
        type="button"
        id={baseId}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={label}
        onClick={() => setOpen((value) => !value)}
        className={`inline-flex min-w-0 cursor-pointer items-center gap-1 bg-transparent font-semibold leading-none tracking-tight text-ink outline-none transition-colors hover:text-brand-700 ${
          compact ? 'text-xs' : 'text-sm'
        }`}
      >
        <span lang={current.code} dir={current.dir}>{current.label}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-ink-muted transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          role="listbox"
          id={listId}
          aria-label={label}
          className="absolute end-0 top-full z-50 mt-2 min-w-[11rem] overflow-hidden rounded-xl border border-line bg-surface-raised p-1 shadow-card"
        >
          {LANGUAGES.map((meta) => {
            const selected = meta.code === lang;
            return (
              <li key={meta.code} role="none">
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  lang={meta.code}
                  dir={meta.dir}
                  onClick={() => select(meta.code)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-start text-sm font-medium transition-colors ${
                    selected
                      ? 'bg-brand-600 text-white'
                      : 'text-ink hover:bg-brand-50 hover:text-brand-800'
                  }`}
                >
                  <span>{meta.label}</span>
                  {selected && <Check className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
