import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  CalendarDays,
  CheckCircle2,
  Fuel,
  RotateCcw,
  Search,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { calculateRentalDays } from '../lib/dates';
import { VEHICLES } from '../data/fleetData';
import { TranslationKey, useI18n } from '../i18n';
import { localizedPickups } from '../i18n/fleet';
import { Reservation, SearchCriteria, Vehicle, VehicleCategory } from '../types';
import { Reveal } from './ui/Reveal';
import { SearchForm } from './ui/SearchForm';
import { VehicleCard } from './VehicleCard';

interface FleetViewProps {
  /** N'affiche que les véhicules en vente. */
  saleOnly?: boolean;
  criteria: SearchCriteria;
  reservations: Reservation[];
  onUpdateSearch: (next: SearchCriteria) => void;
  onReserve: (vehicle: Vehicle) => void;
}

const CATEGORIES: { id: VehicleCategory | 'all'; key: TranslationKey }[] = [
  { id: 'all', key: 'category.allShort' },
  { id: 'citadine', key: 'category.citadine' },
  { id: 'compacte', key: 'category.compacte' },
  { id: 'suv', key: 'category.suv' },
  { id: 'pickup', key: 'category.pickup' },
  { id: 'camion', key: 'category.camion' },
  { id: 'bus', key: 'category.bus' },
  { id: 'moto', key: 'category.moto' },
  { id: 'scooter', key: 'category.scooter' },
];

type SortOption = 'popular' | 'price-asc' | 'price-desc';

const FEATURES = [
  { icon: Wrench, titleKey: 'fleet.feature1Title', textKey: 'fleet.feature1Text' },
  { icon: ShieldCheck, titleKey: 'fleet.feature2Title', textKey: 'fleet.feature2Text' },
  { icon: Fuel, titleKey: 'fleet.feature3Title', textKey: 'fleet.feature3Text' },
] as const;

export function FleetView({
  saleOnly = false,
  criteria,
  reservations,
  onUpdateSearch,
  onReserve,
}: FleetViewProps) {
  const { t, lang, formatDateRange } = useI18n();
  const [sort, setSort] = useState<SortOption>('popular');

  const rentalDays = calculateRentalDays(criteria.startDate, criteria.endDate);
  const pickup = localizedPickups(lang).find((item) => item.id === criteria.location);

  const filteredVehicles = useMemo(() => {
    const source = saleOnly ? VEHICLES.filter((vehicle) => vehicle.forSale) : VEHICLES;
    const base = source.filter((vehicle) => {
      return criteria.category === 'all' || vehicle.category === criteria.category;
    });

    return [...base].sort((a, b) => {
      if (sort === 'price-asc') return a.pricePerDay - b.pricePerDay;
      if (sort === 'price-desc') return b.pricePerDay - a.pricePerDay;
      return Number(b.popular) - Number(a.popular) || a.pricePerDay - b.pricePerDay;
    });
  }, [criteria.category, sort, saleOnly]);

  const resetFilters = () => {
    onUpdateSearch({ ...criteria, category: 'all' });
    setSort('popular');
  };

  const scrollToResults = () => {
    document.getElementById('fleet-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const activeCategoryLabel =
    criteria.category !== 'all'
      ? t(CATEGORIES.find((item) => item.id === criteria.category)?.key ?? 'category.all')
      : null;
  const activeFilters = [
    activeCategoryLabel,
  ].filter(Boolean) as string[];

  return (
    <section className="mx-auto max-w-[1240px] px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-20">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">
            {t('fleet.eyebrow')}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
            {t('fleet.title')}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-ink-muted">{t('fleet.sub')}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface-raised px-4 py-3 text-sm shadow-card">
          <CalendarDays className="h-4 w-4 text-brand-600" aria-hidden="true" />
          <span className="font-semibold text-ink">
            {formatDateRange(criteria.startDate, criteria.endDate)}
          </span>
          <span className="text-ink-muted">
            · {rentalDays} {t('common.daysUnit')}
          </span>
          {pickup && (
            <>
              <span className="hidden h-4 w-px bg-line sm:block" aria-hidden="true" />
              <span className="text-ink-muted">{pickup.shortLabel}</span>
            </>
          )}
        </div>
      </div>

      <div className="mt-8">
        <SearchForm
          criteria={criteria}
          onUpdate={onUpdateSearch}
          onSubmit={scrollToResults}
          submitLabel={t('search.update')}
        />
      </div>

      <div id="fleet-results" className="scroll-mt-28 pt-8">
        <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface-raised p-3 shadow-card lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label={t('fleet.categoriesAria')} className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((category) => {
              const count =
                category.id === 'all'
                  ? VEHICLES.length
                  : VEHICLES.filter((vehicle) => vehicle.category === category.id).length;
              const active = criteria.category === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdateSearch({ ...criteria, category: category.id })}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
                  }`}
                >
                  {t(category.key)} <span className="opacity-70">({count})</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="relative ms-auto inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink">
              <ArrowUpDown className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
              <span className="sr-only">{t('fleet.sortAria')}</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortOption)}
                className="appearance-none bg-transparent pe-4 text-xs font-semibold text-ink outline-none"
              >
                <option value="popular">{t('fleet.sortPopular')}</option>
                <option value="price-asc">{t('fleet.sortPriceAsc')}</option>
                <option value="price-desc">{t('fleet.sortPriceDesc')}</option>
              </select>
            </label>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted">
          <p>
            {t(filteredVehicles.length > 1 ? 'fleet.countPlural' : 'fleet.count', {
              count: filteredVehicles.length,
            })}
            {activeFilters.length > 0 && ` · ${t('fleet.filters', { filters: activeFilters.join(', ') })}`}
          </p>
          {(criteria.category !== 'all' || sort !== 'popular') && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 font-semibold text-brand-700 transition hover:text-brand-800"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {t('common.reset')}
            </button>
          )}
        </div>

        {filteredVehicles.length === 0 ? (
          <div className="mt-8 flex flex-col items-center gap-4 rounded-2xl border border-line bg-surface-raised px-6 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-700">
              <Search className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="font-display text-xl font-bold text-ink">{t('fleet.emptyTitle')}</h2>
            <p className="max-w-md text-sm leading-6 text-ink-muted">{t('fleet.emptyText')}</p>
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              {t('fleet.showAll')}
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredVehicles.map((vehicle, index) => (
              <Reveal key={vehicle.id} delay={Math.min(index * 50, 200)}>
                <VehicleCard
                  vehicle={vehicle}
                  criteria={criteria}
                  reservations={reservations}
                  onReserve={onReserve}
                />
              </Reveal>
            ))}
          </div>
        )}

        <div className="mt-10 grid gap-4 rounded-2xl border border-line bg-surface-muted/60 p-5 md:grid-cols-3">
          {FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.titleKey} className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-raised text-brand-700 shadow-sm">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-ink">{t(item.titleKey)}</h3>
                  <p className="mt-1 text-xs leading-5 text-ink-muted">{t(item.textKey)}</p>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {t('fleet.disclaimer')}
        </p>
      </div>
    </section>
  );
}
