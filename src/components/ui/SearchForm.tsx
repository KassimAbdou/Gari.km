import { FormEvent, useId, useState } from 'react';
import { CalendarDays, CarFront, MapPin, Search } from 'lucide-react';
import { useI18n } from '../../i18n';
import { localizedPickups } from '../../i18n/fleet';
import { addDays, calculateRentalDays, isPastDate, todayIso } from '../../lib/dates';
import { SearchCriteria, VehicleCategory } from '../../types';

interface SearchFormProps {
  criteria: SearchCriteria;
  onUpdate: (next: SearchCriteria) => void;
  onSubmit: (criteria: SearchCriteria) => void;
  variant?: 'hero' | 'compact';
  submitLabel?: string;
  className?: string;
}

const CATEGORY_VALUES: (VehicleCategory | 'all')[] = ['all', 'citadine', 'compacte', 'suv', 'pickup', 'camion', 'bus', 'moto', 'scooter'];

const labelClass =
  'block text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted';
const controlClass =
  'mt-1 block w-full min-w-0 appearance-none rounded-lg border border-line bg-surface-raised ps-3 pe-9 py-2.5 text-sm font-medium text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-gold/10';
const iconClass =
  'pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted/70';

export function SearchForm({
  criteria,
  onUpdate,
  onSubmit,
  variant = 'hero',
  submitLabel,
  className = '',
}: SearchFormProps) {
  const { t, lang } = useI18n();
  const [error, setError] = useState('');
  const id = useId();

  const categoryLabels: Record<VehicleCategory | 'all', string> = {
    all: t('category.all'),
    citadine: t('category.citadine'),
    compacte: t('category.compacte'),
    suv: t('category.suv'),
    pickup: t('category.pickup'),
    camion: t('category.camion'),
    bus: t('category.bus'),
    moto: t('category.moto'),
    scooter: t('category.scooter'),
  };
  const pickups = localizedPickups(lang);

  const handleStartDate = (value: string) => {
    const days = Math.max(1, calculateRentalDays(criteria.startDate, criteria.endDate));
    onUpdate({
      ...criteria,
      startDate: value,
      endDate: value > criteria.endDate ? addDays(value, days) : criteria.endDate,
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!criteria.startDate || !criteria.endDate) {
      setError(t('search.errorDates'));
      return;
    }
    if (isPastDate(criteria.startDate)) {
      setError(t('search.errorPast'));
      return;
    }
    if (criteria.endDate <= criteria.startDate) {
      setError(t('search.errorOrder'));
      return;
    }
    setError('');
    onSubmit(criteria);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-2xl border border-line bg-surface-raised/95 p-4 shadow-card backdrop-blur-xl sm:p-5 ${className}`}
      noValidate
    >
      {/*
        Robust responsive grid:
        - mobile: 1 col
        - sm: 2 cols
        - lg: explicit template so every field has guaranteed min width and the
          submit button gets its own auto-sized track (no cramped 12-col span).
      */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1.3fr)_minmax(150px,1fr)_minmax(150px,1fr)_auto]">
        <label htmlFor={`${id}-category`} className="min-w-0">
          <span className={labelClass}>{t('search.category')}</span>
          <span className="relative block">
            <select
              id={`${id}-category`}
              value={criteria.category}
              onChange={(event) =>
                onUpdate({ ...criteria, category: event.target.value as VehicleCategory | 'all' })
              }
              className={controlClass}
            >
              {CATEGORY_VALUES.map((value) => (
                <option key={value} value={value}>
                  {categoryLabels[value]}
                </option>
              ))}
            </select>
            <CarFront className={iconClass} aria-hidden="true" />
          </span>
        </label>

        <label htmlFor={`${id}-location`} className="min-w-0">
          <span className={labelClass}>{t('search.pickup')}</span>
          <span className="relative block">
            <select
              id={`${id}-location`}
              value={criteria.location}
              onChange={(event) =>
                onUpdate({ ...criteria, location: event.target.value as SearchCriteria['location'] })
              }
              className={controlClass}
            >
              {pickups.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.label}
                </option>
              ))}
            </select>
            <MapPin className={iconClass} aria-hidden="true" />
          </span>
        </label>

        <label htmlFor={`${id}-start`} className="min-w-0">
          <span className={labelClass}>{t('search.start')}</span>
          <span className="relative block">
            <input
              id={`${id}-start`}
              type="date"
              min={todayIso()}
              value={criteria.startDate}
              onChange={(event) => handleStartDate(event.target.value)}
              className={`${controlClass} font-mono`}
            />
            <CalendarDays className={iconClass} aria-hidden="true" />
          </span>
        </label>

        <label htmlFor={`${id}-end`} className="min-w-0">
          <span className={labelClass}>{t('search.end')}</span>
          <span className="relative block">
            <input
              id={`${id}-end`}
              type="date"
              min={addDays(criteria.startDate || todayIso(), 1)}
              value={criteria.endDate}
              onChange={(event) => onUpdate({ ...criteria, endDate: event.target.value })}
              className={`${controlClass} font-mono`}
            />
            <CalendarDays className={iconClass} aria-hidden="true" />
          </span>
        </label>

        <button
          type="submit"
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 lg:mt-[19px] ${
            variant === 'compact' ? 'lg:self-end' : ''
          }`}
        >
          <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{submitLabel ?? t('search.submit')}</span>
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </form>
  );
}
