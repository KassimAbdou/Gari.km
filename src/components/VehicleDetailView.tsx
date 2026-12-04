import { useMemo } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Cog,
  Fuel,
  MapPin,
  MessageCircle,
  Route,
  ShieldCheck,
  Snowflake,
  Users,
  Wallet,
} from 'lucide-react';
import { siteConfig, whatsappLink } from '../config/site';
import { VEHICLES } from '../data/fleetData';
import { findConflictingReservation, isVehicleAvailable } from '../lib/availability';
import { addDays, calculateRentalDays, isPastDate, todayIso } from '../lib/dates';
import { buildRentalQuote, formatEur, formatKmf } from '../lib/pricing';
import { routeToHash } from '../lib/router';
import { useI18n } from '../i18n';
import { localizedPickups, localizeVehicle, transmissionLabel } from '../i18n/fleet';
import { Reservation, SearchCriteria, Vehicle } from '../types';
import { VehicleCard } from './VehicleCard';
import { VehicleVisual } from './VehicleVisual';

interface VehicleDetailViewProps {
  vehicle: Vehicle;
  criteria: SearchCriteria;
  reservations: Reservation[];
  onUpdateSearch: (next: SearchCriteria) => void;
  onReserve: (vehicle: Vehicle) => void;
}

const INCLUDED_KEYS = [
  'vehicle.included1',
  'vehicle.included2',
  'vehicle.included3',
  'vehicle.included4',
] as const;

