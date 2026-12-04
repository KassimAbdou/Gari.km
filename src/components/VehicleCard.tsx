import { ArrowRight, CheckCircle2, Cog, Fuel, Snowflake, Users } from 'lucide-react';
import { siteConfig } from '../config/site';
import { routeToHash } from '../lib/router';
import { buildRentalQuote, formatEur, formatSale } from '../lib/pricing';
import { isVehicleAvailable } from '../lib/availability';
import { useI18n } from '../i18n';
import { localizeVehicle, transmissionLabel } from '../i18n/fleet';
import { Reservation, SearchCriteria, Vehicle } from '../types';
import { VehicleVisual } from './VehicleVisual';

interface VehicleCardProps {
  vehicle: Vehicle;
  criteria: SearchCriteria;
  reservations: Reservation[];
  onReserve: (vehicle: Vehicle) => void;
  showEstimate?: boolean;
  compact?: boolean;
}

export function VehicleCard({
  vehicle: rawVehicle,
  criteria,
  reservations,
  onReserve,
  showEstimate = true,
  compact = false,
}: VehicleCardProps) {
  const { t, lang, tp } = useI18n();
  const vehicle = localizeVehicle(rawVehicle, lang);
  const quote = buildRentalQuote(rawVehicle, criteria.startDate, criteria.endDate, {
    locationId: criteria.location,
  });
  const available = isVehicleAvailable(
    rawVehicle.id,
    criteria.startDate,
    criteria.endDate,
    reservations
  );
  const detailHref = routeToHash({ name: 'vehicle', vehicleId: rawVehicle.id });

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface-raised shadow-card transition duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-lift">
      <div className="relative aspect-[16/10] overflow-hidden bg-surface-muted">
        <a href={detailHref} aria-label={t('card.viewDetail', { name: vehicle.name })} className="block h-full w-full">
          <VehicleVisual
            vehicle={vehicle}
            className="transition duration-500 group-hover:scale-[1.04]"
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 100vw"
          />
        </a>
        <div className="absolute start-3 top-3 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-ink/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">
            {vehicle.categoryLabel}
          </span>
          {vehicle.popular && (
            <span className="rounded-full bg-brand-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              {t('common.popular')}
            </span>
          )}
          {vehicle.forSale && (
            <span className="rounded-full bg-gold px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink">
              {t('common.forSale')}
            </span>
          )}
        </div>
        {vehicle.driverRequired && (
          <span className="absolute bottom-3 start-3 rounded-full bg-surface-raised/95 px-2.5 py-1 text-[10px] font-semibold text-ink shadow-sm backdrop-blur">
            {t('common.driverIncluded')}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-lg font-bold tracking-tight text-ink">
              <a href={detailHref} className="transition hover:text-brand-700">
                {vehicle.name}
              </a>
            </h3>
            <p className="mt-1 text-sm text-ink-muted">{vehicle.summaryLine}</p>
          </div>
          <div className="shrink-0 text-end">
            {vehicle.forSale && vehicle.priceSale != null && (
              <p className="font-mono text-lg font-bold text-gold-dark tabular-nums">
                {formatSale(vehicle.priceSale)}
              </p>
            )}
            <p className="font-mono text-lg font-bold text-brand-700 tabular-nums">
              {quote.effectiveDaily} €
            </p>
            <p className="text-[11px] font-medium text-ink-muted">{t('common.perDay')}</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-ink-muted sm:grid-cols-4">
          {vehicle.seats !== undefined && vehicle.seats !== '' && (
            <span className="flex items-center gap-1.5" title={t('common.seatTitle')}>
              <Users className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
              {vehicle.seats} {t('common.seatsShort')}
            </span>
          )}
          {vehicle.fuel && (
            <span className="flex items-center gap-1.5" title={t('common.fuel')}>
              <Fuel className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
              {vehicle.fuel}
            </span>
          )}
          {vehicle.transmission && (
            <span className="flex items-center gap-1.5" title={t('common.transmission')}>
              <Cog className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
              {vehicle.transmission === 'Automatique' ? t('common.auto') : transmissionLabel(vehicle.transmission, lang)}
            </span>
          )}
          {vehicle.airConditioned !== undefined && (
            <span className="flex items-center gap-1.5" title={t('common.airConditioning')}>
              <Snowflake className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
              {vehicle.airConditioned ? t('common.ac') : t('common.noAc')}
            </span>
          )}
        </div>

        {showEstimate && (
          <div className="mt-4 rounded-xl bg-surface-muted px-3 py-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-muted">
                {tp('common.dayCount', quote.days)} · {siteConfig.name}
              </span>
              <span className="font-mono font-bold text-ink tabular-nums">
                {formatEur(quote.total)}
              </span>
            </div>
            {quote.weeklyRateApplied && (
              <p className="mt-1 flex items-center gap-1 text-emerald-700">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                {t('common.weekRate')}
              </p>
            )}
          </div>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div className="min-w-0">
            <p
              className={`flex items-center gap-1.5 text-xs font-semibold ${
                available ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${available ? 'bg-emerald-500' : 'bg-red-500'}`}
                aria-hidden="true"
              />
              {available ? t('common.available') : t('common.unavailable')}
            </p>
            <p className="mt-1 truncate text-[11px] text-ink-muted">
              {vehicle.deposit > 0 ? t('card.deposit', { amount: formatEur(vehicle.deposit) }) : t('card.depositToConfirm')}
              {vehicle.driverOptionAvailable ? ` · ${t('card.driverOption')}` : ''}
            </p>
          </div>

          {available ? (
            <button
              type="button"
              onClick={() => onReserve(rawVehicle)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
            >
              {vehicle.forSale ? t('card.buy') : t('card.reserve')}
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </button>
          ) : (
            <a
              href={detailHref}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-gold hover:bg-surface-muted"
            >
              {t('card.view')}
            </a>
          )}
        </div>

        {!compact && !available && (
          <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[11px] leading-4 text-amber-800">
            {t('card.unavailableNote')}
          </p>
        )}
      </div>
    </article>
  );
}