export function VehicleDetailView({
  vehicle: rawVehicle,
  criteria,
  reservations,
  onUpdateSearch,
  onReserve,
}: VehicleDetailViewProps) {
  const { t, lang, tp, formatDateRange } = useI18n();
  const vehicle = useMemo(() => localizeVehicle(rawVehicle, lang), [rawVehicle, lang]);
  const pickups = localizedPickups(lang);

  const quote = buildRentalQuote(rawVehicle, criteria.startDate, criteria.endDate, {
    locationId: criteria.location,
  });
  const days = calculateRentalDays(criteria.startDate, criteria.endDate);
  const available = isVehicleAvailable(rawVehicle.id, criteria.startDate, criteria.endDate, reservations);
  const conflict = findConflictingReservation(rawVehicle.id, criteria.startDate, criteria.endDate, reservations);
  const pickup = pickups.find((item) => item.id === criteria.location);

  const related = useMemo(() => {
    const sameCategory = VEHICLES.filter(
      (item) => item.id !== rawVehicle.id && item.category === rawVehicle.category
    );
    const fallback = VEHICLES.filter(
      (item) => item.id !== rawVehicle.id && item.category !== rawVehicle.category && item.popular
    );
    return [...sameCategory, ...fallback].slice(0, 3);
  }, [rawVehicle]);

  const handleStartChange = (value: string) => {
    const nextDays = Math.max(1, days);
    onUpdateSearch({
      ...criteria,
      startDate: value,
      endDate: value > criteria.endDate ? addDays(value, nextDays) : criteria.endDate,
    });
  };

  return (
    <article className="mx-auto max-w-[1240px] px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pb-20">
      <nav aria-label={t('vehicle.breadcrumbAria')} className="flex items-center gap-2 text-xs font-medium text-ink-muted">
        <a href={routeToHash({ name: 'home' })} className="transition hover:text-brand-700">
          {t('common.home')}
        </a>
        <span aria-hidden="true">/</span>
        <a href={routeToHash({ name: 'fleet' })} className="transition hover:text-brand-700">
          {t('common.fleet')}
        </a>
        <span aria-hidden="true">/</span>
        <span className="truncate text-ink" aria-current="page">
          {vehicle.name}
        </span>
      </nav>

      <a
        href={routeToHash({ name: 'fleet' })}
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 transition hover:text-brand-800"
      >
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        {t('vehicle.back')}
      </a>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
        <div>
          <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
            <div className="relative overflow-hidden rounded-3xl border border-line bg-surface-muted shadow-card">
              <div className="aspect-[16/10]">
                <VehicleVisual vehicle={vehicle} priority sizes="(min-width: 1024px) 60vw, 100vw" />
              </div>
              <div className="absolute start-4 top-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-ink/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur">
                  {vehicle.categoryLabel}
                </span>
                {vehicle.popular && (
                  <span className="rounded-full bg-brand-600 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                    {t('common.popular')}
                  </span>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-1">
              <div className="overflow-hidden rounded-2xl border border-line bg-surface-muted">
                <img
                  src="/images/beach-chomoni.jpg"
                  alt={t('vehicle.beachAlt')}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col justify-center rounded-2xl border border-line bg-surface-raised p-4">
                <BadgeCheck className="h-6 w-6 text-emerald-600" aria-hidden="true" />
                <p className="mt-2 text-xs font-semibold leading-5 text-ink">{t('vehicle.reviewed')}</p>
              </div>
            </div>
          </div>

          <div className="mt-7">
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
              {vehicle.name}
            </h1>
            <p className="mt-2 text-base text-ink-muted">{vehicle.summaryLine}</p>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ...(vehicle.seats !== undefined && vehicle.seats !== ''
                ? [{ icon: Users, label: t('vehicle.specSeats'), value: `${vehicle.seats}` }]
                : []),
              ...(vehicle.fuel ? [{ icon: Fuel, label: t('vehicle.specFuel'), value: vehicle.fuel }] : []),
              ...(vehicle.transmission
                ? [
                    {
                      icon: Cog,
                      label: t('vehicle.specGearbox'),
                      value:
                        vehicle.transmission === 'Automatique'
                          ? t('common.auto')
                          : transmissionLabel(vehicle.transmission, lang),
                    },
                  ]
                : []),
              ...(vehicle.airConditioned !== undefined
                ? [
                    {
                      icon: Snowflake,
                      label: t('vehicle.specAc'),
                      value: vehicle.airConditioned ? t('common.yes') : t('common.no'),
                    },
                  ]
                : []),
            ].map((spec) => {
              const Icon = spec.icon;
              return (
                <div key={spec.label} className="rounded-2xl border border-line bg-surface-raised px-4 py-3">
                  <Icon className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  <dt className="mt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    {spec.label}
                  </dt>
                  <dd className="mt-0.5 text-sm font-bold text-ink">{spec.value}</dd>
                </div>
              );
            })}
          </dl>

          <section className="mt-8">
            <h2 className="font-display text-xl font-bold text-ink">{t('vehicle.detailTitle')}</h2>
            <p className="mt-2 text-sm leading-7 text-ink-muted">{vehicle.description}</p>
            <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {vehicle.highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="flex items-start gap-2.5 rounded-xl border border-line bg-surface-raised px-3.5 py-3 text-sm leading-6 text-ink"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  {highlight}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-surface-muted/60 p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-raised text-brand-700 shadow-sm">
                <Route className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-display text-base font-bold text-ink">{t('vehicle.terrainTitle')}</h2>
              <p className="mt-1.5 text-sm leading-6 text-ink-muted">{vehicle.terrainSuitability}</p>
            </div>
            <div className="rounded-2xl border border-line bg-surface-muted/60 p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-raised text-brand-700 shadow-sm">
                <Wallet className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-display text-base font-bold text-ink">{t('vehicle.depositTitle')}</h2>
              <p className="mt-1.5 text-sm leading-6 text-ink-muted">
                {rawVehicle.deposit > 0 ? t('vehicle.depositText', { amount: formatEur(rawVehicle.deposit) }) : t('vehicle.depositToConfirm')}
              </p>
            </div>
          </section>

          <section className="mt-8 overflow-hidden rounded-2xl border border-line">
            <div className="border-b border-line bg-surface-muted/60 px-5 py-4">
              <h2 className="font-display text-lg font-bold text-ink">{t('vehicle.ratesTitle')}</h2>
              <p className="mt-1 text-xs text-ink-muted">{t('vehicle.ratesSub')}</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-line text-sm">
                <thead className="bg-surface-raised text-start text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold">{t('vehicle.duration')}</th>
                    <th scope="col" className="px-5 py-3 font-semibold">{t('vehicle.price')}</th>
                    <th scope="col" className="px-5 py-3 font-semibold">{t('vehicle.driverCol')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line bg-surface-raised">
                  <tr>
                    <td className="px-5 py-3.5 font-medium text-ink">{t('vehicle.oneTo6')}</td>
                    <td className="px-5 py-3.5 font-mono font-bold text-ink">{formatEur(rawVehicle.pricePerDay)}</td>
                    <td className="px-5 py-3.5 text-ink-muted">
                      {rawVehicle.driverOptionAvailable ? `+${formatEur(rawVehicle.driverPricePerDay)}` : t('common.notOffered')}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3.5 font-medium text-ink">{t('vehicle.sevenPlus')}</td>
                    <td className="px-5 py-3.5 font-mono font-bold text-brand-700">{formatEur(rawVehicle.weeklyRatePerDay)}</td>
                    <td className="px-5 py-3.5 text-ink-muted">
                      {rawVehicle.driverOptionAvailable ? `+${formatEur(rawVehicle.driverPricePerDay)}` : t('common.notOffered')}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-8">
            <h2 className="font-display text-xl font-bold text-ink">{t('vehicle.includedTitle')}</h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {INCLUDED_KEYS.map((key) => (
                <li key={key} className="flex items-start gap-2 text-sm leading-6 text-ink-muted">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  {t(key)}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24">
          <div className="rounded-3xl border border-line bg-surface-raised p-5 shadow-lift">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">
                  {t('common.from')}
                </p>
                <p className="mt-1 font-display text-3xl font-bold tracking-tight text-brand-700">
                  {formatEur(rawVehicle.pricePerDay)}
                  <span className="text-sm font-medium text-ink-muted"> {t('common.perDay')}</span>
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {t('vehicle.weeklyFrom', {
                    kmf: formatKmf(rawVehicle.pricePerDay),
                    weekly: formatEur(rawVehicle.weeklyRatePerDay),
                  })}
                </p>
              </div>
              <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                  available ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${available ? 'bg-emerald-500' : 'bg-red-500'}`}
                  aria-hidden="true"
                />
                {available ? t('common.available') : t('common.unavailable')}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  {t('vehicle.start')}
                </span>
                <input
                  type="date"
                  min={todayIso()}
                  value={criteria.startDate}
                  onChange={(event) => handleStartChange(event.target.value)}
                  className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-mono text-sm text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-gold/10"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  {t('vehicle.end')}
                </span>
                <input
                  type="date"
                  min={addDays(criteria.startDate || todayIso(), 1)}
                  value={criteria.endDate}
                  onChange={(event) => onUpdateSearch({ ...criteria, endDate: event.target.value })}
                  className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-mono text-sm text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-gold/10"
                />
              </label>
            </div>

            <label className="mt-3 flex flex-col gap-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                {t('vehicle.pickup')}
              </span>
              <select
                value={criteria.location}
                onChange={(event) =>
                  onUpdateSearch({ ...criteria, location: event.target.value as SearchCriteria['location'] })
                }
                className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-gold/10"
              >
                {pickups.map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.label}
                    {location.deliveryFee > 0 ? ` (+${location.deliveryFee} €)` : ''}
                  </option>
                ))}
              </select>
            </label>

            <div className="mt-4 space-y-2 rounded-2xl bg-surface-muted px-4 py-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-muted">
                  {tp('common.dayCount', days)} · {formatDateRange(criteria.startDate, criteria.endDate)}
                </span>
                <span className="font-mono font-bold text-ink">{formatEur(quote.vehicleTotal)}</span>
              </div>
              {rawVehicle.driverOptionAvailable && (
                <p className="text-xs text-ink-muted">
                  {t('vehicle.driverOption', { price: formatEur(rawVehicle.driverPricePerDay) })}
                </p>
              )}
              <div className="flex items-center justify-between gap-2 border-t border-line pt-2">
                <span className="text-xs font-semibold text-ink-muted">{t('vehicle.total')}</span>
                <span className="text-end">
                  <span className="block font-mono text-lg font-bold text-brand-700">
                    {formatEur(quote.total)}
                  </span>
                  <span className="block text-[11px] text-ink-muted">{formatKmf(quote.total)}</span>
                </span>
              </div>
            </div>

            {!available && conflict && (
              <p className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-800">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {t('vehicle.conflict', { range: formatDateRange(conflict.startDate, conflict.endDate) })}
              </p>
            )}

            <button
              type="button"
              disabled={!available || isPastDate(criteria.startDate)}
              onClick={() => onReserve(rawVehicle)}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-ink/25"
            >
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              {t('vehicle.reserve')}
            </button>

            <a
              href={whatsappLink(
                t('vehicle.questionWhatsapp', {
                  name: siteConfig.name,
                  vehicle: vehicle.name,
                  range: formatDateRange(criteria.startDate, criteria.endDate),
                })
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface-raised px-5 py-3 text-sm font-semibold text-ink transition hover:bg-surface-muted"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              {t('vehicle.ask')}
            </a>

            <ul className="mt-4 space-y-2 text-[11px] leading-4 text-ink-muted">
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                {t('vehicle.noOnline')}
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" aria-hidden="true" />
                {pickup?.shortLabel} ·{' '}
                {pickup?.deliveryFee === 0 ? t('vehicle.deliveryFree') : t('vehicle.deliveryFee', { fee: pickup?.deliveryFee ?? 0 })}
              </li>
            </ul>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-14 border-t border-line pt-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">
                {t('vehicle.relatedEyebrow')}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink">
                {t('vehicle.relatedTitle')}
              </h2>
            </div>
            <a
              href={routeToHash({ name: 'fleet' })}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 transition hover:text-brand-800"
            >
              {t('vehicle.viewAll')}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </a>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {related.map((item) => (
              <VehicleCard
                key={item.id}
                vehicle={item}
                criteria={criteria}
                reservations={reservations}
                onReserve={onReserve}
                showEstimate={false}
              />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
